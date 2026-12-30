import * as T from '../node_modules/three/build/three.module.js';
export {T};
const materials=new Map();
const sphere=new T.SphereGeometry(1,28,18);
const cube=new T.BoxGeometry();
export function put(parent,obj,x=0,y=0,z=0){
  parent.add(obj);
  obj.position.set(x,y,z);
  return obj;
}
export const group=(p,...xyz)=>put(p,new T.Group(),...xyz);
export function mesh(p,geo,color,...xyz){
  if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.73}));
  const obj=put(p,new T.Mesh(geo,materials.get(color)),...xyz);
  obj.castShadow=obj.receiveShadow=true;
  return obj;
}
export function ball(p,c,x,y,z,a,b=a,d=a){
  const o=mesh(p,sphere,c,x,y,z);
  o.scale.set(a,b,d);
  return o;
}
export function box(p,c,x,y,z,a,b,d){
  const o=mesh(p,cube,c,x,y,z);
  o.scale.set(a,b,d);
  return o;
}
export function cone(p,c,x,y,z,top,base,h){
  return mesh(p,new T.CylinderGeometry(top,base,h,32),c,x,y,z);
}
export function ring(p,c,x,y,z,r,w){
  return mesh(p,new T.TorusGeometry(r,w,10,40),c,x,y,z);
}
export function line(p,c,points,r){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  return mesh(p,new T.TubeGeometry(curve,16,r,8,false),c);
}
export function badge(p,c,x,y,z,r,teeth=5){
  const shape=new T.Shape();
  for(let i=0;i<teeth*2;i++){
    const a=Math.PI*i/teeth, s=i%2?r*.55:r;
    shape[i?'lineTo':'moveTo'](Math.sin(a)*s,Math.cos(a)*s);
  }
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:r*.28,bevelSize:r*.1,bevelThickness:r*.14,bevelSegments:4});
  geo.translate(0,0,-r*.14);
  return mesh(p,geo,c,x,y,z);
}
