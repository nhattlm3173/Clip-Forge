import * as THREE from './node_modules/three/build/three.module.js';

const params = new URLSearchParams(location.search);
const exporting = params.get('render') === '1';
if (exporting) document.body.classList.add('exporting');
const episodePath = params.get('episode') || 'episodes/gear-demo.json';
const episode = await fetch(episodePath).then(async response => {
  if (!response.ok) throw new Error(`Không mở được tập phim: ${episodePath}`);
  return response.json();
});
const W = 540, H = 960;
const stage = document.getElementById('stage');
const caption = document.getElementById('caption');
const seek = document.getElementById('seek');
const timeLabel = document.getElementById('time');
const playButton = document.getElementById('play');
document.title = episode.title;
document.getElementById('title').textContent = episode.title;
seek.max = episode.duration;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#152337');
const camera = new THREE.OrthographicCamera(-2.7, 2.7, 4.8, -4.8, 0.1, 100);
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(W,H,false);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.5;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight('#a7d5ff','#30384d',2.5));
const key = new THREE.DirectionalLight('#fff0d2',4);
key.position.set(-3,7,8); key.castShadow=true; key.shadow.mapSize.set(1024,1024);
key.shadow.camera.left=-7; key.shadow.camera.right=7; key.shadow.camera.top=10; key.shadow.camera.bottom=-10;
scene.add(key);
const rim = new THREE.PointLight('#65dfff',35,10); rim.position.set(3,4,2); scene.add(rim);

const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.65,metalness:.15,...extra});
const navy=material('#283b56'), metal=material('#a9bac8',{roughness:.26,metalness:.8});
const darkMetal=material('#4b5d6a',{roughness:.35,metalness:.7});
const gold=material('#e2ae58',{roughness:.3,metalness:.75});
const cyan=material('#5ed4e4',{emissive:'#176a85',emissiveIntensity:.5});
const white=material('#f6f0da'), black=material('#15232b');
const mesh=(parent,geometry,mat,x=0,y=0,z=0)=>{
  const obj=new THREE.Mesh(geometry,mat); obj.position.set(x,y,z);
  obj.castShadow=true; obj.receiveShadow=true; parent.add(obj); return obj;
};
const box=(parent,mat,x,y,z,sx,sy,sz)=>mesh(parent,new THREE.BoxGeometry(sx,sy,sz),mat,x,y,z);
const ball=(parent,mat,x,y,z,sx,sy,sz)=>{
  const obj=mesh(parent,new THREE.SphereGeometry(1,24,16),mat,x,y,z);
  obj.scale.set(sx,sy,sz); return obj;
};
const cylinder=(parent,mat,x,y,z,r1,r2,h)=>mesh(parent,new THREE.CylinderGeometry(r1,r2,h,32),mat,x,y,z);

// Nhân vật, đạo cụ và bối cảnh đều là hình học 3D.
box(scene,material('#1b2b40'),0,2,-2,16,12,.25);
const floor=box(scene,material('#34485b'),0,-.21,0,16,.3,12); floor.receiveShadow=true;
box(scene,material('#283b4c'),0,.23,-.75,5.3,.44,1.5);
box(scene,darkMetal,0,.45,-.4,3.55,.16,1.1);
for(const x of [-2.55,2.55]) {
  box(scene,navy,x,2,-1.8,.13,4,.15);
  for(let y=.8;y<4;y+=.38) ball(scene,cyan,x,y,-1.69,.025,.025,.025);
}
box(scene,navy,0,3.65,-1.8,4.9,.11,.13);

const robot=new THREE.Group(); robot.position.set(-1.85,.1,.55); scene.add(robot);
const robotBody=new THREE.Group(); robot.add(robotBody);
cylinder(robotBody,cyan,0,.82,0,.42,.47,.85);
ball(robotBody,metal,0,1.62,.04,.59,.56,.45);
ball(robotBody,black,0,1.62,.43,.48,.39,.075);
ball(robotBody,white,-.2,1.69,.5,.075,.105,.04);
ball(robotBody,white,.2,1.69,.5,.075,.105,.04);
ball(robotBody,cyan,0,1.48,.51,.09,.05,.035);
box(robotBody,metal,0,2.22,0,.08,.31,.08);
ball(robotBody,gold,0,2.43,0,.14,.14,.14);
cylinder(robotBody,darkMetal,-.22,.18,0,.16,.16,.35);
cylinder(robotBody,darkMetal,.22,.18,0,.16,.16,.35);
const armL=new THREE.Group(); armL.position.set(-.45,1.12,0); robotBody.add(armL);
const armR=new THREE.Group(); armR.position.set(.45,1.12,0); robotBody.add(armR);
cylinder(armL,metal,0,-.29,0,.12,.12,.58);
cylinder(armR,metal,0,-.29,0,.12,.12,.58);
ball(armL,cyan,0,-.59,0,.15,.16,.15);
ball(armR,cyan,0,-.59,0,.15,.16,.15);

function gearGeometry(teeth=16,root=.61,tip=.77,depth=.18) {
  const shape=new THREE.Shape();
  for(let i=0;i<teeth*4;i++) {
    const a=i*Math.PI*2/(teeth*4), phase=i%4;
    const radius=phase===1||phase===2?tip:root;
    const x=Math.cos(a)*radius, y=Math.sin(a)*radius;
    if(i===0) shape.moveTo(x,y); else shape.lineTo(x,y);
  }
  shape.closePath();
  const hole=new THREE.Path(); hole.absarc(0,0,.17,0,Math.PI*2,true);
  shape.holes.push(hole);
  const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.035,bevelSize:.025,bevelSegments:2,steps:1,curveSegments:16});
  geo.computeVertexNormals(); return geo;
}
const rig=new THREE.Group(); rig.position.set(.42,1.55,.15); scene.add(rig);
box(rig,darkMetal,0,0,-.4,3.25,2.25,.25);
const leftGear=new THREE.Group(); leftGear.position.set(-.67,0,0); rig.add(leftGear);
const rightGear=new THREE.Group(); rightGear.position.set(.67,0,0); rig.add(rightGear);
for(const [group,mat] of [[leftGear,gold],[rightGear,metal]]) {
  mesh(group,gearGeometry(),mat,0,0,0);
  cylinder(group,darkMetal,0,0,.25,.16,.16,.2).rotation.x=Math.PI/2;
  cylinder(group,cyan,0,0,.37,.065,.065,.06).rotation.x=Math.PI/2;
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2;
    const spoke=box(group,darkMetal,Math.cos(a)*.35,Math.sin(a)*.35,.22,.36,.075,.06);
    spoke.rotation.z=a;
  }
}
for(const x of [-1.45,1.45]) for(const y of [-.9,.9]) {
  cylinder(rig,metal,x,y,-.22,.085,.085,.045).rotation.x=Math.PI/2;
}
const contact=ball(rig,material('#ffad5a',{emissive:'#a94d21',emissiveIntensity:.2}),0,0,.42,.08,.08,.08);
const contactLight=new THREE.PointLight('#ffad5a',1.5,1.3); contactLight.position.set(0,0,.7); rig.add(contactLight);

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function sample(track,t) {
  if(!track?.length) return 0;
  if(t<=track[0][0]) return track[0][1];
  for(let i=1;i<track.length;i++) {
    const [end,value]=track[i], [start,previous]=track[i-1];
    if(t<=end) {
      let u=clamp((t-start)/(end-start),0,1);
      u=u*u*(3-2*u);
      return previous+(value-previous)*u;
    }
  }
  return track.at(-1)[1];
}
let current=0,playing=true,last=performance.now();
function renderAt(t) {
  current=clamp(t,0,episode.duration);
  const shot=episode.shots.find(s=>current>=s.from&&current<s.to)||episode.shots.at(-1);
  camera.position.set(shot.camera.x,shot.camera.y+1.1,11);
  camera.lookAt(shot.camera.x,shot.camera.y,0);
  camera.zoom=shot.camera.zoom; camera.updateProjectionMatrix();
  caption.textContent=shot.caption;
  const spin=current*sample(episode.tracks.gearSpeed,current);
  leftGear.rotation.z=spin;
  rightGear.rotation.z=-spin+Math.PI/16;
  robotBody.position.y=Math.sin(current*3)*.035;
  robotBody.rotation.z=.025*Math.sin(current*2);
  armL.rotation.z=.12*Math.sin(current*3);
  armR.rotation.z=sample(episode.tracks.robotArm,current);
  contact.scale.setScalar(.08*(shot.highlight?1.7+.2*Math.sin(current*10):1));
  contactLight.intensity=shot.highlight?1.5:.25;
  rig.rotation.y=sample(episode.tracks.rigTurn,current);
  seek.value=current.toFixed(2);
  timeLabel.textContent=`0:${String(Math.floor(current)).padStart(2,'0')}`;
  renderer.render(scene,camera);
}
window.renderAt=renderAt;
window.episodeInfo={duration:episode.duration,fps:episode.fps,title:episode.title};
window.storyReady=true;
playButton.onclick=()=>{playing=!playing;playButton.textContent=playing?'Tạm dừng':'Phát';last=performance.now();};
seek.oninput=()=>{playing=false;playButton.textContent='Phát';renderAt(Number(seek.value));};
function animate(now) {
  if(playing) renderAt((current+(now-last)/1000) % episode.duration);
  last=now; requestAnimationFrame(animate);
}
renderAt(0);
if (!exporting) requestAnimationFrame(animate);
