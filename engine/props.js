import {T,put,ball,box,cone,ring,badge,mesh} from './shapes.js';
export function prop({type,color}) {
  const root=new T.Group();
  const red=color||'#ff4e49', gold=color||'#ffbf28', green=color||'#318960';
  switch(type){
    case 'star': {
      const star=badge(root,gold,0,0,0,.55);
      star.material=new T.MeshStandardMaterial({color:gold,emissive:gold,emissiveIntensity:.56});
      put(root,new T.PointLight(gold,1.9,2.8),0,0,.58);
      break;
    }
    case 'moon':ball(root,color||'#ffeaa4',0,0,0,.52);break;
    case 'ball':
      ball(root,red,0,0,0,.5);
      ring(root,'#fff4cd',0,0,0,.49,.022);
      ring(root,'#fff4cd',0,0,0,.49,.022).rotation.x=Math.PI/2;
      badge(root,'#fff4cd',0,.19,.47,.098);
      break;
    case 'apple':
      for(const d of [-1,1])ball(root,red,.123*d,0,0,.315,.393,.375);
      cone(root,'#784435',0,.42,0,.034,.055,.29).rotation.z=-.24;
      ball(root,'#70be48',.17,.494,0,.205,.088,.076).rotation.z=.35;
      break;
    case 'gift':
      box(root,red,0,0,0,.85,.8,.85);
      box(root,red,0,.34,0,.92,.18,.92);
      for(const d of [-1,1])ring(root,'#ffd14c',d*.15,.53,0,.13,.047).scale.y=.74;
      box(root,'#ffd14c',0,0,0,.138,.87,.94);
      box(root,'#ffd14c',0,0,0,.94,.875,.138);
      break;
    case 'cloud':
      for(const d of [-1,0,1])ball(root,color||'#fff8ea',d*.43,d?0:.125,0,d?.38:.51,d?.275:.406,.36);
      break;
    case 'tree':
      cone(root,'#714334',0,.73,0,.116,.187,1.46);
      for(let i=0;i<3;i++) cone(root,green,0,1.15+i*.55,0,.034,1-i*.18,1.45);
      break;
    case 'flower':
      cone(root,'#478844',0,.31,0,.024,.034,.62);
      for(let i=0;i<7;i++) ball(root,color||'#fff4d4',.166*Math.sin(i*6.283/7),.64+.166*Math.cos(i*6.283/7),0,.11);
      ball(root,'#ffab21',0,.64,.08,.14);
      break;
    case 'rocket':
      ball(root,'#faf5df',0,0,0,.31,.75,.31);
      cone(root,red,0,.56,0,.022,.269,.47);
      for(const d of [-1,1])ball(root,red,d*.297,-.408,0,.111,.29,.164).rotation.z=d*.32;
      ball(root,'#245275',0,.056,.268,.162,.162,.061);
      ring(root,'#ffaf36',0,.056,.3,.165,.025);
      cone(root,'#ffb52a',0,-.82,0,.178,.004,.57);
      break;
    case 'gear':{
      const shape=new T.Shape();
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24,r=[.43,.56,.56,.43][i%4];
        shape[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
      }
      shape.closePath();
      const hole=new T.Path();hole.absarc(0,0,.16,0,2*Math.PI,true);
      shape.holes.push(hole);
      mesh(root,new T.ExtrudeGeometry(shape,{depth:.14,bevelThickness:.016,bevelSize:.012,bevelSegments:2}),gold,0,0,-.07);
      break;
    }
    case 'crystal':mesh(root,new T.OctahedronGeometry(.46),color||'#63edf1').scale.y=1.45;break;
  }
  return {root};
}
