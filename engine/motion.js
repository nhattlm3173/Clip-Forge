import {actions,gestures,clamp,smooth} from './actions.js';
import {perform} from './nhat/acting.js';
import {overlay,targets,handKeys} from './nhat/score.js';
import {deskBase} from './nhat/office.js';
const {sin,cos,abs,PI}=Math;
const lerp=(a,b,k)=>a+(b-a)*k;
const moods={
  normal:{},happy:{squint:.74,tilt:.07},sad:{brow:-.53,smile:-1,ears:.53,pitch:.16},
  wow:{eye:1.2,eyebrow:.04,mouth:1},angry:{brow:.56,smile:-1,squint:.72},
  sleepy:{squint:.1,tilt:.22},scared:{eye:1.21,mouth:1.03,brow:-.39,ears:.27},
  curious:{tilt:.24,eyebrow:.04,turn:.12},shy:{pitch:.21,tilt:-.19,turn:-.26,squint:.76},
  determined:{brow:.36,pitch:.09,squint:.85},
  exhausted:{squint:.56,pitch:.28,grin:-.31,resign:.7},skeptical:{asym:1.15,squint:.76,grin:-.24},
  awkward:{tilt:.13,grin:.43,eyebrow:.024},focused:{squint:.85,brow:.23},
  smug:{asym:1.1,grin:.71,pitch:-.13},nervous:{brow:-.29,eyebrow:.032,grin:.23},
  bored:{squint:.64,tilt:-.14,smile:.12},relieved:{grin:.5,squint:.77,brow:-.16}
};
function context(cue,clip,frame) {
  const {speed,at,to,id}=cue;
  const time= Math.max(0,Math.min(clip.length,frame.local-clip.start));
  const shift=(cue.take??0)*2.39996;
  const phase=time*speed*2*PI+shift;
  const breath=sin(frame.t*3+id.length+shift);
  return {phase,beat:sin(phase),voice:.24+.77*abs(sin(phase*3.7)),breath,
    length:clip.length,speed,u:time/clip.length,direction:Math.sign(to[0]-at[0])||Math.sign(cue.yaw)||1};
}
function pose(cue,clip,frame){
  const ctx=context(cue,clip,frame);
  const {breath,phase}=ctx;
  const base={rise:0,bob:.018*breath,lean:0,torso:0,sway:.02*breath,tilt:.04*breath,
    pitch:0,turn:.055*breath,ears:0,tail:.19*sin(phase*.79),stride:0,bend:0,kick:0,
    eyebrow:0,brow:.04,squint:1,eye:1,mouth:0,smile:1,yaw:0,fall:0,
    phone:0,read:0,gazeX:0,gazeY:0,asym:0,grin:0,tap:0,lid:0,resign:0};
  if(cue.human)Object.assign(base,{sit:0,shift:0,bounce:0,toeTap:0,squat:0,rightLift:0,armDrive:1,amplitude:1,
    throat:0,call:0,record:0,selfie:0,cup:0,drink:0,toast:0,tip:0,bread:0,bite:0,offer:0,chewed:0,lidAngle:0,closeHand:0});
  const room=cue.setup==='desk'?deskBase():cue.setup==='chair'?{sit:1}:{};
  const action=overlay(room,actions[clip.name](ctx));
  const gesture=cue.gesture?gestures[cue.gesture](ctx):{};
  const carrying=cue.holding&&!cue.gesture&&!['carry','present','lift','toss','catch'].includes(clip.name);
  const p=overlay({...base,...action,...moods[cue.mood]},gesture);
  if(cue.human){
    for(const side of ['L','R']){
      targets(p,side,p[side]);
      delete p[side];
    }
    if(cue.reaction){
      const u=clamp((frame.local/frame.shot.seconds-cue.reactAt)/(1-cue.reactAt));
      const reaction=actions[cue.reaction]({...ctx,u,phase:u*frame.shot.seconds*(1-cue.reactAt)*cue.speed*2*PI});
      for(const [key,v] of Object.entries(reaction))p[key]=lerp(p[key],v,smooth(u*7));
    }
    if(Array.isArray(cue.voice)){
      const a=frame.local/frame.shot.seconds*(cue.voice.length-1),i=Math.floor(a);
      p.mouth=lerp(cue.voice[i],cue.voice[i+1]??cue.voice[i],a-i);
    }
    if(cue.mirror){
      for(const key in handKeys)[p['L'+key],p['R'+key]]=[p['R'+key],p['L'+key]];
      for(const k of ['Lx','Rx','Lry','Rry','Lrz','Rrz','gazeX','shift','asym'])p[k]*=-1;
    }
  }
  const neutral=[.22+.035*breath,0];
  for(const side of ['left','right']){
    const angles=carrying?gestures.carry(ctx).arms:gesture[side]??gesture.arms??action[side]??action.arms??neutral;
    for(let i=0;i<2;i++)p[side+i]=lerp(neutral[i],angles[i],carrying?1:cue.intensity);
  }
  for(const key of ['rise','bob','lean','torso','sway','pitch','turn','tilt','ears','tail','stride','kick','bend']){
    p[key]=lerp(base[key],p[key],cue.intensity);
  }
  delete p.arms; delete p.left; delete p.right;
  p.elbow=cue.gesture||carrying?0:-Math.min(.63,abs(p.stride)*.42);
  p.leftKick=0;p.rightKick=p.kick;
  if(cue.mirror){
    for(const key of ['torso','turn','tilt','yaw','fall','sway','stride'])p[key]*=-1;
    for(const key of ['0','1','Kick']){
      [p['left'+key],p['right'+key]]=[p['right'+key],p['left'+key]];
    }
  }
  return p;
}
function blend(a,b,w){
  const p=Object.fromEntries(Object.keys(b).map(k=>[k,lerp(a[k],b[k],w)]));
  // Fade IK strength without animating an unused target through the origin.
  for(const s of ['L','R'])if(a[s+'weight']&&b[s+'weight']){
    for(const k of ['rx','ry','rz']){
      const key=s+k,d=b[key]-a[key];
      p[key]=a[key]+w*Math.atan2(sin(d),cos(d));
    }
  }
  for(const s of ['L','R'])if(a[s+'weight']===0||b[s+'weight']===0){
    const source=a[s+'weight']?a:b;
    for(const k in handKeys)if(k!=='weight')p[s+k]=source[s+k];
  }
  return p;
}
export function matchWeight(frame){
  return frame.shot.transition==='match'&&frame.previous?smooth(frame.local/Math.min(.36,frame.shot.seconds*.4)):1;
}
export function previousFrame(frame){
  const s=frame.previous;
  return {shot:s,local:s.seconds,t:s.to,u:1};
}

// Evaluate both sides of each blend from absolute time. Scrubbing never reuses the last rendered pose.
export function sampleActor(cue,frame){
  const clips=cue.clips;
  const index=clips.findIndex(c=>frame.local<c.end);
  const clip=clips[index]??clips.at(-1);
  const ctx=context(cue,clip,frame);
  const rate=clip.name==='run_scared'?.55*ctx.u+.45*ctx.u**2:clip.moves?ctx.u:smooth(ctx.u);
  let k=lerp(clip.from,clip.to,rate);
  const steps=clip.steps??0,phase=rate*steps;
  let path=0;
  if(steps){
    // Half a stride on entry and exit. Between contacts the hips travel at
    // constant speed. Camera and synchronized props use this same position.
    const remaining=steps-phase;
    const distance=phase<1?.5*phase**2:remaining<1?steps-1-.5*remaining**2:phase-.5;
    path=distance/(steps-1);
    k=lerp(clip.from,clip.to,path);
  }
  const position=cue.at.map((v,i)=>lerp(v,cue.to[i],k));
  let p=pose(cue,clip,frame);
  const w=smooth((frame.local-clip.start)/Math.min(cue.human?.36:.23,clip.length*.36));
  if(index>0&&w<1)p=blend(pose(cue,clips[index-1],frame),p,w);
  // Local spins return to the same orientation at 2π.
  if(index>0&&clips[index-1].name==='spin'&&w<1)p.yaw-=2*PI*(1-w)*(cue.mirror?-1:1);
  let yaw=cue.yaw, scale=cue.scale;
  const weight=matchWeight(frame);
  if(weight<1){
    const prev=frame.previous.cues.find(c=>c.id===cue.id);
    if(prev){
      const before=pose(prev,prev.clips.at(-1),previousFrame(frame));
      if(prev.clips.at(-1).name==='spin')before.yaw=0;
      p=blend(before,p,weight);
      yaw=lerp(prev.yaw,yaw,weight);
      scale=lerp(prev.scale,scale,weight);
      position.forEach((v,i)=>position[i]=lerp(prev.to[i],v,weight));
    }
  }
  return {p,position,yaw,scale,name:clip.name,progress:k,phase,steps,path,span:clip.to-clip.from};
}
function animateProp(root,cue,frame){
  const {at,to,scale,speed,motion,yaw}=cue;
  const time=frame.local*speed,phase=time*2*PI,u=frame.u;
  const k=cue.sync?sampleActor(frame.shot.cues.find(c=>c.id===cue.sync),frame).progress:
    motion==='drop'?u*u:motion==='arc'||motion==='roll'?u:smooth(u);
  root.position.set(...at.map((v,i)=>lerp(v,to[i],k)));
  root.rotation.set(0,yaw*PI/180,0);
  root.scale.setScalar(scale);
  switch(motion){
    case 'float':root.position.y+=.15*scale*sin(time*3);root.rotation.z=.16*sin(time*2);break;
    case 'spin':root.rotation.z=-time*2;break;
    case 'twirl':root.rotation.y+=time*3;break;
    case 'pulse':root.scale.multiplyScalar(1+.12*sin(phase));break;
    case 'roll':root.rotation.z=-(root.position.x-at[0])/(.5*scale);break;
    case 'bounce':{const f=time%1;root.position.y+=4*f*(1-f)*scale;break;}
    case 'arc':root.position.y+=4*u*(1-u)*1.6*scale;root.rotation.z=-phase;break;
    case 'wobble':root.rotation.z=.32*sin(phase)*Math.exp(-2*u);break;
    case 'pop':root.scale.multiplyScalar(.01+.99*smooth(time*3)+.18*sin(phase*1.7)*Math.exp(-5*time));break;
    case 'shake':root.position.x+=.08*sin(phase*6)*sin(PI*u);break;
    case 'swing':root.rotation.z=.53*sin(phase*.52)*smooth((1-u)*6);root.position.x+=sin(root.rotation.z)*scale;root.position.y+=(1-cos(root.rotation.z))*scale;break;
  }
}
export function animate(rig,cue,frame) {
  const {root}=rig;
  if(!cue.actor)return animateProp(root,cue,frame);
  const sample=sampleActor(cue,frame);
  if(rig.human)return perform(rig,cue,frame,sample);
  const {p,position,yaw,scale,name}=sample;
  const {body,head,arms,legs,eyes,ears,brows,tail,mouth,smile,elbows,knees,feet}=rig;
  root.position.set(...position);
  root.position.y+=scale*(p.rise+.72*(1-cos(p.fall)));
  root.rotation.set(0,yaw*PI/180+p.yaw,p.fall);
  root.scale.setScalar(scale);
  body.position.y=.49+p.bob;
  body.rotation.set(p.lean,p.torso,p.sway);
  head.rotation.set(p.pitch,p.turn,p.tilt);
  tail.rotation.z=p.tail;
  const blink=(frame.t+cue.id.length*.37)%3.4;
  for(let i=0;i<2;i++){
    const side=i?1:-1, key=i?'right':'left';
    ears[i].rotation.z=-side*(.21+.04*sin(frame.t*3)+p.ears);
    eyes[i].scale.y=Math.max(.06,Math.min(1,abs(blink-.09)*13+.06)*p.eye*p.squint);
    brows[i].rotation.z=side*p.brow;
    brows[i].position.y=.507+p.eyebrow;
    const swing=side*p.stride;
    const knee=Math.min(1.58,p.bend+.51*Math.max(0,swing));
    legs[i].rotation.x=swing-.54*knee+p[key+'Kick'];
    knees[i].rotation.x=knee;
    feet[i].rotation.x=-legs[i].rotation.x-knee;
    // Keep the soles level and the hip connected during a crouch.
    legs[i].position.y=.51-.355*(1-cos(knee*.5));
    arms[i].rotation.set(p[key+1],0,side*p[key+0]);
    elbows[i].rotation.x=p.elbow;
  }
  // Lower the hips to the supporting sole while the other leg swings through.
  const gap=Math.min(...legs.map((leg,i)=>leg.position.y-.195*cos(leg.rotation.x)-.165*cos(leg.rotation.x+knees[i].rotation.x)-.15));
  for(const leg of legs)leg.position.y-=gap;
  body.position.y-=gap;
  smile.visible=p.mouth<.12;
  smile.scale.y=p.smile;
  mouth.visible=!smile.visible;
  mouth.scale.y=.093*Math.max(.04,p.mouth);
  return name;
}
