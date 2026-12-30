import {T} from './shapes.js';
import {character} from './characters.js';
import {prop} from './props.js';
import {world} from './world.js';
import {animate,matchWeight,previousFrame} from './motion.js';
import {frameAt} from './episode.js';
import {aim,cameraAt} from './camera.js';
import {particles,transitionAt} from './effects.js';
import {softFocus} from './nhat/focus.js';

export function stageCues(rigs,frame){
  const {shot}=frame;
  let runner;
  for(const {root} of rigs.values())root.visible=false;
  for(const cue of shot.cues){
    const rig=rigs.get(cue.id);
    rig.root.visible=true;
    const action=animate(rig,cue,frame);
    if(action==='run_scared'||(shot.effect==='dust'&&!runner&&cue.actor)){
      runner={position:rig.root.position,direction:Math.sign(cue.to[0]-cue.at[0])||1};
    }
    if(cue.heldBy){
      const actor=rigs.get(cue.heldBy);
      const [a,b]=actor.hands.map(hand=>hand.getWorldPosition(new T.Vector3()));
      const offset=new T.Vector3(0,.03,.21*cue.scale).applyQuaternion(actor.root.quaternion);
      rig.root.position.lerpVectors(a,b,.5).add(offset);
      rig.root.rotation.y+=actor.root.rotation.y;
    }
  }
  for(const cue of shot.cues){
    if(!cue.lookAt)continue;
    const actor=rigs.get(cue.id),target=rigs.get(cue.lookAt);
    const point=(target.head??target.root).getWorldPosition(new T.Vector3());
    actor.body.worldToLocal(point).sub(actor.head.position);
    actor.head.rotation.y=T.MathUtils.clamp(Math.atan2(point.x,Math.max(.1,point.z)),-.82,.82);
    actor.head.rotation.x+=T.MathUtils.clamp(-Math.atan2(point.y,Math.hypot(point.x,point.z)),-.46,.48);
  }
  return runner;
}

export function director(episode,stage,exporting,createCharacter=character){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:exporting});
  renderer.setPixelRatio(exporting?2:Math.min(1.5,window.devicePixelRatio));
  renderer.setSize(540,960,false);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.04;
  stage.prepend(renderer.domElement);
  const camera=new T.OrthographicCamera(-2.7,2.7,4.8,-4.8,.1,80);
  const worlds=new Map(), rigs=new Map(), cast=new T.Group();
  const shadowPlane=new T.PlaneGeometry(1.9,1.4);
  const shadows=new Map();
  for(const [id,spec] of episode.library){
    const rig=spec.kind==='character'?createCharacter(spec):prop(spec);
    rigs.set(id,rig);
    cast.add(rig.root);
    if(spec.kind==='character'){
      const material=new T.ShaderMaterial({
        transparent:true,depthWrite:false,uniforms:{strength:{value:.4}},
        vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 v;uniform float strength;void main(){gl_FragColor=vec4(.08,.06,.15,strength*exp(-19.*dot(v,v)));}'
      });
      const shadow=new T.Mesh(shadowPlane,material);
      shadow.rotation.x=-Math.PI/2;
      shadows.set(id,shadow);
      cast.add(shadow);
    }
  }
  const fx=particles();
  let blur;
  const overlay=document.createElement('div');
  overlay.style.cssText='position:absolute;inset:0;z-index:5;pointer-events:none';
  stage.append(overlay);
  function draw(time){
    const frame=frameAt(episode,time);
    const {shot}=frame;
    if(!worlds.has(shot.scene)) worlds.set(shot.scene,world(shot.scene));
    const scene=worlds.get(shot.scene);
    if(cast.parent!==scene) scene.add(cast);
    let prior;
    const weight=matchWeight(frame);
    const propsBefore=new Map();
    if(weight<1){
      const before=previousFrame(frame);
      stageCues(rigs,before);
      prior=cameraAt(before,rigs);
      for(const cue of before.shot.cues){
        if(cue.actor)continue;
        const {position,quaternion,scale}=rigs.get(cue.id).root;
        propsBefore.set(cue.id,{position:position.clone(),rotation:quaternion.clone(),scale:scale.clone()});
      }
    }
    const runner=stageCues(rigs,frame);
    for(const [id,before] of propsBefore){
      const {root}=rigs.get(id);
      if(!root.visible)continue;
      root.position.lerp(before.position,1-weight);
      root.quaternion.slerp(before.rotation,1-weight);
      root.scale.lerp(before.scale,1-weight);
    }
    for(const [id,shadow] of shadows){
      const {visible,position,scale}=rigs.get(id).root;
      shadow.visible=visible;
      shadow.position.set(position.x,.018,position.z);
      shadow.scale.setScalar(scale.x);
      shadow.material.uniforms.strength.value=.42/(1+Math.max(0,position.y)*3);
    }
    const view=aim(camera,frame,rigs,prior);
    if(scene.userData.set){
      blur??=softFocus(renderer);
      blur(scene,camera);
    }
    fx(scene,frame,view,runner);
    const {color,opacity}=transitionAt(frame);
    overlay.style.background=color;
    overlay.style.opacity=opacity;
    renderer.render(scene,camera);
    return frame;
  }
  return draw;
}
