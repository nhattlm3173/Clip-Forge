import {compile} from './engine/episode.js';
import {prepareVoice} from './engine/nhat/voice.js';
import {director} from './engine/director.js';

const params=new URLSearchParams(location.search);
const exporting=params.get('render')==='1';
const file=params.get('episode')||'episodes/sao-nho.json';
const $=id=>document.getElementById(id);
const stage=$('stage'),seek=$('seek'),play=$('play');
if(exporting)document.body.classList.add('exporting');

async function load(){
  const res=await fetch(file,{cache:'no-store'});
  if(!res.ok)throw new Error('Không mở được '+file);
  const data=await res.json();
  if(data.tracks && !data.cast){
    await import('./legacy.js');
    return;
  }
  const episode=compile(data);
  await prepareVoice(episode);
  const createCharacter=params.get('rig')==='nhat-v2'
    ?await (await import('./engine/nhat/rig-v2.js')).loadNhatV2()
    :undefined;
  const draw=director(episode,stage,exporting,createCharacter);
  stage.classList.add('story');
  const notice=document.createElement('div');
  notice.id='notice';
  stage.append(notice);
  const dev=Array.from(episode.library.values()).some(spec=>spec.type==='nhat');
  if(dev)stage.classList.add('dev');
  document.title=$('title').textContent=episode.title;
  seek.max=episode.duration;
  let current=0,playing=!exporting,previous=performance.now();
  function renderAt(t){
    const frame=draw(t);
    current=frame.t;
    $('caption').textContent=frame.shot.caption;
    notice.hidden=!frame.shot.notice;
    if(frame.shot.notice){
      const [label,...rows]=frame.shot.notice.split('\n');
      if(notice.dataset.text!==frame.shot.notice){
        const title=document.createElement('strong');
        title.textContent=label;
        notice.replaceChildren(title,document.createTextNode(rows.join('\n')));
        notice.dataset.text=frame.shot.notice;
      }
      const k=Math.min(1,frame.local/.21);
      notice.style.transform='translateY('+(-140*(1-k)**3)+'%)';
    }
    $('title').hidden=current>=Math.min(2.5,episode.shots[0].to);
    seek.value=current;
    $('time').textContent=Math.floor(current/60)+':'+String(Math.floor(current%60)).padStart(2,'0');
    $('scene').textContent='Cảnh '+(episode.shots.indexOf(frame.shot)+1)+' / '+episode.shots.length;
  }
  function toggle(value){
    playing=value;
    play.textContent=playing?'Tạm dừng':'Phát';
    previous=performance.now();
  }
  play.onclick=()=>toggle(!playing);
  seek.oninput=()=>{toggle(false);renderAt(Number(seek.value));};
  function tick(now){
    if(playing)renderAt((current+Math.max(0,now-previous)/1000)%episode.duration);
    previous=now;
    requestAnimationFrame(tick);
  }
  window.renderAt=renderAt;
  window.episodeInfo={duration:episode.duration,fps:episode.fps,title:episode.title};
  renderAt(0);
  window.storyReady=true;
  if(!exporting)requestAnimationFrame(tick);
}
if(!exporting){
  const select=$('episodes');
  select.add(new Option(file.split('/').pop(),file));
  select.onchange=()=>location.search='?episode='+encodeURIComponent(select.value);
  fetch('/episodes.json').then(r=>r.ok?r.json():[]).then(list=>{
    for(const path of list)if(path!==file)select.add(new Option(path.split('/').pop(),path));
  }).catch(()=>{});
}
load().catch(error=>{
  window.storyError=error.message;
  stage.replaceChildren();
  const msg=document.createElement('p');
  msg.textContent='Lỗi khi dựng '+file+' — '+error.message;
  stage.append(msg);
  console.error(error);
});
