import test from 'node:test';
import assert from 'node:assert/strict';
import {readEpisode} from '../engine/files.mjs';
import {character} from '../engine/characters.js';
import {frameAt} from '../engine/episode.js';
import {animate} from '../engine/motion.js';
import {T} from '../engine/shapes.js';

// A rolling shoe can move at the ankle while its heel or toe is still planted.
function soles(actor){
  return actor.feet.flatMap(foot=>[-.12,.31].map(z=>foot.localToWorld(new T.Vector3(0,-.15,z))));
}
test('Nhật transfers weight between heel and toe without sliding the support foot',async()=>{
  const ep=await readEpisode('episodes/1759.json');
  const actor=character({type:'nhat'});
  let prev,heelStrike=false,toeOff=false;
  for(let n=0;n<78;n++){
    const frame=frameAt(ep,n/30);
    animate(actor,frame.shot.cues[0],frame);
    const feet=soles(actor);
    assert.ok(Math.abs(Math.min(...feet.map(pt=>pt.y)))<1e-6);
    for(let i=0;i<4;i+=2){
      const [heel,toe]=feet.slice(i,i+2);
      heelStrike ||= heel.y<1e-6&&toe.y>.05;
      toeOff ||= toe.y<1e-6&&heel.y>.05;
    }
    if(prev){
      assert.ok(feet.some((pt,i)=>pt.y<1e-6&&pt.distanceTo(prev[i])<1e-6),'lost contact at frame '+n);
    }
    prev=feet;
  }
  assert.ok(heelStrike&&toeOff);
});
test('The 30 fps walk eases to a stop without knee snaps or hip drops',async()=>{
  const ep=await readEpisode('episodes/1759.json'),actor=character({type:'nhat'});
  const shot=ep.shots[0],cue=shot.cues[0],heights=[];
  let prev;
  for(let n=0;n<=78;n++){
    animate(actor,cue,{shot,t:n/30,local:n/30});
    const hip=actor.hip.getWorldPosition(new T.Vector3());
    const bends=actor.knees.map(k=>k.quaternion.angleTo(new T.Quaternion()));
    heights.push(hip.y);
    if(prev){
      assert.ok(Math.abs(hip.y-prev.hip.y)<.013,'hip jerk at '+n);
      bends.forEach((v,i)=>assert.ok(Math.abs(v-prev.bends[i])<9*Math.PI/180,'knee snap at '+n));
      if(n===78)assert.ok(hip.distanceTo(prev.hip)<.005);
    }
    prev={hip,bends};
  }
  assert.ok(Math.max(...heights)-Math.min(...heights)<.065);
  assert.ok(soles(actor).every(p=>Math.abs(p.y)<1e-6));
  assert.deepEqual(actor.root.position.toArray(),cue.to);
});
test('Returning to the phone shot resets deformed meshes and hand placement',async()=>{
  const ep=await readEpisode('episodes/1759.json');
  const actor=character({type:'nhat'});
  const sample=time=>{
    const frame=frameAt(ep,time);
    animate(actor,frame.shot.cues[0],frame);
    const hand=actor.hands[1].getWorldPosition(new T.Vector3());
    const phone=actor.phone.getWorldPosition(new T.Vector3());
    assert.equal(actor.phone.visible,time>=2.6);
    if(time>=2.6)assert.ok(hand.distanceTo(phone)<.18);
    actor.root.updateMatrixWorld(true);
    const vertices=[];
    actor.root.traverse(o=>{
      if(o.geometry)vertices.push(o.geometry.attributes.position.getY(1));
    });
    return [hand,phone,vertices];
  };
  const first=sample(7.52);
  sample(11.7);sample(.98);sample(15.29);
  assert.deepEqual(first,sample(7.52));
});
