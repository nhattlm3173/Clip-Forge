import {scores} from './nhat/repertoire.js';
// Pose channels are angles in radians relative to the rig's neutral stance.
// Each arm is [outward angle, forward angle]. Positive pitch looks down.
const {sin,cos,PI,abs,max}=Math;
export const clamp=v=>Math.max(0,Math.min(1,v));
export const smooth=v=>clamp(v)**2*(3-2*clamp(v));
const pulse=(v,centre,width)=>Math.exp(-(((v-centre)/width)**2));
const step=(c,rate,swing,bob,lean)=>{
  const stride=sin(c.phase*rate), lift=abs(stride);
  return {stride:stride*swing,bob:bob*lift,lean,sway:stride*.055,
    left:[.27,stride*swing],right:[.27,-stride*swing],ears:.1*lift,tail:.25*stride};
};
const jump=(c,height,rate)=>{
  const cycles=max(1,Math.round(c.length*c.speed*rate));
  const v=c.u===1?1:c.u*cycles%1;
  const flight=clamp((v-.15)/.68), lift=4*flight*(1-flight);
  const bend=pulse(v,.11,.065)+pulse(v,.87,.055);
  return {rise:height*lift,bob:-.14*bend,lean:.24*bend,pitch:-.18*lift,
    stride:.45*lift,arms:[.38+1.97*lift,-.21*lift],ears:.29*bend-.12*lift};
};
const open=[1.25,-.28], carry=[-.30,-1.58], chin=[-.49,-1.98];
export const gestures={
  wave:({phase})=>({right:[2.35+.45*sin(phase*1.6),-.1],tilt:.1}),
  point:({beat})=>({right:[1.54+.045*beat,0],turn:.23}),
  talk:({beat,voice})=>({left:[.65-.31*beat,-.46],right:[.65+.31*beat,-.46],pitch:.05*beat,mouth:voice}),
  nod:({beat})=>({pitch:.29*beat}),
  shake:({phase})=>({turn:.43*sin(phase*1.4)}),
  think:({breath})=>({right:chin,tilt:-.23,pitch:-.08+.045*breath}),
  reach:()=>({arms:[.12,-1.42]}),
  salute:()=>({right:[2.37,-.6],tilt:.09,turn:.12}),
  look_around:({phase})=>({turn:.69*sin(phase*.38),pitch:-.07*cos(phase*.76)}),
  look_up:()=>({pitch:-.46,arms:[.36,-.13],mouth:.47}),
  listen:({beat})=>({right:[2.67,-.41],turn:-.33,tilt:.26+.04*beat,ears:-.1}),
  shrug:({beat})=>({arms:[1.06+.12*beat,-.45],tilt:-.23,bob:.06,eyebrow:.03}),
  explain:({beat,voice})=>({right:[1.24+.3*beat,-.36],left:[.35,-.64],tilt:.08*beat,mouth:voice}),
  whisper:({voice})=>({right:[-.48,-2.03],turn:-.36,tilt:.12,mouth:voice*.55}),
  shout:({beat})=>({arms:[-.39,-2.04],pitch:-.19,mouth:1.12+.14*beat,eyebrow:.03}),
  clap:({phase})=>({arms:[-.27-.29*cos(phase*2),-1.58],pitch:.065*sin(phase*2),squint:.78}),
  carry:()=>({arms:carry,pitch:.15}),
  present:({u})=>({arms:[-.25,-1.32-.52*smooth(u*2)],tilt:.08}),
  plead:({beat})=>({arms:[-.58,-1.44-.13*beat],pitch:-.16,tilt:.14,brow:-.46,mouth:.46}),
  shield:()=>({left:[-.21,-2.19],right:[-.58,-1.82],squint:.2,pitch:.22}),
  stretch:({u})=>({arms:[.27+2.56*sin(PI*u),-.18],pitch:-.25*sin(PI*u),squint:.22})
};
export const travel={
  walk:c=>step(c,1.35,.58,.052,0),
  run:c=>step(c,2.25,.93,.085,.2),
  run_scared:c=>{
    const f=c.phase*(1.56+.48*c.u), swing=sin(f);
    return {...step({...c,phase:f},1,1.04,.084,.22),turn:-c.direction*1.08*pulse(c.u,.56,.14),
      pitch:-.21,left:[1.74+.54*swing,-.26],right:[1.74-.54*swing,-.26],
      mouth:1.18,brow:-.39,ears:.38,eye:1.16};
  },
  sneak:c=>({...step(c,.81,.62,.04,.32),bob:-.1+.06*abs(c.beat),turn:.34*sin(c.phase*.44),
    left:[.5,-1.15+.24*c.beat],right:[.5,-1.15-.24*c.beat],squint:.72}),
  march:c=>({...step(c,1.25,1.07,.08,-.11),pitch:-.15,brow:.36}),
  tiptoe:c=>({...step(c,1.05,.35,.08,.08),left:open,right:open,pitch:-.14}),
  limp:c=>({...step(c,.95,.44,.04,.13),sway:.19*max(0,c.beat),bob:-.1*max(0,c.beat),brow:-.5,smile:-1}),
  skip:c=>({...step(c,1,.73,.08,0),rise:.32*max(0,c.beat),left:[1-.65*c.beat,0],right:[1+.65*c.beat,0],tilt:.14*c.beat}),
  fly:c=>({rise:.78+.13*c.beat,arms:[1.55+.16*c.beat,0],lean:.31,pitch:-.3,stride:.22,tilt:.12*c.beat}),
  slide:c=>({arms:open,sway:-.37*c.direction,stride:.56,bob:-.18,lean:-.14,turn:c.direction*.25}),
  jump:c=>jump(c,.73,1),
  hop:c=>({...jump(c,.35,1.55),arms:[.41,-.76]}),
  leap:c=>({...jump({...c,speed:1/c.length},1.09,1),turn:c.direction*.2}),
};
export const actions={
  ...gestures,...travel,
  check_phone:({u})=>{
    const read=smooth((u-.1)*2.15);
    return {phone:1,read:2.34*read-1.34,pitch:.47*read,turn:.21*read,tilt:-.063,gazeY:-.174,
      gazeX:.12,grin:.83*smooth((u-.55)*4),asym:.64,eyebrow:.031*read,tap:sin(u*28)};
  },
  payday:({u})=>({phone:1,read:1,pitch:.45-.08*sin(u*PI),turn:.2,tilt:-.086,grin:.87,asym:.52,
    gazeY:-.16,gazeX:.096,eyebrow:.026,squint:.81,tap:sin(u*31),mouth:.18*sin(u*PI)}),
  double_take:({u})=>{
    const shock=smooth((u-.09)*8),closer=smooth((u-.45)*3.6);
    return {phone:1,read:1+.4*closer,pitch:.44-.19*shock+.21*closer,lean:-.09*shock+.23*closer,
      turn:.21,grin:.87*(1-shock),mouth:.24*shock,asym:.5-.75*shock,eyebrow:.05*shock-.06*closer,
      eye:1+.28*shock-.45*closer,gazeY:-.17,gazeX:.14-.18*closer,lid:pulse(u,.425,.035)};
  },
  side_eye:({u})=>({phone:1,read:1,pitch:.39,turn:.18-.25*smooth((u-.35)*3),tilt:-.11,
    gazeX:.11-.46*smooth((u-.13)*13),gazeY:-.18+.22*smooth((u-.13)*13),asym:1,smile:-.1,squint:.79}),
  deadpan:({u})=>{
    const up=smooth((u-.16)*3.4),drop=smooth((u-.31)*2.25),eyes=smooth((u-.09)*14);
    return {phone:1,read:1-drop*2.24,turn:.17-.17*up,pitch:.41-.43*up,tilt:.044*up,
      gazeX:.09*(1-eyes),gazeY:-.17+.185*eyes,smile:.32,squint:.81,asym:.5,eyebrow:-.01,
      lid:pulse(u,.79,.026),resign:drop};
  },
  fake_smile:({u})=>({phone:1,read:-1.24,pitch:-.02,tilt:.04,smile:.32,
    grin:.84*smooth((u-.19)*5),asym:.61,eyebrow:.021*smooth((u-.35)*4),squint:.81,resign:1}),
  idle:()=>({}),
  dance:({beat})=>({sway:.22*beat,left:[1.45-beat,0],right:[1.45+beat,0],stride:.28*beat,tilt:-.24*beat}),
  cheer:c=>({...jump(c,.28,1.1),arms:[2.22+.25*c.beat,0],mouth:.82,squint:.63}),
  bow:({u})=>({lean:.78*sin(PI*u),arms:[.14,-.15]}),
  sleep:({breath})=>({pitch:.27,tilt:.24,arms:[-.38,-.55],squint:.06,mouth:.37+.14*breath}),
  surprise:({u})=>({rise:.18*pulse(u,.18,.1),arms:open,eye:1.23,mouth:1,eyebrow:.05,lean:-.13}),
  laugh:({phase})=>({squint:.11,arms:[-.46,-.91],mouth:1+.21*sin(phase*3),lean:.16*sin(phase*2)-.11,bob:.07*abs(sin(phase*2))}),
  cry:({phase})=>({arms:[-.39,-2.16],squint:.12,smile:-1,brow:-.52,pitch:.19+.08*sin(phase*2),ears:.5}),
  shiver:({phase})=>({arms:[-.71,-1.08],sway:.055*sin(phase*6),tilt:.055*cos(phase*6),brow:-.49,smile:-1,ears:.29}),
  angry_stomp:({beat})=>({stride:.64*max(0,beat),bob:-.08*max(0,-beat),lean:.15,arms:[.48,-.41],brow:.63,smile:-1}),
  yawn:({u})=>({right:chin,mouth:1.32*sin(PI*u),pitch:-.33*sin(PI*u),squint:.15}),
  dizzy:({phase})=>({sway:.25*sin(phase*.68),turn:.32*cos(phase*.68),arms:open,mouth:.56,tilt:.19}),
  proud:()=>({arms:[.56,-.24],lean:-.12,pitch:-.18,tilt:.08,squint:.73}),
  sigh:({u})=>({lean:.19*smooth(u),pitch:.27*smooth(u),ears:.54*smooth(u),mouth:.58*sin(PI*u),brow:-.36}),
  panic:({phase,beat})=>({turn:.55*beat,sway:.13*beat,left:[2.25+.61*sin(phase*2),0],right:[2.25-.61*sin(phase*2),0],mouth:1.17,brow:-.39}),
  crouch:()=>({bob:-.27,lean:.27,pitch:-.18,arms:[.38,-.85],bend:1.05}),
  hide:({beat})=>({bob:-.25,bend:1.08,lean:.19,arms:[-.41,-2.21],pitch:.24+.035*beat,ears:.56,squint:.21}),
  dodge:({u,direction})=>({sway:-.62*direction*sin(PI*u),bob:-.23*sin(PI*u),arms:open,bend:.82*sin(PI*u)}),
  spin:({u})=>({yaw:2*PI*smooth(u),arms:[.22+1.34*sin(PI*u),0]}),
  kick:({u})=>({kick:-1.45*pulse(u,.52,.15)+.55*pulse(u,.27,.12),arms:open,lean:-.19}),
  punch:({u})=>({right:[.18,-.68-1.1*pulse(u,.5,.16)],left:[-.32,-1.28],torso:-.43*pulse(u,.52,.19),brow:.41}),
  push:({beat})=>({arms:[.08,-1.55+.21*beat],lean:.35,pitch:-.18,brow:.44,stride:.53}),
  pull:({beat})=>({arms:[-.26,-1.12+.36*beat],lean:-.28,pitch:.22,stride:-.58,brow:.36}),
  lift:({u})=>({arms:[-.29,-.82-1.02*smooth(u)],lean:.52*(1-smooth(u)),bob:-.24*(1-smooth(u)),bend:.86*(1-smooth(u))}),
  toss:({u})=>({arms:[-.21,-.65-1.65*pulse(u,.59,.19)],lean:.32-.55*pulse(u,.59,.25),pitch:-.28*smooth(u)}),
  catch:({u})=>({arms:[-.25,-1.92+.64*smooth(u*2-1)],lean:-.21*pulse(u,.6,.16),pitch:.18}),
  celebrate:({beat,phase})=>({arms:[2.47+.23*beat,0],sway:.21*beat,turn:.34*beat,eye:1.14,mouth:.89,bob:.08*abs(sin(phase))}),
  faint:({u})=>({fall:1.48*smooth((u-.22)*2.1),arms:[.62,-.12],squint:.12,mouth:.51}),
  wake:({u})=>({pitch:.33-.54*smooth(u*2),squint:.08+.92*smooth(u*3-1),arms:[.35+2.15*sin(PI*u),0],mouth:.69*sin(PI*u)})
};
for(const [name,score] of Object.entries(scores)){
  if(Object.hasOwn(actions,name))throw Error('Duplicate action '+name);
  actions[name]=score.pose;
  if(score.move)travel[name]=score.pose;
  if(score.gesture)gestures[name]=score.pose;
}
