import fs from 'node:fs/promises';
import path from 'node:path';
import {catalog} from './engine/episode.js';
import {root,episodePath,readEpisode} from './engine/files.mjs';

import {scores} from './engine/nhat/repertoire.js';
import {compile} from './engine/episode.js';
const [command,name,option]=process.argv.slice(2);
try {
  if(command==='catalog'&&name==='nhat'){
    const list=Object.entries(scores);
    if(!option){
      for(const group of new Set(list.map(([,s])=>s.group))){
        const members=list.filter(([,s])=>s.group===group);
        console.log(group,members.length,members[0][1].category);
      }
      console.log('npm run catalog -- nhat desk  |  npm run catalog -- nhat typing_code');
    }else if(Object.hasOwn(scores,option)){
      const s=scores[option];
      const actor=s.move?{action:option,at:[-1.5,0,-.85],to:[1.5,0,0]}:option;
      const shot={seconds:s.seconds,camera:s.camera,actors:{nhat:actor}};
      console.log(s.label,'·',s.category,s.gesture?'· gesture':'',s.reaction?'· reaction':'');
      console.log(JSON.stringify(shot));
    }else{
      const names=list.filter(([,s])=>s.group===option);
      if(!names.length)throw Error('Không tìm thấy nhóm. Dùng npm run catalog -- nhat');
      for(const [id,{label}] of names)console.log(id,label);
    }
  }else if(command==='catalog'){
    if(name&&!Object.hasOwn(catalog,name))throw Error('Chọn '+Object.keys(catalog).join(', '));
    for(const [key,items] of Object.entries(catalog))if(!name||name===key)console.log(key,items.join(' '));
  } else if(command==='new'){
    if(!/^[a-z0-9][a-z0-9_-]*$/.test(name||''))throw Error('npm run new -- ten-tap');
    const file=episodePath(name);
    const template={
      title:name.replaceAll('-',' '),scene:'meadow',fps:24,camera:'auto',
      cast:{cam:'fox',bong:'bunny'},props:{qua:'gift'},
      shots:[
        {seconds:3,caption:'Cáo có một món quà.',actors:{cam:'carry',bong:{action:'listen',lookAt:'cam'}},props:{qua:{heldBy:'cam',scale:.6}}},
        {seconds:2.5,caption:'Đoán xem bên trong có gì?',camera:'portrait',focus:'bong',actors:{bong:['think','surprise']}},
        {seconds:3,caption:'Mở cùng mình nhé!',effect:'confetti',actors:{cam:'point',bong:['clap','cheer']},props:{qua:{at:[0,.45,.7],motion:'pop'}}}
      ]
    };
    if(option==='nhat'){
      Object.assign(template,{scene:'apartment',fps:30,camera:'medium',cast:{nhat:'nhat'},
        shots:[
          {seconds:3,camera:'work',actors:{nhat:{action:'typing_code',gesture:'adjust_glasses'}}},
          {seconds:3,camera:'close',actors:{nhat:{action:'debug',reaction:'boss_appears',reactAt:.32}},notice:'TIN NHẮN\nEm rảnh không?'},
          {seconds:2.5,camera:'portrait',actors:{nhat:{setup:'desk',action:'forced_grin'}},caption:'Dạ, em vừa định về.'}
        ]});
      delete template.props;
    }
    compile(template);
    await fs.writeFile(path.join(root,file),JSON.stringify(template,null,2)+'\n',{flag:'wx'});
    console.log(file+'\nhttp://127.0.0.1:4173/?episode='+file);
  } else if(command==='check'){
    const files=name?[episodePath(name)]:(await fs.readdir(path.join(root,'episodes'))).filter(f=>f.endsWith('.json')).map(f=>'episodes/'+f);
    for(const file of files){
      try{
        const ep=await readEpisode(file);
        console.log('OK',file,ep.shots.length+' cảnh',ep.duration+'s',ep.fps+' fps',ep.tracks?'(tập cũ, kiểm tra cơ bản)':'');
        ep.shots.forEach((shot,i)=>{
          if(shot.caption.length>66||shot.caption.length>shot.seconds*22)
            console.warn('  shots['+i+'] — thử rút ngắn phụ đề hoặc kéo dài cảnh');
        });
      }catch(error){
        console.error(file,error.message);
        process.exitCode=1;
      }
    }
  } else throw Error('Dùng new, catalog hoặc check');
}catch(error){
  console.error(error.code==='EEXIST'?'Tập này đã tồn tại. Chọn tên khác.':error.message);
  process.exitCode=1;
}
