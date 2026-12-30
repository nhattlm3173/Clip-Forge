import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compile,frameAt,catalog} from '../engine/episode.js';
import {stageCues} from '../engine/director.js';
import {character} from '../engine/characters.js';
import {prop} from '../engine/props.js';
import {sampleActor} from '../engine/motion.js';
import {T} from '../engine/shapes.js';
import {cameraAt} from '../engine/camera.js';
import {transitionAt} from '../engine/effects.js';
const story=shots=>compile({title:'Test',cast:{a:'fox',b:'cat'},props:{box:'gift'},shots});
const rigs=new Map([['a',character({type:'fox'})],['b',character({type:'cat'})],['box',prop({type:'gift'})]]);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b);
const render=(episode,t)=>{
  const f=frameAt(episode,t);
  stageCues(rigs,f);
  return f;
};
const matrices=()=>{
  const out=[];
  for(const {root} of rigs.values()){
    if(!root.visible)continue;
    root.updateMatrixWorld(true);
    root.traverse(mesh=>out.push(...mesh.matrixWorld.elements));
  }
  return out;
};

test('A weighted sequence only travels on the running beat, with a synchronized prop',()=>{
  const ep=story([{seconds:4,actors:{a:{action:['look_around',{action:'run_scared',weight:2},'hide'],at:[-2,0,0],to:[2,0,0]}},
    props:{box:{motion:'bounce',sync:'a',at:[-3,0,0],to:[1,0,0]}}}]);
  for(const t of [0,.8,1,1.8,2.45,3,3.7,4]){
    render(ep,t);
    const a=rigs.get('a').root.position;
    near(a.x-rigs.get('box').root.position.x,1);
    if(t<=1)near(a.x,-2);
    if(t>=3)near(a.x,2);
  }
});
test('Held prop follows moving hands, independent of order and scrubbing',()=>{
  const ep=story([{seconds:3,actors:{a:{action:'walk',gesture:'carry',to:[2,0,0]}},props:{box:{heldBy:'a',scale:.6}}},
    {seconds:3,actors:{a:{action:'dodge',lookAt:'b'},b:'spin'}}]);
  render(ep,1.6);
  const [h1,h2]=rigs.get('a').hands.map(h=>h.getWorldPosition(new T.Vector3()));
  assert.ok(h1.lerp(h2,.5).distanceTo(rigs.get('box').root.position)<.16);
  const before=matrices();
  render(ep,3.9);render(ep,.5);render(ep,1.6);
  assert.deepEqual(matrices(),before);
});
test('Match joins poses and positions, fade masks the scene boundary',()=>{
  const ep=story([{seconds:2,actors:{a:{action:'walk',to:[1.4,0,0],gesture:'wave'}}},
    {seconds:2,transition:'match',actors:{a:'bow'}},{seconds:2,transition:'fade',scene:'night',actors:{a:'laugh'}}]);
  render(ep,2-1e-9);
  const before=matrices();
  render(ep,2);
  matrices().forEach((n,i)=>near(n,before[i]));
  near(transitionAt(frameAt(ep,4)).opacity,1);
  near(transitionAt(frameAt(ep,3.999999)).opacity,1);
  near(transitionAt(frameAt(ep,4.3)).opacity,0);
});
test('Foot support and camera are stable for all rigs and camera presets',()=>{
  for(const type of catalog.character){
    const rig=character({type});
    const set=new Map([['a',rig]]);
    const ep=compile({title:'Test',cast:{a:type},shots:catalog.camera.map(camera=>({seconds:2,camera,actors:{a:{action:'walk',to:[1.4,0,0]}}}))});
    for(let i=0;i<ep.shots.length;i++){
      const frame=frameAt(ep,i*2+.73);
      stageCues(set,frame);
      const soles=rig.human
        ?rig.feet.flatMap(f=>[-.12,.31].map(z=>f.localToWorld(new T.Vector3(0,-.15,z)).y))
        :rig.feet.map(f=>f.getWorldPosition(new T.Vector3()).y-.15);
      near(Math.min(...soles),0);
      const view=cameraAt(frame,set);
      assert.ok(Object.values(view).every(Number.isFinite)&&view.zoom>0);
    }
  }
});
test('Two-minute timeline is deterministic under random seeking',()=>{
  const ep=story(Array.from({length:40},(_,i)=>({seconds:3,transition:'match',
    actors:{a:{action:['nod',catalog.action[i]],gesture:'wave',to:[i%2,0,0]}}})));
  assert.equal(ep.duration,120);
  const poseAt=t=>{const f=frameAt(ep,t);return sampleActor(f.shot.cues[0],f);};
  const wanted=poseAt(117.08);
  for(let i=0;i<2880;i++)assert.ok(Object.values(poseAt(i/24).p).every(Number.isFinite));
  assert.deepEqual(poseAt(117.08),wanted);
});
test('Invalid combinations are rejected before render',()=>{
  for(const raw of [[],['wave','bad'],{action:[{action:'nod',weight:0}]},{intensity:2},{lookAt:'a'},{gesture:'run'}])
    assert.throws(()=>story([{seconds:2,actors:{a:raw}}]),/actors.a/);
  for(const raw of [{heldBy:'x'},{sync:'b'},{heldBy:'a',at:[0,0,0]}])
    assert.throws(()=>story([{seconds:2,actors:{a:'idle'},props:{box:raw}}]),/props.box/);
});
