import {actions,gestures,travel} from './actions.js';

import {scores} from './nhat/repertoire.js';
export const catalog = {
  character: ['fox','bunny','bear','panda','cat','robot','nhat'],
  action: Object.keys(actions),
  gesture: Object.keys(gestures),
  reaction: Object.keys(scores).filter(k=>scores[k].reaction),
  setup: ['free','chair','desk'],
  mood: ['normal','happy','sad','wow','angry','sleepy','scared','curious','shy','determined','exhausted','skeptical','awkward','focused','smug','nervous','bored','relieved'],
  scene: ['meadow','night','studio','lab','apartment'],
  camera: ['wide','medium','close','push','pull','follow','auto','chase','orbit','reveal','low','high','impact','portrait','work','seated','hands'],
  transition: ['cut','match','fade','flash'],
  effect: ['none','rain','snow','fireflies','confetti','sparkles','leaves','dust','petals'],
  prop: ['star','ball','apple','gift','cloud','tree','flower','rocket','gear','crystal','moon'],
  motion: ['still','float','spin','bounce','roll','pulse','twirl','arc','drop','wobble','pop','shake','swing'],
};
function check(ok, path, hint) {
  if (!ok) throw new Error(path + ' — ' + hint);
}
const record = v => v && typeof v === 'object' && !Array.isArray(v);
function fields(obj, keys, path) {
  check(record(obj),path,'cần một object');
  for (const key of Object.keys(obj)) check(keys.includes(key),path+'.'+key,'trường lạ. Dùng '+keys.join(', '));
}
function choice(value, key, path) {
  check(catalog[key].includes(value),path,'chọn '+catalog[key].join(' | '));
  return value;
}
function number(value, min, max, path) {
  check(Number.isFinite(value) && value>=min && value<=max,path,'cần số từ '+min+' đến '+max);
  return value;
}
function vector(v,path) {
  check(Array.isArray(v)&&v.length===3,path,'cần [x,y,z]');
  return v.map((n,i)=>number(n,-50,50,path+'['+i+']'));
}
const color = /^#[a-f\d]{6}$/i;
const idPattern = /^[A-Za-z][A-Za-z0-9_-]*$/;

function clipsFor(action,seconds,fps,path){
  const items=Array.isArray(action)?action:[action];
  check(items.length>0,path,'cần ít nhất một động tác');
  const clips=items.map((item,index)=>{
    const key=Array.isArray(action)?path+'['+index+']':path;
    const part=typeof item==='string'?{action:item}:item;
    fields(part,['action','weight'],key);
    const name=choice(part.action,'action',key);
    const weight=part.weight===undefined?1:number(part.weight,.01,100,key+'.weight');
    return {name,weight,moves:Object.hasOwn(travel,name)};
  });
  const total=clips.reduce((n,c)=>n+c.weight,0);
  const moving=clips.reduce((n,c)=>n+(c.moves?c.weight:0),0);
  let elapsed=0,distance=0;
  for(const c of clips){
    c.start=seconds*elapsed/total;
    elapsed+=c.weight;
    c.end=seconds*elapsed/total;
    c.length=c.end-c.start;
    check(c.length+1e-9>=1/fps,path,'mỗi động tác cần ít nhất một khung hình');
    c.from=distance/(moving||total);
    if(c.moves||!moving)distance+=c.weight;
    c.to=distance/(moving||total);
  }
  return clips;
}

export function compile(data) {
  fields(data,['title','fps','audio','scene','cast','props','shots','camera','effect','transition'],'episode');
  for(const key of ['camera','effect','transition'])if(data[key]!==undefined)choice(data[key],key,key);
  check(typeof data.title==='string' && data.title.trim(),'title','thiếu tiêu đề');
  const {title, fps=24, audio='', scene='meadow', shots, cast={}, props={}} = data;
  number(fps,1,60,'fps');
  check(Number.isInteger(fps),'fps','cần số nguyên');
  check(typeof audio==='string' && !/(^[/\\]|:|\.\.)/.test(audio),'audio','dùng đường dẫn tương đối');
  choice(scene,'scene','scene');
  const library = new Map();
  for(const [group,items,kind] of [['cast',cast,'character'],['props',props,'prop']]) {
    check(record(items),group,'cần object theo ID');
    for (const [id,entry] of Object.entries(items)) {
      const path = group+'.'+id;
      check(idPattern.test(id)&&!library.has(id),path,'ID trùng hoặc sai định dạng');
      const spec = typeof entry==='string'?{type:entry}:entry;
      fields(spec,['type','color','scale'],path);
      choice(spec.type,kind,path+'.type');
      if(spec.color!==undefined) check(typeof spec.color==='string'&&color.test(spec.color),path+'.color','dùng #RRGGBB');
      const scale = spec.scale===undefined?1:number(spec.scale,.05,6,path+'.scale');
      library.set(id,{...spec,id,kind,scale});
    }
  }
  check(Array.isArray(shots)&&shots.length,'shots','cần ít nhất một cảnh');
  let duration=0,previous;
  const timeline = shots.map((s,i)=>{
    const p='shots['+i+']';
    fields(s,['seconds','caption','scene','camera','focus','actors','props','transition','effect','notice'],p);
    if(s.notice!==undefined)check(typeof s.notice==='string',p+'.notice','cần văn bản');
    const {seconds,caption='',camera=data.camera??'wide',focus,actors={},props:objects={},scene:world=scene,
      transition=data.transition??'cut',effect=data.effect??'none'}=s;
    choice(effect,'effect',p+'.effect');
    choice(transition,'transition',p+'.transition');
    const match=transition==='match'&&!!previous;
    if(match)check(previous.scene===world,p+'.transition','match cần cùng bối cảnh');
    number(seconds,1/fps,600,p+'.seconds');
    check(typeof caption==='string',p+'.caption','cần văn bản');
    choice(world,'scene',p+'.scene');
    choice(camera,'camera',p+'.camera');
    const cues=[];
    for(const [name,entries,kind] of [['actors',actors,'character'],['props',objects,'prop']]) {
      check(record(entries),p+'.'+name,'cần object theo ID');
      const ids=Object.keys(entries);
      for (const [j,id] of ids.entries()) {
        const path=p+'.'+name+'.'+id;
        const spec=library.get(id);
        check(spec?.kind===kind,path,'kiểm tra ID trong '+(name==='actors'?'cast':'props'));
        const actor=kind==='character';
        const raw=entries[id];
        const cue=typeof raw==='string'||Array.isArray(raw)?(actor?{action:raw}:{motion:raw}):raw;
        const human=spec.type==='nhat';
        fields(cue,['at','to','yaw','speed','scale',...(actor?['action','mood','gesture','intensity','mirror','lookAt']:['motion','heldBy','sync']),...(human?['setup','reaction','reactAt','voice','take']:[])],path);
        const prev=match?previous.cues.find(c=>c.id===id):undefined;
        const {at=prev?.to??[(j-(ids.length-1)/2)*2,0,0],to=at,speed=1,scale=prev?.scale??spec.scale,
          action='idle',mood='normal',motion='still',gesture,intensity=1,mirror=false,lookAt,heldBy,sync}=cue;
        vector(at,path+'.at'); vector(to,path+'.to');
        const clips=actor?clipsFor(action,seconds,fps,path+'.action'):[];
        const dx=to[0]-at[0],dz=to[2]-at[2];
        const strides=clips.filter(c=>scores[c.name]?.move||['walk','run','march','sneak','run_scared','tiptoe','limp','skip'].includes(c.name));
        const walking=human&&Math.hypot(dx,dz)>.01&&strides.length>0;
        const yaw=cue.yaw!==undefined?cue.yaw:walking?Math.atan2(dx,dz)*180/Math.PI:
          clips.some(c=>c.moves)&&dx?Math.sign(dx)*51:prev?.yaw??0;
        number(yaw,-360,360,path+'.yaw'); number(speed,.05,10,path+'.speed'); number(scale,.05,6,path+'.scale');
        number(intensity,0,1.5,path+'.intensity');
        check(typeof mirror==='boolean',path+'.mirror','dùng true hoặc false');
        if(!human&&actor)check(!scores[gesture]&&!clips.some(c=>scores[c.name]),path,'động tác riêng cần cast nhat');
        if(gesture!==undefined)choice(gesture,'gesture',path+'.gesture');
        if(heldBy!==undefined)check(cues.some(c=>c.actor&&c.id===heldBy)&&!('at' in cue||'to' in cue),path+'.heldBy','chọn diễn viên trong cảnh và bỏ at, to');
        if(sync!==undefined)check(!heldBy&&cues.some(c=>c.actor&&c.id===sync),path+'.sync','chọn diễn viên trong cảnh và bỏ heldBy');
        choice(mood,'mood',path+'.mood'); choice(motion,'motion',path+'.motion');
        cues.push({id,at,to,yaw,speed,scale,action:clips[0]?.name??'idle',mood,motion,actor,clips,gesture,intensity,mirror,lookAt,heldBy,sync});
        if(human){
          const {reaction,reactAt=.52,voice,take=0}=cue;
          check(Number.isInteger(take)&&take>=0&&take<=99,path+'.take','chọn số nguyên 0–99');
          if(reaction!==undefined)choice(reaction,'reaction',path+'.reaction');
          if(cue.reactAt!==undefined)check(reaction,path+'.reactAt','cần reaction');
          number(reactAt,0,.94,path+'.reactAt');
          if(voice==='auto')check(audio,path+'.voice','auto cần audio của tập');
          else if(voice!==undefined)check(Array.isArray(voice)&&voice.length>1&&voice.every(x=>Number.isFinite(x)&&x>=0&&x<=1),path+'.voice','dãy độ mở miệng 0–1');
          const required=clips.map(c=>scores[c.name]?.setup);
          const auto=required.includes('desk')?'desk':required.includes('chair')?'chair':undefined;
          const setup=choice(cue.setup??auto??'free','setup',path+'.setup');
          check(!auto||auto===setup,path+'.setup','động tác cần '+auto);
          check(!(setup==='desk'&&required.includes('chair')),path,'tách cảnh bàn và ghế');
          check(setup==='free'||(!clips.some(c=>c.moves)&&at.every((x,j)=>x===to[j])),path,'tách cảnh đi và ngồi');
          Object.assign(cues.at(-1),{human,setup,reaction,reactAt,voice,take});
        }
        if(walking){
          // The final step brings the trailing foot alongside the planted foot.
          cues.at(-1).walking=true;
          for(const c of strides){
            const stride=scores[c.name]?.stride??(c.name==='run'||c.name==='run_scared'?.99:.84);
            const length=Math.hypot(dx,dz)*(c.to-c.from)/scale;
            c.steps=1+Math.max(Math.ceil(length/.95),Math.round(length/stride));
          }
        }
      }
    }
    check(cues.length,p,'thêm actors hoặc props');
    if(focus!==undefined) check(cues.some(c=>c.id===focus),p+'.focus','ID phải xuất hiện trong cảnh');
    const holding=new Set();
    for(const cue of cues){
      if(cue.lookAt!==undefined)check(cues.some(c=>c.id===cue.lookAt&&c.id!==cue.id),p+'.actors.'+cue.id+'.lookAt','chọn ID khác trong cảnh');
      if(cue.heldBy){
        check(!holding.has(cue.heldBy),p+'.props.'+cue.id+'.heldBy','mỗi nhân vật chỉ cầm một đạo cụ');
        holding.add(cue.heldBy);
        const owner=cues.find(c=>c.id===cue.heldBy);
        owner.holding=true;
      }
    }
    const from=duration;
    duration=Math.round((duration+seconds)*1e9)/1e9;
    previous={from,to:duration,seconds,caption,scene:world,camera,focus,cues,effect,notice:s.notice,transition:!i&&transition==='match'?'cut':transition};
    return previous;
  });
  return {title,fps,audio,duration,library,shots:timeline};
}

export function frameAt(episode,time) {
  const t=Math.min(episode.duration,Math.max(0,time));
  const shot=episode.shots.find(s=>t<s.to)??episode.shots.at(-1);
  const local=t===shot.to?shot.seconds:t-shot.from;
  const i=episode.shots.indexOf(shot);
  return {shot,t,local,u:Math.min(1,local/shot.seconds),previous:episode.shots[i-1],next:episode.shots[i+1]};
}
