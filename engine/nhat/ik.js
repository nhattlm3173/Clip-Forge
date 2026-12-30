import {T} from '../shapes.js';
import {mix} from './score.js';
const {abs,sin,cos,min,max,sqrt,PI}=Math;
const vec=(...a)=>new T.Vector3(...a),down=vec(0,-1,0);
const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));

// Analytic two-link reach. Compute all orientations before mixing to keep
// arbitrary timeline seeks independent of the previous rendered frame.
function solve(rig,i,wrist,orientation,weight){
  if(rig.solveHand){rig.solveHand(i,wrist,orientation,weight);return;}
  const a=rig.arms[i],b=rig.elbows[i],hand=rig.hands[i],s=i?1:-1;
  const d=wrist.clone().sub(a.position);
  const distance=min(.962,max(.099,d.length()));
  d.normalize();
  const high=T.MathUtils.smoothstep(wrist.y,.65,1.04);
  const pole=vec((.46-.11*high)*s,-.95,-.65+.8*high);
  // Reaching behind an ear can line the shoulder-to-wrist vector up
  // with the normal elbow pole. Keep this elbow outward through that arc.
  const behind=high*(1-T.MathUtils.smoothstep(wrist.z,.02,.23));
  pole.lerp(vec(s,-.07,.55),behind);
  if(rig.station.desk.visible){
    // Rest forearms on the desk when leaning across the keyboard.
    const torso=rig.body.rotation.x;
    const out=vec(s,.15,.13).applyQuaternion(rig.body.quaternion.clone().invert());
    pole.lerp(out,T.MathUtils.smoothstep(torso,.24,.66));
  }
  pole.addScaledVector(d,-d.dot(pole)).normalize();
  const along=(distance**2+.515**2-.45**2)/(2*distance);
  const mid=pole.multiplyScalar(sqrt(max(0,.515**2-along**2))).addScaledVector(d,along);
  const end=d.multiplyScalar(distance).sub(mid);
  const upper=new T.Quaternion().setFromUnitVectors(down,mid.normalize());
  const fore=new T.Quaternion().setFromUnitVectors(down,end.normalize());
  a.quaternion.slerp(upper,weight);
  b.quaternion.slerp(upper.clone().invert().multiply(fore),weight);
  hand.quaternion.slerp(fore.invert().multiply(orientation),weight);
}
function fingers(rig,i,w,curl,point,press){
  const {fingers,thumb}=rig.digits[i];
  for(let j=0;j<4;j++){
    const factor=j===0?0:point;
    const tap=press*cos(j*1.91);
    const fold=curl+factor*.81;
    const f=fingers[j];
    f.rotation.x=mix(f.rotation.x,-.08-.067*j-.69*fold+.238*tap,w);
    f.children[0].rotation.x=mix(-.31,-.19-1.03*fold+.14*tap,w);
  }
  thumb.rotation.x=mix(thumb.rotation.x,.49+.54*curl,w);
}
const deskToBody=(rig,v)=>rig.body.worldToLocal(rig.root.localToWorld(v));
function headToBody(rig,point){return point.applyQuaternion(rig.head.quaternion).add(rig.head.position)}
function wristInBody(rig,i){return rig.body.worldToLocal(rig.hands[i].getWorldPosition(vec()))}
function setItem(rig,i,item,q,offset){
  item.quaternion.copy(q);
  item.position.copy(wristInBody(rig,i)).add(offset.applyQuaternion(q));
}
export function poseHands(rig,cue,p){
  const {station,items,phone}=rig;
  const mirrored=cue.mirror?-1:1,i=cue.mirror?0:1;
  station.desk.visible=cue.setup==='desk';
  station.chair.visible=cue.setup!=='free';
  station.desk.scale.x=mirrored;
  station.lid.rotation.x=.11-1.653*p.lidAngle;
  station.light.intensity=.16*(1-p.lidAngle);
  station.mouse.position.set(.545,1.33,.407);
  rig.throat.position.y=1.067+.027*p.throat;
  for(const {key,x,row} of station.keys){
    const side=x*mirrored<0?'L':'R';
    const tap=p[side+'press']*cos(row*2+x*31);
    key.position.y=.035-.009*max(0,tap)*Math.exp(-(((x*mirrored-p[side+'x'])/.132)**2));
  }
  for(const j of [0,1]){
    const side=j?'R':'L';
    for(const f of rig.digits[j].fingers)f.children[0].rotation.x=-.31;
    const w=p[side+'weight'];
    if(!w)continue;
    const v=vec(p[side+'x'],p[side+'y'],p[side+'z']);
    const a=p[side+'head'],b=p[side+'desk'];
    if(b>.5&&j===i&&v.x*mirrored>.41){
      station.mouse.position.set(v.x*mirrored,1.33,v.z+.122);
    }
    const target=v.clone().multiplyScalar(1-a-b);
    if(a)target.addScaledVector(headToBody(rig,v.clone()),a);
    if(b)target.addScaledVector(deskToBody(rig,v.clone()),b);
    const q=rot(p[side+'rx'],p[side+'ry'],p[side+'rz']);
    if(b)q.premultiply(new T.Quaternion().slerp(rig.body.quaternion.clone().invert(),b));
    if(a)q.premultiply(new T.Quaternion().slerp(rig.head.quaternion,a));
    solve(rig,j,target,q,w);
    fingers(rig,j,w,p[side+'curl'],p[side+'point'],p[side+'press']);
  }
  if(p.closeHand>0){
    const edge=station.lid.localToWorld(vec(.361,.632,.047));
    const dest=rig.body.worldToLocal(edge.add(vec(0,.074,-.201)));
    const grip=rig.body.quaternion.clone().invert().multiply(rot(-1.25,0,0));
    solve(rig,i,dest,grip,p.closeHand);
    fingers(rig,i,p.closeHand,.08,0,0);
  }
  if(p.phone>.01){
    const q=rot(-.28+.16*p.read,-.32*mirrored,-.071*mirrored);
    const goal=wristInBody(rig,i);
    if(p.call>0){
      q.slerp(rot(-.18,mirrored*1.43,.14*mirrored),p.call);
      goal.lerp(headToBody(rig,vec(.314*mirrored,-.179,.095)),p.call);
    }
    if(p.record>0){
      q.slerp(rot(.32,-.2*mirrored,0),p.record);
      goal.lerp(headToBody(rig,vec(.212*mirrored,-.403,.341)),p.record);
    }
    if(p.selfie>0){
      goal.lerp(vec(.339*mirrored,1.23,.819),p.selfie);
      q.slerp(rot(-.23,.24*mirrored,0),p.selfie);
    }
    const grip=q.clone().multiply(rot(0,0,-mirrored*PI/2));
    grip.slerp(rot(2.84,mirrored*1.24,-.25*mirrored),p.call);
    const amount=max(p.call,p.record,p.selfie);
    if(amount>0)solve(rig,i,goal,grip,amount);
    rig.hands[i].quaternion.copy(grip).premultiply(rig.arms[i].quaternion.clone().invert()).premultiply(rig.elbows[i].quaternion.clone().invert());
    setItem(rig,i,phone,q,vec(-.137*mirrored,.053,-.039).lerp(vec(.028*mirrored,.111,-.062),p.call));
  }
  items.cup.visible=p.cup>.01;
  items.bread.visible=p.bread>.01;
  items.tip.visible=p.chewed<.5;
  for(const kind of ['cup','bread']){
    const w=p[kind];if(w<=.01){
      items[kind].position.setScalar(0);items[kind].quaternion.identity();items[kind].scale.setScalar(1);continue;
    }
    const cup=kind==='cup',s=mirrored;
    const amount=cup?p.drink:p.bite,offer=cup?p.toast:p.offer;
    const q=rot(cup?-.63*p.tip:-.39*amount,0,cup?-.08*s*p.tip:-.25*s);
    const offset=cup?vec(-.194*s,.024,.024):vec(-.129*s,.031,.018);
    const point=vec(.19*s,.536,.555).lerp(vec(.31*s,.978,.86),offer);
    const mouth=headToBody(rig,vec(0,-.14,.215));
    const rim=cup?vec(0,.119,-.116):vec(0,.26,-.06);
    point.lerp(mouth.sub(rim.applyQuaternion(q)),amount);
    const target=point.sub(offset.clone().applyQuaternion(q));
    const grip=q.clone().multiply(rot(-.33,-.11*s,-1.53*s));
    solve(rig,i,target,grip,w);
    fingers(rig,i,w,.86,0,0);
    items[kind].scale.x=s;
    setItem(rig,i,items[kind],q,offset);
  }
}
