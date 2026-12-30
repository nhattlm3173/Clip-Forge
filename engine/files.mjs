import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compile} from './episode.js';
export const root=fileURLToPath(new URL('../',import.meta.url));

export function episodePath(name='sao-nho') {
  const file=name.replaceAll('\\','/').replace(/^\.\//,'');
  const relative=file.includes('/')?file:'episodes/'+file;
  if(relative.includes('..')||relative.includes(':')||relative.startsWith('/'))throw Error('Dùng đường dẫn tương đối trong project');
  return relative.endsWith('.json')?relative:relative+'.json';
}
export async function readEpisode(file){
  const data=JSON.parse((await fs.readFile(path.join(root,file),'utf8')).replace(/^\uFEFF/,''));
  const episode=data.tracks&&!data.cast?data:compile(data);
  if(episode.audio)await fs.access(path.join(root,episode.audio));
  return episode;
}
