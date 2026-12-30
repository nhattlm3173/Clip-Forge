import test from 'node:test';
import assert from 'node:assert/strict';
import {compile,frameAt,catalog} from '../engine/episode.js';
import {character} from '../engine/characters.js';
import {prop} from '../engine/props.js';
import {animate} from '../engine/motion.js';
import {readEpisode} from '../engine/files.mjs';

import {scores} from '../engine/nhat/repertoire.js';
const input={title:'Sample',cast:{a:'fox'},shots:[{seconds:1.1,actors:{a:'wave'}},{seconds:1.2,actors:{a:'jump'}}]};
test('Shot boundaries, including the last frame',()=>{
  const ep=compile(input);
  assert.equal(ep.duration,2.3);
  assert.equal(frameAt(ep,1.0999).shot.cues[0].action,'wave');
  assert.equal(frameAt(ep,1.1).shot.cues[0].action,'jump');
  assert.equal(frameAt(ep,4).u,1);
});
test('Reject bad references, typos and coordinates before rendering',()=>{
  for(const [patch,field] of [
    [{actors:{b:'talk'}},'actors.b'],
    [{actors:{a:'wav'}},'actors.a.action'],[{focus:'b'},'focus'],[{actors:{a:{at:[2,3]}}},'actors.a.at'],
    [{seconds:0},'seconds'],[{camra:'push'},'camra'],[{props:{a:'spin'}},'props.a']
  ])assert.throws(()=>compile({...input,shots:[{...input.shots[0],...patch}]}),e=>e.message.includes(field));
});
function snapshot(root){
  const data=[];
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    data.push(o.visible,...o.matrixWorld.elements);
    assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  });
  return data;
}
test('Every rig can seek across its supported catalogue without stale poses',()=>{
  for(const type of catalog.character){
    const rig=character({type});
    const ep=compile({...input,cast:{a:type},shots:catalog.action.filter(id=>type==='nhat'||!scores[id]).map((action,i)=>({
      seconds:1,actors:{a:{action,mood:catalog.mood[i%catalog.mood.length],to:scores[action]?.setup?[0,0,0]:[2,0,0]}}
    }))});
    const pose=t=>{
      const f=frameAt(ep,t);
      animate(rig,f.shot.cues[0],f);
      return snapshot(rig.root);
    };
    const start=pose(.13);
    for(let i=1;i<ep.shots.length;i++)pose(i+.3);
    assert.deepEqual(pose(.13),start);
  }
});
test('All props and motions render finite transforms and reach their target',()=>{
  for(const type of catalog.prop){
    const rig=prop({type});
    assert.ok(rig.root.children.length>0);
    for(const motion of catalog.motion){
      const ep=compile({title:'Props',props:{p:type},shots:[{seconds:2,props:{p:{motion,to:[3,1,0]}}}]});
      animate(rig,ep.shots[0].cues[0],frameAt(ep,2));
      assert.equal(rig.root.position.x,3);
      snapshot(rig.root);
    }
  }
});
test('Stories compile from their on-disk source',async()=>{
  for(const name of ['thu-vien','sao-nho']){
    const ep=await readEpisode('episodes/'+name+'.json');
    assert.ok(ep.duration>0 && ep.library.size>0);
  }
});
