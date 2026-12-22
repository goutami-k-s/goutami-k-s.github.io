/*! Adapted from portfolio-itom (Tomasz Szmajda, MIT), commit 3e82d28.
 * Original: src/components/canvas/entrance/EntranceDoors.jsx,
 * src/components/canvas/corridor/DoorSection.jsx, src/hooks/useInfiniteCamera.js.
 * Retained choreography and easing, with new scene coordinates and renderer.
 * Complete notice: /credits/ITom-MIT.txt
 */
import { gsap } from 'gsap'
import { MathUtils } from 'three'

export function entranceMotion({camera, left, right, leftHandle, rightHandle, end, reduced, done}) {
  const duration = seconds => reduced ? 0 : seconds
  const tl = gsap.timeline({ onComplete: done })
  tl.to(leftHandle.rotation, {z:.4,duration:duration(.15),ease:'power2.out'},0)
  tl.to(rightHandle.rotation,{z:-.4,duration:duration(.15),ease:'power2.out'},0)
  tl.to(left.rotation,{y:-Math.PI*.55,duration:duration(.9),ease:'power2.out'},duration(.1))
  tl.to(right.rotation,{y:Math.PI*.55,duration:duration(.9),ease:'power2.out'},duration(.1))
  tl.to(camera.position,{z:end.z,y:end.y,duration:duration(1.8),ease:'power2.inOut'},duration(.3))
  return tl
}

export function roomMotion({camera, door, side, align, enter, reduced, returning, done}) {
  const duration = seconds => reduced ? 0 : seconds
  const tl=gsap.timeline({onComplete:done})
  if(returning){
    tl.to(camera.position,{x:align.x,z:align.z,duration:duration(1.5),ease:'power2.inOut'})
    tl.to(door.rotation,{y:0,duration:duration(.7),ease:'power2.out'})
    tl.to(camera.position,{x:0,z:align.z+1.4,duration:duration(1),ease:'power2.inOut'},'<')
    tl.to(camera.rotation,{y:0,duration:duration(1),ease:'power2.inOut'},'<')
  }else{
    tl.to(camera.position,{x:align.x,z:align.z,duration:duration(1),ease:'power2.inOut'},0)
    tl.to(camera.rotation,{y:-side*Math.PI/2,duration:duration(1),ease:'power2.inOut'},0)
    tl.to(door.rotation,{y:-side*Math.PI*.6,duration:duration(.7),ease:'power2.out'})
    tl.to(camera.position,{x:enter.x,z:enter.z,duration:duration(1.5),ease:'power2.inOut'})
  }
  return tl
}

export function dampHall(current,target,reduced,elapsed) {
  // Normalize the original 0.035 per-frame interpolation to 60 fps.
  const smoothing = reduced ? 1 : 1-Math.pow(1-.035,Math.min(elapsed,70)/16.667)
  return MathUtils.lerp(current,target,smoothing)
}

export function dampGlance(current,target,elapsed) {
  const rate=Math.abs(target)<Math.abs(current)?.08:.03
  return MathUtils.lerp(current,target,1-Math.pow(1-rate,Math.min(elapsed,70)/16.667))
}
