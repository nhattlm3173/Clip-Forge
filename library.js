import {catalog,compile} from './engine/episode.js';
import {director} from './engine/director.js';
import {travel} from './engine/actions.js';
import {scores} from './engine/nhat/repertoire.js';
const groups={
  'Nhật · Dev':{check_phone:'Xem điện thoại',payday:'Lương về',double_take:'Đọc lại',side_eye:'Liếc ngang',deadpan:'Đứng hình',fake_smile:'Cười gượng'},
  'Di chuyển':{walk:'Đi bộ',run:'Chạy',run_scared:'Chạy hoảng',sneak:'Rón rén',march:'Diễu hành',tiptoe:'Nhón chân',limp:'Đi khập khiễng',skip:'Chân sáo',fly:'Bay',slide:'Trượt',jump:'Nhảy',hop:'Nhảy ngắn',leap:'Bật xa'},
  'Giao tiếp':{wave:'Vẫy tay',point:'Chỉ tay',talk:'Nói chuyện',nod:'Gật đầu',shake:'Lắc đầu',salute:'Chào cờ',listen:'Lắng nghe',shrug:'Nhún vai',explain:'Giải thích',whisper:'Thì thầm',shout:'Gọi lớn',clap:'Vỗ tay',plead:'Nài nỉ',bow:'Cúi chào'},
  'Cảm xúc':{think:'Suy nghĩ',surprise:'Ngạc nhiên',laugh:'Cười lớn',cry:'Khóc',shiver:'Run rẩy',angry_stomp:'Giậm chân',dizzy:'Chóng mặt',proud:'Tự hào',sigh:'Thở dài',panic:'Hoảng hốt',cheer:'Cổ vũ',celebrate:'Mừng rỡ'},
  'Tương tác':{reach:'Vươn tay',carry:'Ôm đồ',present:'Trao quà',shield:'Che mặt',push:'Đẩy',pull:'Kéo',lift:'Nâng lên',toss:'Tung lên',catch:'Đón lấy',kick:'Đá chân',punch:'Đấm',dodge:'Né tránh',hide:'Trốn'},
  'Sinh hoạt':{idle:'Đứng nghỉ',look_around:'Nhìn quanh',look_up:'Nhìn lên',stretch:'Vươn vai',dance:'Nhảy múa',sleep:'Ngủ',yawn:'Ngáp',wake:'Thức dậy',crouch:'Ngồi thấp',spin:'Xoay vòng',faint:'Ngất xỉu'}
};
for(const [id,{category,label}] of Object.entries(scores)){
  (groups[category]??={})[id]=label;
}
const labels=Object.assign({},...Object.values(groups));
const $=id=>document.getElementById(id);
const normalize=t=>t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d');
const all='Tất cả nhóm';
for(const group of [all,...Object.keys(groups)])$('category').add(new Option(group,group));
const cast=Object.fromEntries(catalog.character.map(c=>[c,c]));
const props=Object.fromEntries(['gift','apple','ball','star','crystal','rocket','flower'].map(type=>[type,{type,scale:.58}]));
const chain=[];
$('prop').add(new Option('Không',''));
for(const key in props)$('prop').add(new Option(key,key));
const characters={fox:'Cáo',bunny:'Thỏ',bear:'Gấu',panda:'Gấu trúc',cat:'Mèo',robot:'Robot',nhat:'Nhật · Dev'};
for(const field of ['character','effect','mood','gesture','reaction','scene','camera']){
  if(['gesture','reaction'].includes(field))$(field).add(new Option('Không',''));
  for(const v of catalog[field])$(field).add(new Option(field==='character'?characters[v]:['gesture','reaction'].includes(field)?labels[v]:v,v));
}
let action='run_scared',playing=true,current=0,last=performance.now(),draw,episode;
function render(){
  draw(current);
  $('seek').value=current;
  $('time').textContent=current.toFixed(1)+'s';
}
function update(){
  const gesture=$('gesture').value,reaction=$('reaction').value;
  const sequence=[...chain,action];
  const requiresHuman=sequence.some(k=>scores[k])||!!scores[gesture]||!!reaction;
  if(requiresHuman)$('character').value='nhat';
  $('character').disabled=requiresHuman;
  const seated=sequence.some(k=>scores[k]?.setup);
  $('move').disabled=seated;
  if(seated)$('move').checked=false;
  const occupied=sequence.some(k=>scores[k]?.item||scores[k]?.setup||k in groups['Nhật · Dev']);
  if(occupied)$('prop').value='';
  $('prop').disabled=occupied;
  const id=$('character').value;
  const actor={action:chain.length?[...chain,action]:action};
  for(const k of ['speed','intensity']){
    const n=Number($(k).value);
    $(k==='speed'?'rate':'force').textContent=n.toFixed(2)+'×';
    if(n!==1)actor[k]=n;
  }
  if(gesture)actor.gesture=gesture;
  $('timing').style.display=reaction?'grid':'none';
  if(reaction){
    actor.reaction=reaction;
    actor.reactAt=Number($('reactAt').value);
    $('when').textContent=Math.round(actor.reactAt*100)+'%';
  }
  if($('mirror').checked)actor.mirror=true;
  if($('mood').value!=='normal')actor.mood=$('mood').value;
  if($('move').checked)Object.assign(actor,{at:[-1.65,0,0],to:[1.65,0,0]});
  const seconds=Math.max(1,Math.min(60,Number($('duration').value)||3));
  $('seek').max=seconds;
  current=Math.min(current,seconds);
  const shot={seconds,scene:$('scene').value,camera:$('camera').value,actors:{[id]:actor}};
  const prop=$('prop').value;
  if(prop){
    shot.props={[prop]:{heldBy:id}};
  }
  if($('effect').value!=='none')shot.effect=$('effect').value;
  let next;
  try{
    next=compile({title:'Preview',cast,props,shots:[shot]});
    $('problem').textContent='';$('copy').disabled=false;
  }catch(err){
    $('problem').textContent=err.message+' · Xóa chuỗi hoặc đổi động tác.';
    $('copy').disabled=true;$('append').disabled=true;$('json').value='';
    return;
  }
  if(!episode){
    episode=next;
    draw=director(episode,$('stage'),false);
  }else Object.assign(episode,next);
  $('title').textContent=labels[action]+' · '+action;
  $('hint').textContent='Khai báo trong tập — '+JSON.stringify({cast:{[id]:id},...(prop?{props:{[prop]:props[prop]}}:{})});
  $('steps').replaceChildren(...chain.map((name,i)=>{
    const button=document.createElement('button');
    button.textContent=labels[name]+' ×';
    button.onclick=()=>{chain.splice(i,1);update();};
    return button;
  }));
  $('append').disabled=chain.length>=11;
  $('json').value=JSON.stringify(shot);
  $('copy').textContent='Sao chép';
  render();
}
function list(){
  $('list').replaceChildren();
  const cat=$('category').value,q=normalize($('search').value.trim());
  const ids=catalog.action.filter(id=>(cat===all||id in groups[cat])&&normalize(id+' '+labels[id]).includes(q));
  $('total').textContent=ids.length+' / '+catalog.action.length;
  for(const id of ids){
    const button=document.createElement('button');
    button.textContent=labels[id]||id;
    const code=document.createElement('small');
    code.textContent=id;
    button.append(code);
    button.classList.toggle('active',id===action);
    button.onclick=()=>{
      action=id;
      if(scores[id]||id in groups['Nhật · Dev']){
        $('character').value='nhat';$('scene').value='apartment';
        $('camera').value=scores[id]?.camera??(['deadpan','fake_smile','side_eye'].includes(id)?'portrait':'close');
        if(!chain.length)$('duration').value=scores[id]?.seconds??3;
        $('prop').value='';$('gesture').value='';
      }
      $('move').checked=[...chain,id].some(name=>Object.hasOwn(travel,name));
      current=playing?0:Number($('duration').value)*(1-.6/(chain.length+1));
      list();update();
    };
    $('list').append(button);
  }
}
function reset(){
  for(const k of ['character','scene','effect','mood','gesture','reaction','prop'])$(k).selectedIndex=0;
  $('reactAt').value=.52;
  chain.length=0;
  $('duration').value=3;
  $('mirror').checked=false;
  $('move').checked=Object.hasOwn(travel,action);
  $('camera').value=scores[action]?.camera??'auto';
  if(scores[action]){$('scene').value='apartment';$('duration').value=scores[action].seconds;}
  $('speed').value=$('intensity').value=1;
  update();
}
$('category').onchange=$('search').oninput=list;
$('reset').onclick=reset;
$('append').onclick=()=>{
  chain.push(action);
  $('duration').value=Math.min(60,episode.duration+1.5);
  action='idle';current=0;
  list();update();
};
$('clear').onclick=()=>{chain.length=0;update();};
$('duration').onchange=()=>{$('duration').value=episode.duration;};
for(const el of document.querySelectorAll('aside select,aside input'))el.oninput=update;
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('json').value);$('copy').textContent='Đã chép';}
  catch{$('json').select();$('copy').textContent='Nhấn Ctrl+C';}
};
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Dừng':'Phát';};
$('seek').oninput=()=>{playing=false;$('play').textContent='Phát';current=Number($('seek').value);render();};
function tick(now){
  if(playing){current=(current+Math.min(.1,(now-last)/1000))%episode.duration;render();}
  last=now;
  requestAnimationFrame(tick);
}
const requested=new URLSearchParams(location.search).get('action');
list();reset();
if(catalog.action.includes(requested)){
  $('list').children[catalog.action.indexOf(requested)].click();
  if(scores[requested]){
    $('category').value=scores[requested].category;list();
    $('list').querySelector('.active')?.scrollIntoView({block:'nearest'});
  }
}
requestAnimationFrame(tick);
