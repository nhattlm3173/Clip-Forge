import {T} from './shapes.js';
import {smooth} from './actions.js';

const {sin,cos,PI}=Math;
const fract=x=>x-Math.floor(x);
const colours={
  rain:['#a4d8ff'],snow:['#ffffff'],leaves:['#92c443','#ffad3d','#bbda61'],
  petals:['#ff9fc1','#ffd1e0','#fff4ef'],confetti:['#fada50','#ff4968','#26deb4','#af84ff'],
  fireflies:['#ffff81','#fffca8'],sparkles:['#fff4aa','#fffdf2'],dust:['#efd4b1']
};
export function particles(){
  const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false});
  const cloud=new T.InstancedMesh(new T.SphereGeometry(1,8,6),material,160);
  const dummy=new T.Object3D(),colour=new T.Color();
  cloud.frustumCulled=false;
  cloud.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return (scene,frame,view,runner)=>{
    const {shot,t,local}=frame;
    if(cloud.parent!==scene)scene.add(cloud);
    const style=shot.effect==='none'&&runner?'dust':shot.effect;
    cloud.visible=style!=='none';
    if(!cloud.visible)return;
    const palette=colours[style],dust=style==='dust';
    cloud.count=dust?15:style==='rain'?160:style==='confetti'?120:65;
    material.opacity=dust?.31:style==='rain'?.45:.87;
    for(let i=0;i<cloud.count;i++){
      const a=fract((i+1)*.618034),b=fract((i+1)*.7548777),c=fract((i+1)*.41421356);
      let x=view.x+(a-.5)*8,z=4*c-2.6;
      let y=8-10*fract(b+t*(.1+c*.09)),r=.026+c*.033;
      dummy.rotation.set(0,0,0);
      dummy.scale.setScalar(r);
      switch(style){
        case 'dust':{
          const v=fract(local*1.8+b);
          const pos=runner?.position??{x:view.x,y:0,z:0};
          x=pos.x-(runner?.direction??1)*v*(.8+a*.68);
          y=.065+v*(.18+c*.21);z=pos.z+.29*(a-.5);
          dummy.scale.setScalar(.17*sin(v*PI)*smooth(local*5));
          break;
        }
        case 'rain':
          y=8-10*fract(b+t*(.93+.24*c));x+=y*.13;
          dummy.rotation.z=-.13;dummy.scale.set(.008,.12+.09*a,.008);break;
        case 'snow':
          x+=.57*sin(t+a*20);dummy.scale.setScalar(r*.61);break;
        case 'fireflies':case 'sparkles':{
          const glow=(.5+.5*sin(t*(2+3*c)+i))**2;
          x+=.37*sin(t+i); y=.19+b*6+.25*cos(t*1.4+i);
          dummy.scale.setScalar(r*glow);
          if(style==='sparkles'){dummy.scale.y*=2.2;dummy.scale.x*=.51;}
          break;
        }
        default:
          x+=.58*sin(t+7*b);
          dummy.rotation.set(t*3+i,t*2+i,sin(2*t+a*30));
          dummy.scale.set(.046,.091,.013);
          if(style==='confetti'){
            y=7.2-9*fract(b+local*.34);
            dummy.scale.set(.036,.083,.011);
          }
      }
      dummy.position.set(x,y,z);
      dummy.updateMatrix();
      cloud.setMatrixAt(i,dummy.matrix);
      cloud.setColorAt(i,colour.set(palette[i%palette.length]));
    }
    cloud.instanceMatrix.needsUpdate=true;
    cloud.instanceColor.needsUpdate=true;
  };
}
export function transitionAt(frame){
  const {previous,shot,next,local}=frame;
  const fade=(style,elapsed)=>['fade','flash'].includes(style)?
    {color:style==='flash'?'#fff7dd':'#111229',opacity:1-smooth(elapsed/Math.min(shot.seconds*.25,style==='flash'?.15:.29))}:null;
  return (local<shot.seconds/2?previous&&fade(shot.transition,local):next&&fade(next.transition,shot.seconds-local))||{opacity:0,color:'#111229'};
}
