import { MathUtils } from 'three'

// A single pose and a single mesh. The wrist and forearm rotate about the
// elbow while the head, opposite arm and shirt stay in place.
export function createWave(geometry,width,height){
  const points=geometry.getAttribute('position')
  const original=new Float32Array(points.array)
  const uv=geometry.getAttribute('uv')
  const elbow={u:.226,v:.323}
  const pivotX=(elbow.u-.5)*width
  const pivotY=(.5-elbow.v)*height
  const rig=[]
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    const outsideBody=1-MathUtils.smoothstep(u,.266,.323)
    const aboveElbow=1-MathUtils.smoothstep(v,elbow.v-.065,elbow.v+.037)
    const weight=outsideBody*aboveElbow
    if(weight>.001)rig.push({i,weight})
  }
  return {
    at(progress){
      const envelope=Math.sin(Math.PI*progress)
      const angle=.18*envelope*Math.sin(progress*4*Math.PI)
      for(const {i,weight} of rig){
        const x=original[i*3]-pivotX,y=original[i*3+1]-pivotY
        const turn=angle*weight
        const sin=Math.sin(turn),cos=Math.cos(turn)
        points.setXY(i,pivotX+x*cos-y*sin,pivotY+x*sin+y*cos)
      }
      points.needsUpdate=true
    },
  }
}
