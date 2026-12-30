import {smooth} from './actions.js';
import {matchWeight,sampleActor} from './motion.js';
const {sin,cos,exp,min,max}=Math;
export function cameraAt(frame,rigs){
  const {shot,u,local}=frame;
  const focus=shot.cues.find(c=>c.id===shot.focus)??shot.cues[0];
  const mode=shot.camera,v=smooth(u);
  const point=c=>{
    if(c.actor){
      const {position,scale}=sampleActor(c,frame);
      return [...position,scale];
    }
    const p=rigs.get(c.id).root.position;
    return [p.x,p.y,p.z,c.scale];
  };
  const [fx,fy,fz,size]=point(focus);
  const target=shot.focus||['close','follow','chase','portrait','impact','orbit','reveal','low','high'].includes(mode);
  let x=target?fx:0,y=target?fy+(focus.actor?(mode==='close'?1.95:1.58)*size:0):1.67,z=target?fz:0;
  let pitch=.2,angle=0,roll=0;
  let zoom={wide:1,medium:1.32,close:2.06,push:1+.55*v,pull:1.55-.55*v,follow:1.41}[mode];
  const fit=max(.65,size);
  switch(mode){
    case 'auto':{
      const visible=shot.focus?[focus]:shot.cues.filter(c=>!c.heldBy);
      let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
      for(const c of visible){
        const [cx,cy,cz,s]=point(c),r=(c.actor?1.21:.72)*s;
        left=min(left,cx-r); right=max(right,cx+r);
        top=max(top,cy+(c.actor?3.58*s:r)-cz*.2);
        bottom=min(bottom,cy-(c.actor?0:r)-cz*.2);
      }
      x=(left+right)*.5; y=(top+bottom)*.5; z=0;
      zoom=min(1.55,5.06/(right-left),5.55/(top-bottom))*(.975+.025*v);
      break;
    }
    case 'chase':{
      const dir=Math.sign(focus.to[0]-focus.at[0])||1;
      x+=dir*(shot.cues.some(c=>c.sync===focus.id)?-.42:.41)*size+.017*sin(local*19);
      y+=.035*sin(local*12);roll=.013*cos(local*12);
      zoom=(1.22+.12*v)/fit; angle=dir*.14; pitch=.155;
      break;
    }
    case 'orbit':angle=(v-.5)*.84; zoom=(1.21+.18*sin(v*Math.PI))/fit; break;
    case 'reveal':zoom=(2.17-1.17*v)/fit;y+=.45*(1-v)*size;angle=.23*(1-v);break;
    case 'low':pitch=.09;zoom=1.34/fit;y+=.1*size;break;
    case 'high':pitch=.55;zoom=1.29/fit;break;
    case 'portrait':zoom=(2.16+.16*v)/fit;y+=.49*size;pitch=.1;break;
    case 'impact':{
      const hit=exp(-local*5);
      zoom=(1.56+.42*smooth(local*5)+.12*hit*sin(local*23))/fit;
      y+=.38*size+.08*hit*sin(local*39);
      roll=.055*hit*sin(local*35);break;
    }
  }
  if(['work','seated','hands'].includes(mode)){
    x=fx;y=fy+1.52*size;z=fz;zoom=1.97/fit;
  }
  if(rigs.get(focus.id).human){
    const {p}=sampleActor(focus,frame);
    const drop=(.661*p.sit+.69*p.squat)*size;
    pitch=.069;
    if(['portrait','impact','close'].includes(mode)){
      y=fy+(mode==='close'?2.54:2.82)*size;
      zoom=(mode==='close'?3.14:mode==='portrait'?4.47+.27*v:4.65+.53*smooth(v*3))/fit;
      pitch=.025;
    }
    if(mode==='medium'){zoom=2.63/fit;y=fy+2.27*size;}
    if(mode==='follow'){zoom=1.78/fit;y=fy+1.66*size;}
    if(mode==='orbit'){zoom=1.82/fit;y=fy+1.69*size;}
    if(['medium','portrait','impact','close'].includes(mode)){
      x=fx;z=fz;y-=drop;
      if(focus.setup==='desk'){pitch=.122;y-=.043*size;}
    }
    if(mode==='work'){pitch=.195;angle=1.045;zoom=2.77/fit;y=fy+1.74*size;z=fz+.21*size;}
    if(mode==='hands'){angle=-1.16;pitch=.47;zoom=4.89/fit;y=fy+1.455*size;z=fz+.446*size;}
    if(mode==='seated'){pitch=.096;angle=.36;zoom=1.97/fit;y=fy+(1.62-.28*p.sit)*size;}
  }
  return {x,y,z,angle,pitch,roll,zoom};
}
export function aim(camera,frame,rigs,prior){
  const view=cameraAt(frame,rigs);
  const weight=matchWeight(frame);
  if(weight<1){
    for(const key in view)view[key]=prior[key]+(view[key]-prior[key])*weight;
  }
  const {x,y,z,angle,pitch,roll,zoom}=view;
  camera.position.set(x+50*sin(angle),y+50*pitch,z+50*cos(angle));
  camera.lookAt(x,y,z);
  camera.rotateZ(roll);
  camera.zoom=zoom;
  camera.updateProjectionMatrix();
  return view;
}
