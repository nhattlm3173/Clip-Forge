// One entry drives validation, sampling, the browser and the short CLI catalogue.
export const scores=Object.create(null);
export function section(group,category,defaults={}){
  return (name,label,pose,options={})=>{
    if(scores[name])throw Error('Duplicate animation '+name);
    scores[name]={group,category,label,pose,camera:'medium',seconds:2.6,...defaults,...options};
  };
}
export const mix=(a,b,t)=>a+(b-a)*t;
export function ease(u,a=0,b=1){
  const t=Math.max(0,Math.min(1,(u-a)/(b-a)));
  return t*t*(3-2*t);
}
export const hold=(u,a=.08,b=.32,c=.72,d=.97)=>ease(u,a,b)*(1-ease(u,c,d));
export const hit=(u,m,w=.09)=>Math.exp(-(((u-m)/w)**2));
export const nod=(u,t=.36,size=.25)=>size*(hit(u,t)-.39*hit(u,t+.135));
export const glance=(u,side=1,start=.2,amount=.45)=>({
  gazeX:side*amount*ease(u,start,start+.07),
  turn:side*amount*.92*ease(u,start+.08,start+.31),
  tilt:-side*.056*ease(u,start+.16,start+.44)
});
export const speak=(u,phase)=>hold(u,.04,.15,.82,.96)*(.16+.5*Math.abs(Math.sin(phase*2.3+.42*Math.sin(phase)))+.11*Math.sin(phase*3.5));
// Wrist poses. Body, skull and fixed workstation are separate spaces so a
// finger can stay on the glasses as the head turns or a key as the torso leans.
export const wrist=(x,y,z,rx=-1.35,rz=0,extra={})=>({x,y,z,rx,rz,...extra});
export const touch=(x,y,z,rx=2.56,rz=0,extra={})=>wrist(x,y,z,rx,rz,{space:'head',...extra});
export const fixed=(x,y,z,rx=-1.5,rz=0,extra={})=>wrist(x,y,z,rx,rz,{space:'desk',...extra});
export const handKeys={weight:0,x:0,y:0,z:0,head:0,desk:0,rx:0,ry:0,rz:0,curl:0,point:0,press:0};
export function targets(p,side,hand){
  for(const [key,zero] of Object.entries(handKeys))p[side+key]=hand?.[key]??zero;
  if(hand){
    p[side+'head']=hand.head??Number(hand.space==='head');
    p[side+'desk']=hand.desk??Number(hand.space==='desk');
    p[side+'weight']=hand.weight??1;
  }
}
export function overlay(base,layer){
  // A short gesture can interrupt typing with just one hand.
  const p={...base,...layer};
  for(const side of ['L','R']){
    const a=base[side],b=layer[side];
    if(!a||!b)continue;
    const w=b.weight??1;
    if(w===0){p[side]=a;continue;}
    if(w===1)continue;
    p[side]={};
    for(const key in handKeys){
      const start=a[key]??0;
      let end=b[key]??0;
      if(['rx','ry','rz'].includes(key))end=start+Math.atan2(Math.sin(end-start),Math.cos(end-start));
      p[side][key]=mix(start,end,w);
    }
    if(a.space==='desk'&&b.space!=='desk'){
      // A curved lift clears the keyboard on departure and return.
      p[side].y+=.084*Math.sin(Math.PI*w);
      p[side].z+=.078*Math.sin(Math.PI*w);
    }
    p[side].weight=mix(a.weight??1,1,w);
    p[side].head=mix(Number(a.space==='head'),Number(b.space==='head'),w);
    p[side].desk=mix(Number(a.space==='desk'),Number(b.space==='desk'),w);
  }
  return p;
}
