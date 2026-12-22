import * as T from 'three'
import { createWave } from './wave'
import { entranceMotion, roomMotion, dampHall, dampGlance } from './vendor/itom-motion'

const stage = document.getElementById('conservatory')
if(stage && !stage.dataset.ready) initialize()

function initialize(){
  stage.dataset.ready='true'
  const mount=document.getElementById('world')
  const entry=document.getElementById('entry')
  const hud=document.getElementById('studio-hud')
  const welcome=document.getElementById('studio-welcome')
  const menu=document.getElementById('scene-menu')
  const pins=document.getElementById('room-pins')
  const notes=document.getElementById('room-notes')
  const label=document.getElementById('place')
  const enter=document.getElementById('enter')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const station={
    about:{label:'About Goutami',side:-1,z:-11.1},
    hobbies:{label:'Hobbies',side:1,z:-15},
    skills:{label:'Skills',side:1,z:-22.3},
    work:{label:'Case studies',side:-1,z:-22.5},
  }
  let renderer, scene, camera, visitor=null, nextRoom=null, wave=null
  let state='front', active=null, animating=false, viewing=true
  let greetStarted=null, greeted=false
  const waveDuration=1520
  let hallTarget=-2.2, last=performance.now(), glance=0
  let mouseX=0, pointer=null
  let viewportWidth=1, viewportHeight=1
  const ray=new T.Raycaster(), vec=new T.Vector2(), screen=new T.Vector3()
  const silhouetteCorners=[
    [-.58,1.08],[.53,1.08],[-.58,-1.08],[.53,-1.08],
  ]
  const doorPins=[...pins.querySelectorAll('[data-pin]')].map(el=>({
    el, station:station[el.dataset.pin], width:24+el.textContent.length*8,
  }))
  const loadingStarted=performance.now()
  const showIntro=!document.getElementById('studio-loader').hidden
  const percentage=document.getElementById('studio-loader-percent')
  let loadedPercent=0
  let displayedPercent=0
  let texturesSettled=false
  let introFinished=false
  const textureManager=new T.LoadingManager(
    ()=>{texturesSettled=true},
    (_,loaded,total)=>{loadedPercent=Math.round(loaded/total*100)},
  )
  const loader=new T.TextureLoader(textureManager)
  const frontDoors={}
  const start={z:10.75,y:3.15}
  const hall={z:-2.2,y:1.72}
  let touched=false

  function material(color,map){
    return new T.MeshBasicMaterial({color,map:map??null,side:T.DoubleSide})
  }
  function load(src){
    const t=loader.load(src)
    t.colorSpace=T.SRGBColorSpace
    t.anisotropy=4
    return t
  }
  function paper(kind){
    const c=document.createElement('canvas')
    c.width=512;c.height=512
    const ctx=c.getContext('2d')
    ctx.fillStyle=kind==='floor'?'#e7dac8':'#eee5d4'
    ctx.fillRect(0,0,512,512)
    for(let i=0;i<155;i++){
      const x=(i*101.37)%512,y=(i*164.51)%512
      ctx.strokeStyle=i%3===0?'#62576942':'#a28f8259'
      ctx.lineWidth=.45+(i%7)*.11
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(x+(kind==='floor'?80:7)+i%19,y+(kind==='floor'?Math.sin(i)*2:11+i%9))
      ctx.stroke()
    }
    if(kind==='floor'){
      for(let y=0;y<=512;y+=128){
        ctx.strokeStyle='#6a5b6670';ctx.lineWidth=2
        ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y+2);ctx.stroke()
        const split=(y*1.49+55)%512
        ctx.beginPath();ctx.moveTo(split,y);ctx.lineTo(split,y+128);ctx.stroke()
      }
    }
    const texture=new T.CanvasTexture(c)
    texture.colorSpace=T.SRGBColorSpace
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    return texture
  }
  function add(parent,g,m,x=0,y=0,z=0){
    const mesh=new T.Mesh(g,m)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  function block(parent,w,h,d,m,x,y,z,outline=false){
    const g=new T.BoxGeometry(w,h,d)
    const mesh=add(parent,g,m,x,y,z)
    if(outline) mesh.add(new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:'#5e536c',transparent:true,opacity:.35})))
    return mesh
  }
  function crop(parent, texture, x0,y0,x1,y1,x,y,z){
    const geo=new T.PlaneGeometry((x1-x0)*16,(y1-y0)*9)
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++) uv.setXY(i,x0+uv.getX(i)*(x1-x0),1-y1+uv.getY(i)*(y1-y0))
    return add(parent,geo,material('#ffffff',texture),x,y,z)
  }
  function print(text,w=512,h=170){
    const c=document.createElement('canvas');c.width=w;c.height=h
    const ctx=c.getContext('2d')
    ctx.fillStyle='#f0e3cc';ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#67516a';ctx.lineWidth=2
    ctx.strokeRect(9,9,w-18,h-18)
    ctx.font='600 '+(text.length>13?49:67)+'px Georgia'
    ctx.fillStyle='#3a304d';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(text,w/2,h/2+4,w-33)
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
    return tex
  }
  function plaque(text,w,h,x,y,z,angle=0){
    const plane=add(scene,new T.PlaneGeometry(w,h),material('#fff',print(text)),x,y,z)
    plane.rotation.y=angle
    return plane
  }
  function setup(){
    renderer=new T.WebGLRenderer({antialias:true,alpha:false})
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))
    mount.append(renderer.domElement)
    scene=new T.Scene()
    scene.background=new T.Color('#e8e3e0')
    scene.fog=new T.Fog('#ded8d7',13,46)
    camera=new T.PerspectiveCamera(45,1,.06,66)
    camera.position.set(0,start.y,start.z)

    const atlas=load('/art/facade.jpg')
    const l=.385,r=.609,t=.35,b=.853,mid=(l+r)/2
    const mapX=u=>(u-.5)*16, mapY=v=>(b-v)*9
    for(const [x0,y0,x1,y1] of [[0,0,1,t],[0,t,l,b],[r,t,1,b],[0,b,1,1]]){
      crop(scene,atlas,x0,y0,x1,y1,mapX((x0+x1)/2),mapY((y0+y1)/2),0)
    }
    for(const [key,left,right,anchor] of [['left',l,mid,l],['right',mid,r,r]]){
      const pivot=new T.Group()
      pivot.position.set(mapX(anchor),0,0)
      scene.add(pivot)
      crop(pivot,atlas,left,t,right,b,mapX((left+right)/2)-mapX(anchor),mapY((t+b)/2),.018)
      const handle=new T.Group()
      handle.position.set(key==='left'?1.57:-1.57,2.18,.055)
      pivot.add(handle)
      add(handle,new T.SphereGeometry(.06,12,8),material('#a37b45'))
      frontDoors[key]=pivot
      frontDoors[key+'Handle']=handle
    }

    const wall=material('#fff4e5',paper('wall'))
    const trim=material('#d8ccca')
    const floorTex=paper('floor')
    floorTex.repeat.set(10,4)
    const floor=add(scene,new T.PlaneGeometry(27.8,18),material('#fff',floorTex),0,.0,-14)
    floor.rotation.x=-Math.PI/2
    floor.rotation.z=Math.PI/2
    block(scene,6.8,.12,27.8,wall,0,4.38,-14)
    function wallRun(side,z0,z1){
      if(z1-z0<.02)return
      const z=(z0+z1)/2
      block(scene,.16,4.38,z1-z0,wall,side*3.36,2.19,z,true)
      block(scene,.09,.18,z1-z0,trim,side*3.25,.14,z)
    }
    for(const side of [-1,1]){
      let lastZ=-28
      for(const [name,room] of Object.entries(station).filter(([,r])=>r.side===side).sort((a,b)=>a[1].z-b[1].z)){
        wallRun(side,lastZ,room.z-1.24)
        lastZ=room.z+1.24
        const x=side*3.36
        block(scene,.23,1.13,2.48,wall,x,3.815,room.z,true)
        for(const offset of [-1.24,1.24]) block(scene,.29,3.28,.12,trim,x,1.64,room.z+offset,true)
        block(scene,.25,.12,2.56,trim,x,3.26,room.z,true)
        const gate=new T.Group()
        gate.position.set(x,0,room.z-1.15)
        scene.add(gate)
        block(gate,.095,3.09,2.28,material(name==='work'?'#a3a9bd':name==='hobbies'?'#b4a0af':'#c7bda7'),0,1.55,1.14,true)
        for(const y of [.50,1.10,2.65])block(gate,.11,.034,1.92,trim,0,y,1.14)
        const sign=add(gate,new T.PlaneGeometry(1.75,.53),material('#fff',print(room.label)), -side*.056,2.06,1.14)
        sign.rotation.y=-side*Math.PI/2
        add(gate,new T.SphereGeometry(.060,12,8),material('#845e51'),-side*.075,1.48,1.99)
        room.gate=gate
        room.pin=new T.Vector3(x-side*.22,1.82,room.z)
        const cx=side*7
        block(scene,.20,4.4,6.5,wall,side*9.8,2.18,room.z,true)
        for(const z of [room.z-3.25,room.z+3.25])block(scene,6.5,4.4,.14,wall,cx,2.19,z,true)
        block(scene,6.5,.12,6.5,wall,cx,4.38,room.z,true)

      }
      wallRun(side,lastZ,-.10)
    }
    block(scene,6.75,4.4,.14,wall,0,2.20,-28,true)
    plaque('Goutami K S',3.6,.87,0,2.65,-27.90)
    for(let i=0;i<6;i++)block(scene,2.3,.055,.14,trim,0,4.25,-2-i*4.7,true)
    const visitorGeometry=new T.PlaneGeometry(1.467,2.20,62,86)
    visitor=add(scene,visitorGeometry,new T.MeshBasicMaterial({map:load('/art/character.png'),transparent:true,alphaTest:.1,side:T.DoubleSide}),.49,1.12,-6.45)
    wave=createWave(visitorGeometry,1.467,2.20)

    new ResizeObserver(()=>{
      const w=mount.clientWidth,h=mount.clientHeight
      if(!w||!h)return
      viewportWidth=w;viewportHeight=h
      renderer.setSize(w,h)
      camera.aspect=w/h
      camera.fov=camera.aspect<1?51:45
      camera.updateProjectionMatrix()
    }).observe(mount)
    requestAnimationFrame(loop)
  }

  function syncWelcome(){
    welcome.hidden=state!=='hall'||animating||!greeted||hallTarget<-4.35
  }
  function beginGreeting(){
    greeted=reduced.matches
    greetStarted=greeted?null:performance.now()
    stage.dataset.greeting=greeted?'ready':'waving'
    wave?.at(0)
  }
  function setState(value, room=null){
    state=value
    stage.dataset.state=value
    entry.hidden=value!=='front'&&value!=='moving'
    entry.inert=value!=='front'
    hud.hidden=value==='front'||value==='moving'
    menu.hidden=hud.hidden
    pins.hidden=value!=='hall'
    notes.hidden=value!=='room'
    notes.dataset.room=room||''
    syncWelcome()
    for(const node of notes.children)node.hidden=node.dataset.note!==room
    label.textContent=room?station[room].label:'Gallery hallway'
    for(const node of menu.querySelectorAll('[data-room]'))node.setAttribute('aria-pressed',String(node.dataset.room===room))
    document.getElementById('hall').setAttribute('aria-pressed',String(value==='hall'))
  }
  function open(){
    if(!renderer||animating||state!=='front')return
    animating=true
    stage.scrollIntoView({block:'start',behavior:'instant'})
    setState('moving')
    entranceMotion({camera,...frontDoors,end:hall,reduced:reduced.matches,done:()=>{
      animating=false
      hallTarget=hall.z
      beginGreeting()
      setState('hall')
      document.getElementById('hall').focus({preventScroll:true})
      const queued=nextRoom
      nextRoom=null
      if(queued)room(queued)
    }})
  }
  function room(name){
    if(animating||state!=='hall'||!station[name])return
    const r=station[name]
    active=name
    animating=true
    pins.hidden=true
    welcome.hidden=true
    roomMotion({camera,door:r.gate,side:r.side,align:{x:0,z:r.z},enter:{x:r.side*5.6,z:r.z},reduced:reduced.matches,done:()=>{
      animating=false
      setState('room',name)
    }})
  }
  function returnHall(next){
    if(animating||state!=='room'||!active)return
    const r=station[active]
    animating=true
    notes.hidden=true
    roomMotion({camera,door:r.gate,side:r.side,align:{x:0,z:r.z},reduced:reduced.matches,returning:true,done:()=>{
      animating=false
      active=null
      hallTarget=camera.position.z
      setState('hall')
      if(next)room(next)
    }})
  }
  function walk(amount){
    if(state!=='hall'||animating)return false
    const target=T.MathUtils.clamp(hallTarget+amount,-25,-2.15)
    if(target===hallTarget)return false
    hallTarget=target
    syncWelcome()
    return true
  }
  function updateDoorPins(){
    camera.updateMatrixWorld()
    const characterInFront=visitor&&camera.position.z>visitor.position.z+camera.near
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity
    if(characterInFront){
      for(const [x,y] of silhouetteCorners){
        screen.set(visitor.position.x+x,visitor.position.y+y,visitor.position.z).project(camera)
        const px=(screen.x+1)/2,py=(1-screen.y)/2
        left=Math.min(left,px);right=Math.max(right,px)
        top=Math.min(top,py);bottom=Math.max(bottom,py)
      }
    }
    for(const {el,station:door,width} of doorPins){
      screen.copy(door.pin).project(camera)
      const x=(screen.x+1)/2,y=(1-screen.y)/2
      const anchoredX=T.MathUtils.clamp(x,.06,.94)
      const halfWidth=width/(2*viewportWidth),halfHeight=19/viewportHeight
      const overlapsCharacter=characterInFront&&door.pin.z<visitor.position.z&&
        anchoredX+halfWidth>left&&anchoredX-halfWidth<right&&
        y+halfHeight>top&&y-halfHeight<bottom
      el.hidden=overlapsCharacter||screen.z>=1||screen.z<=-1||x<.04||x>.96||y<.13||y>.84
      el.style.left=anchoredX*100+'%'
      el.style.top=y*100+'%'
    }
  }
  function loop(now){
    requestAnimationFrame(loop)
    const delta=now-last;last=now
    if(!viewing)return
    if(showIntro&&displayedPercent<loadedPercent){
      const nextPercent=Math.min(loadedPercent,Math.floor((now-loadingStarted)/8))
      if(nextPercent>displayedPercent){
        displayedPercent=nextPercent
        percentage.textContent=`${displayedPercent}%`
      }
    }
    if(greetStarted!==null){
      const progress=T.MathUtils.clamp((now-greetStarted)/waveDuration,0,1)
      wave?.at(progress)
      if(progress===1){
        greetStarted=null
        greeted=true
        stage.dataset.greeting='ready'
        syncWelcome()
      }
    }
    if(state==='hall'&&!animating){
      camera.position.z=dampHall(camera.position.z,hallTarget,reduced.matches,delta)
      const nearest=Object.values(station).reduce((a,b)=>Math.abs(a.z-camera.position.z)<Math.abs(b.z-camera.position.z)?a:b)
      const draw=Math.max(0,1-Math.abs(nearest.z-camera.position.z)/4)
      const target=reduced.matches?0:(-nearest.side*draw*.13-mouseX*.07)
      glance=dampGlance(glance,target,delta)
      camera.rotation.y=glance
      updateDoorPins()
    }
    renderer.render(scene,camera)
    if(texturesSettled&&!introFinished){
      stage.dataset.render='3d'
      finishIntro()
    }
  }

  function finishIntro(){
    if(introFinished)return
    introFinished=true
    const remaining=showIntro?Math.max(160,980-(performance.now()-loadingStarted)):0
    setTimeout(()=>{stage.dataset.loading='done'},remaining)
  }

  try{setup()}catch{
    mount.replaceChildren()
    renderer=null
    stage.dataset.render='still'
    finishIntro()
  }
  enter.addEventListener('click',event=>{event.preventDefault();if(renderer)open();else linkToRoom('work')})
  document.getElementById('back-front').onclick=()=>{
    if(animating)return
    if(!renderer){active=null;setState('front');enter.focus({preventScroll:true});return}
    for(const r of Object.values(station)) r.gate.rotation.y=0
    frontDoors.left.rotation.y=frontDoors.right.rotation.y=0
    frontDoors.leftHandle.rotation.z=frontDoors.rightHandle.rotation.z=0
    camera.position.set(0,start.y,start.z);camera.rotation.set(0,0,0)
    active=null;glance=0
    greetStarted=null;greeted=false;wave?.at(0)
    setState('front')
    enter.focus({preventScroll:true})
  }
  function linkToRoom(name){
    if(!renderer){
      active=name
      setState('room',name)
      return
    }
    if(animating){nextRoom=name;return}
    if(state==='front'){nextRoom=name;open();return}
    if(state==='room'){if(active!==name)returnHall(name);return}
    room(name)
  }
  for(const link of document.querySelectorAll('[data-room-link]')){
    link.addEventListener('click',event=>{event.preventDefault();linkToRoom(link.dataset.roomLink)})
  }
  if(location.hash==='#hobbies')linkToRoom('hobbies')
  if(location.hash==='#skills')linkToRoom('skills')
  if(location.hash==='#projects')linkToRoom('work')
  if(location.hash==='#profile')linkToRoom('about')
  menu.querySelector('#hall').onclick=()=>renderer?returnHall():setState('front')
  for(const button of stage.querySelectorAll('[data-room]'))button.onclick=()=>{
    linkToRoom(button.dataset.room)
  }
  document.getElementById('walk-back').onclick=()=>walk(2.3)
  document.getElementById('walk-next').onclick=()=>walk(-2.3)
  stage.addEventListener('wheel',event=>{if(walk(-event.deltaY*.02))event.preventDefault()},{passive:false})
  stage.addEventListener('keydown',event=>{
    const moves={ArrowUp:2.3,ArrowDown:-2.3,PageDown:-4,PageUp:4}
    if(moves[event.key]&&walk(moves[event.key]))event.preventDefault()
    if(event.key==='Escape')returnHall()
  })
  mount.addEventListener('pointerdown',event=>{
    touched=false
    if(event.pointerType!=='mouse')pointer={id:event.pointerId,y:event.clientY}
  })
  mount.addEventListener('pointermove',event=>{
    const rect=mount.getBoundingClientRect()
    mouseX=(event.clientX-rect.left)/rect.width*2-1
    if(pointer?.id===event.pointerId){
      const delta=event.clientY-pointer.y
      if(Math.abs(delta)>2)touched=true
      walk(delta*.03)
      pointer.y=event.clientY
    }
  })
  for(const action of ['pointerup','pointercancel'])mount.addEventListener(action,()=>{pointer=null})
  mount.addEventListener('pointerleave',()=>{mouseX=0;pointer=null})
  mount.addEventListener('click',event=>{
    if(touched||animating||!renderer)return
    const rect=mount.getBoundingClientRect()
    vec.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1)
    ray.setFromCamera(vec,camera)
    if(state==='front'&&ray.intersectObjects([frontDoors.left,frontDoors.right],true).length)open()
    else if(state==='hall'){
      const gates=Object.entries(station)
      const hit=ray.intersectObjects(gates.map(([,r])=>r.gate),true)[0]
      if(hit){
        const match=gates.find(([,r])=>r.gate===hit.object.parent)
        if(match)room(match[0])
      }
    }
  })
  new IntersectionObserver(([item])=>{viewing=item.isIntersecting},{threshold:.01}).observe(stage)

}
