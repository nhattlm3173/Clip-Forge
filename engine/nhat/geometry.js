import {T,mesh} from '../shapes.js';
const {sin,cos,PI}=Math;

// Cross sections go from bottom to top: height, half width, front, back, lateral offset.
export function loft(parent,color,rows,warp,segments=48,steps=4){
  const positions=[],indices=[];
  const n=(rows.length-1)*steps;
  function sample(k,t){
    const i=Math.min(rows.length-2,Math.floor(t)),f=t-i;
    const at=j=>rows[Math.min(rows.length-1,Math.max(0,j))][k]??0;
    const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-3*c+d-a)));
  }
  for(let i=0;i<=n;i++){
    const [y,w,front,back,dx]=[0,1,2,3,4].map(k=>sample(k,i/steps));
    for(let j=0;j<segments;j++){
      const a=j*PI*2/segments;
      const point=new T.Vector3(dx+w*sin(a),y,(front+back+(front-back)*cos(a))/2);
      warp?.(point,a,i/n);
      positions.push(...point.toArray());
      if(i<n){
        const b=i*segments+j,c=i*segments+(j+1)%segments;
        indices.push(b,c,b+segments,c,c+segments,b+segments);
      }
    }
  }
  const base=positions.length/3,top=base+segments;
  positions.push(...positions.slice(0,segments*3),...positions.slice(-segments*3));
  for(let j=1;j<segments-1;j++)indices.push(base,base+j+1,base+j,top,top+j,top+j+1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(parent,geo,color);
}

// Blend the sleeve or trouser mesh through a two-bone bend, in parent space.
export function bendAt(surface,joint,width,wrist){
  const geo=surface.geometry,attr=geo.attributes.position,rest=attr.array.slice();
  const v=new T.Vector3(),rot=new T.Quaternion(),anchor=joint.position;
  const weights=Array.from({length:attr.count},(_,i)=>T.MathUtils.smoothstep(anchor.y-rest[3*i+1],-width,width));
  const wristWeights=wrist&&Array.from({length:attr.count},(_,i)=>
    T.MathUtils.smoothstep(anchor.y+wrist.position.y-rest[3*i+1],-.086,.022));
  const wristPivot=new T.Vector3(),wristTwist=new T.Quaternion(),elbowInverse=new T.Quaternion();
  return ()=>{
    if(wrist){
      wristPivot.copy(wrist.position).applyQuaternion(joint.quaternion).add(anchor);
      wristTwist.copy(joint.quaternion).multiply(wrist.quaternion).multiply(elbowInverse.copy(joint.quaternion).invert());
    }
    for(let i=0;i<attr.count;i++){
      if(!weights[i])continue;
      rot.identity().slerp(joint.quaternion,weights[i]);
      v.fromArray(rest,i*3).sub(anchor).applyQuaternion(rot).add(anchor);
      if(wristWeights?.[i]){
        rot.identity().slerp(wristTwist,wristWeights[i]);
        v.sub(wristPivot).applyQuaternion(rot).add(wristPivot);
      }
      attr.setXYZ(i,v.x,v.y,v.z);
    }
    attr.needsUpdate=true;
    geo.computeVertexNormals();
  };
}

// Tapered, curved locks of hair, brows and creases.
export function stroke(parent,color,points,widths,flat=1){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  const segments=points.length*5;
  const geo=new T.TubeGeometry(path,segments,1,10,false);
  const pos=geo.attributes.position;
  for(let i=0;i<=segments;i++){
    const t=i/segments;
    const center=path.getPointAt(t);
    const f=t*(widths.length-1),j=Math.floor(f);
    const r=T.MathUtils.lerp(widths[j],widths[j+1]??widths[j],f-j);
    for(let k=0;k<=10;k++){
      const idx=i*11+k;
      pos.setXYZ(idx,center.x+(pos.getX(idx)-center.x)*r,center.y+(pos.getY(idx)-center.y)*r,center.z+(pos.getZ(idx)-center.z)*r*flat);
    }
  }
  geo.computeVertexNormals();
  return mesh(parent,geo,color);
}
export function rounded(p,color,x,y,z,w,h,d,r){
  const s=new T.Shape(),a=w/2-r,b=h/2-r;
  s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.absarc(a,-b,r,-Math.PI/2,0);
  s.lineTo(a+r,b);s.absarc(a,b,r,0,Math.PI/2);
  s.lineTo(-a,b+r);s.absarc(-a,b,r,Math.PI/2,Math.PI);
  s.lineTo(-a-r,-b);s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);
  const e=Math.min(r*.35,d*.32);
  const geo=new T.ExtrudeGeometry(s,{depth:d-2*e,bevelSegments:3,bevelSize:e,bevelThickness:e,curveSegments:5});
  geo.translate(0,0,e-d/2);
  return mesh(p,geo,color,x,y,z);
}
