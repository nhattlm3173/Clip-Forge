import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalog,compile,frameAt} from '../engine/episode.js';
import {animate,sampleActor} from '../engine/motion.js';
import {character} from '../engine/characters.js';
import {cameraAt} from '../engine/camera.js';
import {scores} from '../engine/nhat/repertoire.js';
import {T} from '../engine/shapes.js';

import {envelope} from '../engine/nhat/voice.js';
const story=(cue,camera='work')=>compile({title:'QA',cast:{n:'nhat'},shots:[{seconds:3,camera,actors:{n:cue}}]});
const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const world=o=>o.getWorldPosition(new T.Vector3());
function pose(ep,t,rig){
  const frame=frameAt(ep,t),cue=frame.shot.cues[0];
  animate(rig,cue,frame);
  rig.root.updateMatrixWorld(true);
  return sampleActor(cue,frame).p;
}
test('Each scored action has a unique performance and finite camera, limbs and props',()=>{
  const rig=character({type:'nhat'}),rigs=new Map([['n',rig]]),seen=new Map();
  for(const [action,s] of Object.entries(scores)){
    assert.ok(catalog.action.includes(action)&&s.label&&s.seconds>0);
    const ep=story({action,...s.move&&{at:[-1.5,0,-.8],to:[1.5,0,0]}},s.camera);
    const samples=[];
    for(const t of [0,.51,1.26,1.8,2.28,2.82,3]){
      const p=pose(ep,t,rig);
      const camera=cameraAt(frameAt(ep,t),rigs);
      assert.ok([...Object.values(p),...Object.values(camera)].every(Number.isFinite),action+' at '+t);
      assert.ok(camera.zoom>0);
      for(const part of [rig.body,rig.head,...rig.hands,...rig.feet,rig.items.cup,rig.items.bread,rig.phone]){
        assert.ok(part.matrixWorld.elements.every(Number.isFinite),action);
      }
      assert.equal(rig.station.desk.visible,s.setup==='desk');
      assert.equal(rig.station.chair.visible,!!s.setup);
      assert.equal(rig.phone.visible,s.item==='phone');
      assert.equal(rig.items.cup.visible,s.item==='cup');
      assert.equal(rig.items.bread.visible,s.item==='bread');
      samples.push(Object.values(p).map(x=>x.toFixed(3)).join(' '));
    }
    const key=samples.join('|');
    assert.ok(!seen.has(key),action+' duplicates '+seen.get(key));
    seen.set(key,action);
  }
});
test('Desk IK keeps one hand typing while the other adjusts glasses and the reaction waits',()=>{
  const rig=character({type:'nhat'});
  const ep=story({action:'typing_code',gesture:'adjust_glasses',mood:'exhausted',reaction:'boss_appears',reactAt:.61});
  const untouched=story({action:'typing_code',gesture:'adjust_glasses',mood:'exhausted'});
  const p=pose(ep,1.41,rig);
  assert.deepEqual(p,sampleActor(untouched.shots[0].cues[0],frameAt(untouched,1.41)).p);
  close(world(rig.hands[0]).y,p.Ly);
  assert.ok(world(rig.hands[1]).distanceTo(world(rig.head))<.48);
  const frame=pose(ep,2.16,rig);
  assert.ok(frame.gazeX<-.3&&frame.sit===1);
  const back=pose(ep,2.99,rig);
  close(world(rig.hands[1]).y,back.Ry);
});
test('Sitting lowers the pelvis onto the chair with both shoes planted. Standing reverses it',()=>{
  const rig=character({type:'nhat'}),ep=story(['sit_down','seated_idle','stand_up'],'seated');
  for(const t of [0,.34,.64,.96,1.4,2,2.25,2.5,2.91,3]){
    pose(ep,t,rig);
    for(const foot of rig.feet)close(world(foot).y,.15);
    if(t===0||t===3)assert.ok(world(rig.hip).y>1.52);
    if(t===1.4)close(world(rig.hip).y,.925);
  }
});
test('Mirrored items follow the active hand. Coffee reaches the mouth',()=>{
  const rig=character({type:'nhat'});
  for(const mirror of [true,false]){
    const ep=story({action:'sip_coffee',mirror});
    pose(ep,1.5,rig);
    const rim=rig.items.cup.localToWorld(new T.Vector3(0,.119,-.116));
    const mouth=rig.head.localToWorld(new T.Vector3(0,-.14,.215));
    assert.ok(rim.distanceTo(mouth)<.01);
    assert.ok(world(rig.items.cup).distanceTo(world(rig.hands[mirror?0:1]))<.23);
  }
});
test('Reaction, mouth samples, setup and incompatible combinations are validated',()=>{
  const ep=story({action:'video_call',voice:[0,1,.1]});
  close(sampleActor(ep.shots[0].cues[0],frameAt(ep,.75)).p.mouth,.5);
  for(const cue of [{action:'typing_code',setup:'free'},{action:'typing_code',to:[1,0,0]},
    {action:['typing_code','sit_down']},{action:'walk',setup:'desk'},{reaction:'walk'},{reactAt:.1},{voice:[0,2]}]){
    assert.throws(()=>story(cue),/actors.n/);
  }
  assert.throws(()=>compile({title:'test',cast:{n:'fox'},shots:[{seconds:2,actors:{n:'debug'}}]}),/nhat/);
});
test('Automatic mouth samples respect silence, audio offsets and bounds',()=>{
  const data=new Float32Array(24000);
  data.fill(.16,13500,16500);
  assert.ok(envelope(data,24000,0,.4).every(x=>x===0));
  const levels=envelope(data,24000,.5,.25);
  assert.ok(Math.max(...levels)>.9&&levels.every(v=>v>=0&&v<=1));
  assert.throws(()=>story({action:'talk',voice:'auto'}),/audio/);
});
test('Walking segments stop with both shoes planted during a reaction',()=>{
  const ep=story({action:['walk_tired','blank_stare','walk_late'],at:[-1.5,0,0],to:[1.5,0,0]}),rig=character({type:'nhat'});
  for(const t of [1,1.15,1.7,1.99,2]){
    pose(ep,t,rig);
    close(world(rig.root).x,0);
    for(const foot of rig.feet)close(world(foot).y,.15);
  }
  pose(ep,3,rig);close(world(rig.root).x,1.5);
});
test('Changing the take varies hand rhythm and stays repeatable on a seek',()=>{
  const sample=take=>{
    const ep=story({action:'typing_code',take});
    return sampleActor(ep.shots[0].cues[0],frameAt(ep,.9)).p;
  };
  assert.notEqual(sample(0).Rpress,sample(3).Rpress);
  assert.deepEqual(sample(3),sample(3));
});
test('Desk transitions are deterministic after reversing the timeline',()=>{
  const rig=character({type:'nhat'}),ep=story(['typing_code','close_laptop','open_laptop']);
  const matrices=t=>{
    pose(ep,t,rig);
    return [rig.head,...rig.hands,...rig.elbows,rig.station.lid,rig.station.mouse].flatMap(o=>o.matrixWorld.toArray());
  };
  const before=matrices(1.62);
  matrices(2.3);matrices(0);
  assert.deepEqual(before,matrices(1.62));
});
