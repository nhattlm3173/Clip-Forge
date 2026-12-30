import {T,put,box,ball,cone,group} from '../shapes.js';
import {rounded} from './geometry.js';

export function apartment(){
  const scene=new T.Scene();
  const wall='#475052',wood='#865539',trim='#222130';
  function glow(parent,c,x,y,z,w,h,d){
    const b=box(parent,c,x,y,z,w,h,d);
    b.material=new T.MeshBasicMaterial({color:c,toneMapped:false});
    b.castShadow=false;
    return b;
  }
  box(scene,wall,0,3,-3.45,30,16,.2);
  box(scene,'#725040',0,-.065,7,40,.13,20);
  const rug=box(scene,'#37424c',-1.65,.006,0,6.3,.01,3.25);
  rug.castShadow=false;
  for(const z of [-1.51,1.51])box(scene,'#bf9776',-1.65,.012,z,6.21,.003,.04);
  box(scene,trim,0,.118,-3.25,26,.236,.14);
  // Sunset skyline behind the work desk.
  const pane=glow(scene,'#ffc196',-1.17,3.52,-3.26,3.69,4.46,.08);
  pane.material=new T.ShaderMaterial({
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;void main(){
      gl_FragColor=vec4(mix(vec3(1.,.32,.142),vec3(.053,.103,.31),smoothstep(.02,.74,v.y)),1.);
    }`});
  for(let i=0;i<16;i++){
    const x=-2.89+i*.225,h=.58+.89*(.5+.5*Math.sin(i*51));
    box(scene,i%2?'#785d77':'#665875',x,1.28+h/2,-3.145,.22,h,.11);
    for(let j=0;j<h/.15-1;j++)if((j*7+i)%3)glow(scene,'#ffd599',x+.04*(j%2?1:-1),1.37+.15*j,-3.079,.049,.066,.009);
  }
  for(const x of [-3.02,-1.72,.69])box(scene,trim,x,3.51,-3,.074,4.62,.087);
  for(const y of [1.3,3.81,5.75])box(scene,trim,-1.17,y,-3,3.8,.073,.12);
  for(let i=0;i<13;i++)box(scene,'#614840',-1.15,5.57-i*.128,-2.93,3.73,.061,.136).rotation.x=-.25;
  box(scene,wood,-1.32,1.185,-2.23,3.85,.093,1.22);
  for(const x of [-2.96,.42])box(scene,trim,x,.57,-2.2,.097,1.15,1.02);
  const pc=group(scene,-1.3,1.91,-2.57);pc.rotation.y=.19;
  box(pc,trim,0,-.42,0,.087,.58,.095);
  rounded(pc,'#151623',0,0,0,1.44,.87,.062,.036);
  glow(pc,'#152238',0,0,.033,1.36,.78,.01);
  for(let j=0;j<13;j++){
    const len=.25+.15*Math.sin(j*4);
    glow(pc,['#97bee1','#e9ae84','#74aba4'][j%3],-.51+len/2+.048*(j%3),.312-j*.051,.045,len,.012,.005);
  }
  box(scene,'#252839',-1.3,1.264,-1.89,1.04,.058,.31);
  cone(scene,'#c97041',-2.38,1.399,-2,.128,.11,.33);
  // The side view past the keyboard looks into a second bay of the same room.
  const bay=group(scene,-5.16,0,-3.14);
  const window=put(bay,new T.Mesh(pane.geometry,pane.material),0,3.36,-.09);
  window.scale.x=1.21;
  for(let j=0;j<16;j++){
    const x=-2.05+j*.273,h=.62+.88*Math.cos(j*7.31)**2;
    box(bay,j%2?'#74596f':'#534964',x,1.12+h/2,.019,.268,h,.1);
    for(let k=1;k<h/.19;k++)if((j+k)%3)glow(bay,'#ffcc8e',x+.04,1.12+k*.19,.08,.063,.064,.008);
  }
  for(const x of [-2.21,-.56,1.12,2.21])box(bay,trim,x,3.39,.12,.073,4.46,.084);
  for(const y of [1.15,3.48,5.55])box(bay,trim,0,y,.14,4.49,.08,.095);
  for(let j=0;j<8;j++)box(bay,wood,0,5.52-j*.133,.21,4.48,.061,.118).rotation.x=-.26;
  box(bay,wood,0,1.093,.19,4.67,.134,.36);
  const shelf=group(scene,1.71,0,-2.75);
  for(const x of [-.79,.79])box(shelf,trim,x,2.36,0,.059,4.72,.56);
  for(const y of [.2,1.33,2.49,3.67,4.74])box(shelf,wood,0,y,0,1.68,.072,.61);
  for(let i=0;i<6;i++){
    const h=.47+.14*Math.sin(i*2.7);
    const book=box(shelf,['#293f56','#aa5134','#bea889','#547675'][i%4],-.61+i*.143,2.54+h/2,0,.13,h,.43);
    if(i===5)book.rotation.z=-.24;
  }
  cone(shelf,'#833e29',-.38,3.856,0,.21,.16,.31);
  for(let i=-3;i<=3;i++){
    ball(shelf,'#365846',-.38+i*.079,4.18+.1*Math.cos(i),0,.076,.29,.06).rotation.z=-i*.436;
  }
  glow(shelf,'#ffb56c',-.39,1.67,.1,.41,.52,.36);
  box(shelf,trim,-.39,1.392,.1,.47,.068,.4);
  box(shelf,trim,-.39,1.942,.1,.45,.039,.4);
  put(scene,new T.PointLight('#ffa74e',2.2,2.6),1.3,1.7,-2.31);
  // Soft cool fill, warm edge and a broad key with contact shadows.
  scene.add(new T.HemisphereLight('#dce6ff','#e2b4a5',1.16));
  const key=put(scene,new T.DirectionalLight('#ffddbf',2.17),-4,6,4);
  key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-3.6,right:3.6,top:5,bottom:-2,near:.5,far:20});
  key.shadow.normalBias=.004;key.shadow.bias=-.00026;key.shadow.radius=3;
  put(scene,new T.DirectionalLight('#ffab69',3.85),-3,3,-5);
  put(scene,new T.DirectionalLight('#a1cfff',1.21),3,2,1);
  const set=new T.Scene();
  set.background=new T.Color(wall);
  for(const child of [...scene.children]){
    if(child.isLight){
      const light=child.clone();
      light.castShadow=false;
      set.add(light);
    }else if(child.position.z<-.5&&(child.position.y>.01||child.isGroup))set.add(child);
  }
  scene.userData.set=set;
  return scene;
}
