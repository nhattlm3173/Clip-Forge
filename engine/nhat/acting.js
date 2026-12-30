import {T} from '../shapes.js';
import {poseHands} from './ik.js';
import {smooth} from '../actions.js';
const {sin,cos,PI,abs,min,max}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const Y=new T.Vector3(0,-1,0);
const up=new T.Vector3(0,1,0);
const across=new T.Vector3(1,0,0);
const ramp=(v,a,b)=>smooth((v-a)/(b-a));
const blinkAt=(t,m)=>ramp(t,m-.075,m)*(1-ramp(t,m,m+.105));

// Two rigid segments meet on a circle. Project a forward pole onto that circle
// to keep knees bent toward the toes, with the soles fixed in world space.
function stance(rig,i,target,dir,shoeYaw,pitch){
  const thigh=rig.legs[i],shin=rig.knees[i],foot=rig.feet[i];
  const v=target.clone().sub(rig.hip.position).sub(thigh.position);
  const len=v.length(),d=v.normalize();
  const forward=dir.clone().addScaledVector(d,-d.dot(dir)).normalize();
  const mid=d.clone().multiplyScalar(len/2).addScaledVector(forward,Math.sqrt(max(0,.725**2-len*len/4)));
  const end=d.multiplyScalar(len).sub(mid);
  thigh.quaternion.setFromUnitVectors(Y,mid.normalize());
  shin.quaternion.setFromUnitVectors(Y,end.normalize()).premultiply(thigh.quaternion.clone().invert());
  foot.quaternion.setFromAxisAngle(up,shoeYaw).multiply(new T.Quaternion().setFromAxisAngle(across,pitch))
    .premultiply(shin.quaternion.clone().invert().multiply(thigh.quaternion.clone().invert()));
}
function feetAt(cue,{phase,path,span,scale,steps:count}){
  const dx=cue.to[0]-cue.at[0],dz=cue.to[2]-cue.at[2];
  const length=Math.hypot(dx,dz)*span/scale;
  const walking=!!count;
  const direction=cue.walking?Math.atan2(dx,dz):cue.yaw*PI/180;
  const steps=count||1,step=min(steps-1,Math.floor(phase)),f=phase-step;
  const stride=walking?length/(steps-1):0;
  const power=min(1,stride/.84);
  const forward=new T.Vector3(sin(direction),0,cos(direction));
  const out=new T.Vector3(cos(direction),0,-sin(direction));
  const pitches=[];
  const targets=[-1,1].map((s,i)=>{
    const swing=(step%2)===(cue.mirror?1-i:i);
    const first=step===0,last=step===steps-1;
    const end=min(steps-1,step+1),start=max(0,step-1);
    // The back foot stays on its toe briefly after the opposite heel lands.
    const swingTime=max(0,(f-.13)/.87);
    const advance=swing?mix(start,end,smooth(swingTime)-.047*sin(PI*swingTime)**2*swingTime):step;
    const z=walking?advance*stride-path*length:cue.walking?0:s*.066;
    const x=cue.walking?.139:.199;
    const point=out.clone().multiplyScalar(s*x).addScaledVector(forward,z);
    const push=swing?(first?.11*ramp(f,.04,.34):.52*ramp(f,-.22,.31))*(1-ramp(f,.31,.64)):
      last?0:.52*ramp(f,.78,1.31);
    const land=swing?(last?0:.23*ramp(f,.52,.89)):first?0:.23*(1-ramp(f,0,.2));
    const pitch=(push-land)*power;
    pitches.push(pitch);
    // Pivot around the sole (toe at +.31, heel at -.12) instead of the ankle.
    const pivot=pitch>0?.31:-.12;
    const ankle=.15*sin(pitch)+pivot*(1-cos(pitch));
    point.addScaledVector(forward,ankle*cos(.065)).addScaledVector(out,s*ankle*sin(.065));
    // Round off the toe-to-heel change in mid-air so the knee doesn't snap.
    const clearance=swing?.057*power*sin(PI*swingTime)**2:0;
    const roll=.095*sin(pitch)+.215*Math.hypot(sin(pitch),clearance*2);
    point.y=.15*cos(pitch)+roll+clearance;
    return point;
  });
  const drive=power*ramp(phase,0,.96)*ramp(steps-phase,0,.96);
  return {targets,pitches,forward,direction,walking,drive};
}

export function perform(rig,cue,frame,sample){
  const {root,hip,body,head,arms,elbows,hands,digits,pass,phone}=rig;
  const {position,scale,yaw,p,progress,phase}=sample;
  const t=frame.t+cue.take*.673;
  const phoneUse=p.phone>.01;
  const run=sample.name==='run'||sample.name==='run_scared';
  const {targets,pitches,forward,direction,walking,drive}=feetAt(cue,sample);
  const heading=yaw*PI/180+p.yaw;
  root.position.set(...position);root.scale.setScalar(scale);
  root.rotation.set(0,heading,0);
  forward.applyAxisAngle(up,-heading);
  targets.forEach(v=>v.applyAxisAngle(up,-heading));
  const cycle=phase*PI,sign=cue.mirror?-1:1,breath=sin(t*2.91+.5);
  const shift=walking?.048*sign*sin(cycle)*ramp(phase,0,.45)*ramp(sample.steps-phase,0,.45):cue.walking?0:.035+.012*sin(t*1.19)+.028*p.resign;
  hip.position.set(shift+p.shift-.045*(p.rightKick**2-p.leftKick**2),1.57,-.438*p.sit-.338*p.squat);
  for(let i=0;i<2;i++){
    const kick=p[i?'rightKick':'leftKick'];
    const active=(cue.mirror?0:1)===i;
    const point=targets[i];
    if(kick){
      point.z-=.92*sin(kick);
      point.y+=.92*(1-cos(kick))+.143*abs(kick);
    }
    if(active){
      const tilt=.23*p.bounce-.22*p.toeTap;
      pitches[i]+=tilt;
      const pivot=tilt>0?.31:-.12;
      point.y+=.15*(cos(tilt)-1)+pivot*sin(tilt)+p.rightLift;
      point.z+=.15*sin(tilt)+pivot*(1-cos(tilt));
    }
    if(walking){
      const f=phase%1;
      if((Math.floor(phase)%2)===(cue.mirror?1-i:i)){
        const lift=(run?.156:sample.name==='march'?.13:0)+.056*(p.amplitude-1);
        point.y+=lift*drive*sin(PI*f)**2;
      }
    }
  }
  let height=cue.walking?1.591-drive*p.amplitude*(.002+.044*cos(cycle-.13)**2):1.575;
  if(walking&&phase<1)height-=.009*sin(cycle)**2;
  for(let i=0;i<2;i++){
    const v=targets[i];
    height=min(height,v.y+Math.sqrt(max(.01,1.448**2-(v.x-hip.position.x-rig.legs[i].position.x)**2-(v.z-hip.position.z)**2)));
  }
  hip.position.y=mix(height+min(0,p.bob)*.49,.925,p.sit)+.86*p.rise-.021*p.resign-.79*p.squat;
  if(p.fall!==0){
    hip.position.y=mix(hip.position.y,.204,abs(sin(p.fall)));
    hip.position.x-=.69*sin(p.fall);
  }
  for(let i=0;i<2;i++){
    targets[i].y+=.86*p.rise;
    stance(rig,i,targets[i],forward,direction-heading+(cue.walking?(i?.065:-.065):(i?.095:-.082)),pitches[i]);
  }
  const twist=.073*drive*sign*cos(cycle-.22);
  body.rotation.set(.038+.009*breath+.5*p.lean+.045*p.resign,walking?twist:p.torso*.6,walking?-shift*.35:-shift*.52+.45*p.sway);
  body.rotation.z+=p.fall;
  body.scale.y=1+.004*breath;
  pass.rotation.set(-.1-.065*sin(cycle*2+.4)*drive,.09,.065+(walking?.12*drive*sign*sin(cycle-.48):.035*sin(t*2)));
  const glance=walking&&!phoneUse&&!cue.action.startsWith('walk_')?.45*sin(direction)*smooth((progress-.64)/.33):0;
  head.rotation.set(.65*p.pitch+.004*breath+.015+glance*.29,p.turn*.89-glance-.75*twist,p.tilt*.64+.008*sin(t*1.73));
  const blink=max(...[.79,3.28,6.46,9.95].map(m=>blinkAt(t%18,m)),p.lid);
  rig.face({blink,openness:min(1.26,.81*p.eye*p.squint),gazeX:p.gazeX+.021*sin(t*2.2),gazeY:p.gazeY,
    raise:p.eyebrow*.53,asym:p.asym,smirk:p.grin+(cue.mood==='happy'?.55:0)+(p.smile-1)*.23,open:p.mouth,brow:p.brow*.5});
  for(let i=0;i<2;i++){
    const side=i?1:-1,key=i?'right':'left';
    const lift=(cue.mirror?1-i:i)?p.phone:0;
    const swing=walking&&!cue.holding&&(!cue.gesture||p.Lweight+p.Rweight>0)&&!p[key==='left'?'Lweight':'Rweight']?side*sign*(run?.48:.236)*p.armDrive*drive*cos(cycle-.21):p[key+1]*.81;
    const front=mix(swing+.078,-.48-.32*p.read,lift);
    arms[i].rotation.set(front,0,side*mix(walking?.15:p[key+'0']*.77,-.026,lift));
    elbows[i].rotation.set(mix(-.26-.081*abs(swing),-1.81-.095*p.read,lift)-(run?.7*drive:0),0,-side*.47*lift);
    hands[i].rotation.set(.08,-side*.72,-side*.07);
    const {fingers,thumb}=digits[i];
    for(let j=0;j<4;j++)fingers[j].rotation.x=mix(-.24-.083*j,.31,lift);
    thumb.rotation.x=mix(-.25,1.07+.24*p.tap,lift);
    thumb.rotation.z=side*mix(-.54,.8,lift);
  }
  phone.position.set(0,0,0);
  phone.quaternion.identity();
  phone.visible=phoneUse;
  rig.screen.intensity=.049*p.phone;
  poseHands(rig,cue,p);
  rig.updateHandSkin?.(cue,p);
  for(const update of rig.skinUpdates)update();
  return sample.name;
}
