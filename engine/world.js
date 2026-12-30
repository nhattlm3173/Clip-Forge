import {T,put,ball,box,cone,group,badge} from './shapes.js';
import {prop} from './props.js';
import {apartment} from './nhat/room.js';

const themes={
  meadow:['#42a4ec','#fff2bf','#91cd79','#569677','#fff6dc'],
  night:['#101347','#c282bc','#36557a','#303866','#c0dfff'],
  studio:['#e87661','#ffe4ae','#f5b894','#bc7066','#ffefd5'],
  lab:['#173458','#568fba','#478199','#294b68','#b7f7ff'],
};
export function world(name){
  if(name==='apartment')return apartment();
  const [top,bottom,floor,hills,glow]=themes[name], night=name==='night';
  const scene=new T.Scene();
  scene.background=new T.Color(top);
  put(scene,new T.Mesh(new T.PlaneGeometry(80,24),new T.ShaderMaterial({
    uniforms:{high:{value:new T.Color(top)},low:{value:new T.Color(bottom)}},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform vec3 low,high;
      void main(){
        gl_FragColor=vec4(mix(low,high,smoothstep(.29,.52,v.y)),1.);
        #include <colorspace_fragment>
      }`
  })),0,4,-14);
  const ground=box(scene,floor,0,-.08,21,110,.16,60);
  ground.castShadow=false;
  const outdoor=night||name==='meadow';
  if(outdoor){
    for(let i=-4;i<=4;i++){
      ball(scene,hills,i*3,.15,-8,3,1.58-.47*Math.cos(i*3.6),1);
      ball(scene,night?'#405784':'#70b28d',i*2.75,-.26,-6,2.45,1.31+.44*Math.sin(i*2),1);
      if(i!==0){
        const tree=prop({type:'tree',color:night?'#244661':'#327e65'}).root;
        put(scene,tree,i*2.32,0,-3.4);
        tree.scale.setScalar(.87+.29*Math.sin(i*4));
      }
    }
    if(night){
      const starlight=new T.MeshBasicMaterial({color:'#ffeac2'});
      for(let i=0;i<132;i++){
        const x=Math.sin(i*712)*7, y=2.22+(i*.634)%6;
        const star=badge(scene,'#ffdf84',x,y,-9,.021+.031*(i%4)/3,4);
        star.material=starlight;
      }
    } else {
      for(const [x,y] of [[-2.03,4.65],[1.7,3.96],[.33,5.9]]) put(scene,prop({type:'cloud'}).root,x,y,-7);
    }
    for(let i=0;i<36;i++){
      const x=Math.sin(i*371)*5,z=-1.5+Math.cos(i*7.8)*3.7;
      if(Math.abs(x)<1.84&&z>-.6)continue;
      const plant=group(scene,x,0,z);
      for(let j=-1;j<2;j++)ball(plant,night?'#619caa':'#489a68',j*.075,.086,0,.048,.151,.05).rotation.z=-j*.58;
      if(i%2)ball(plant,i%3?'#ffcc60':'#fff8db',0,.248,0,.071);
    }
  }else{
    cone(scene,hills,0,.005,0,3.16,3.16,.013).scale.z=.54;
    for(let i=-4;i<=4;i++){
      if(name==='lab'){
        box(scene,hills,i*2,2.6,-4,1.92,5.16,.24);
        for(let k=0;k<3;k++)box(scene,glow,i*2-.61+k*.21,4.76,-3.86,.123,.065,.04);
        box(scene,floor,i*2,1,-3.86,1.75,.075,.025);
      }else{
        cone(scene,i%2?floor:bottom,i*2.3,0,-4,.94,.94,4.5+2*Math.sin(i*3.7));
      }
    }
  }
  scene.add(new T.HemisphereLight(night?'#eadeff':'#fff5ef','#dec5e5',night?1.5:1.76));
  const key=put(scene,new T.DirectionalLight('#fff1da',night?1.83:2.1),-4,7,4);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-4,top:6,near:.1,far:25});
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.023;
  key.shadow.bias=-.0003;
  put(scene,new T.DirectionalLight(glow,2.3),3,5,-5);
  return scene;
}
