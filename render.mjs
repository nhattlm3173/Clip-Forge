import { chromium } from 'playwright';
import { startServer } from './server.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {root,episodePath,readEpisode} from './engine/files.mjs';

const board=process.argv[2]==='--board';
const episodeFile = episodePath(process.argv[board?3:2] || process.env.EPISODE);
const episode = await readEpisode(episodeFile);
const fps = Number(process.env.FPS || episode.fps || 24);
if(!Number.isInteger(fps)||fps<1||fps>60) throw Error('FPS phải là số nguyên từ 1 đến 60');
const duration = episode.duration;
const count=board?episode.shots.length:Math.ceil(duration*fps-1e-8);
const frames = await fs.mkdtemp(path.join(root, '.frames-'));
const base=path.join(root,'dist',path.parse(episodeFile).name);
const output = board?base+'-board.png':path.resolve(process.env.OUTPUT || base+'.mp4');
const browserPath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ffmpeg = path.join(root,'node_modules','@ffmpeg-installer','win32-x64','ffmpeg.exe');
const params=new URLSearchParams({episode:episodeFile,render:'1'});
if(process.env.RENDER_RIG)params.set('rig',process.env.RENDER_RIG);
const server = await startServer();
let browser;
try {
  await fs.mkdir(path.dirname(output),{recursive:true});
  const gpu=process.env.RENDER_GPU==='1';
  const workers=gpu&&!board?3:1;
  browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--enable-webgl','--use-gl=angle',
    ...(gpu?['--ignore-gpu-blocklist','--use-angle=d3d11']:['--enable-unsafe-swiftshader','--use-angle=swiftshader'])]});
  async function capture(worker){
    const page=await browser.newPage({viewport:{width:540,height:960},deviceScaleFactor:board?1:2});
    page.on('pageerror',e=>console.error('Browser error:',e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/?${params}`,{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.storyReady||window.storyError);
    const error=await page.evaluate(()=>window.storyError);
    if(error)throw Error(error);
    const session=gpu&&!board?await page.context().newCDPSession(page):null;
    for(let i=worker;i<count;i+=workers) {
      const shot=episode.shots[i];
      const time=board?(shot.from+shot.to)/2:i/fps;
      await page.evaluate(t=>window.renderAt(t),time);
      const file=path.join(frames,'frame-'+String(i).padStart(4,'0')+'.png');
      if(session){
        const {data}=await session.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true,
          clip:{x:0,y:0,width:540,height:960,scale:2},captureBeyondViewport:true});
        const buffer=Buffer.from(data,'base64');
        if(buffer.readUInt32BE(16)!==1080||buffer.readUInt32BE(20)!==1920)throw Error('Kích thước khung hình không đúng');
        await fs.writeFile(file,buffer);
      }else await page.screenshot({path:file});
      if(i%48===0) console.log(`Frame ${i}/${count}`);
    }
  }
  await Promise.all(Array.from({length:workers},(_,i)=>capture(i)));
  await browser.close(); browser=null;
  const args=['-loglevel','error','-y','-framerate',String(fps),'-i',path.join(frames,'frame-%04d.png')];
  if(board){
    const columns=Math.ceil(count/Math.ceil(count/5));
    args.push('-vf',`scale=252:448,tile=${columns}x${Math.ceil(count/columns)}:padding=6:margin=6:color=0x151b29`,'-frames:v','1',output);
  }else if(episode.audio) {
    const audioPath=path.join(root,episode.audio);
    await fs.access(audioPath);
    args.push('-i',audioPath,'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k','-af','apad','-t',String(duration));
  }
  if(!board)args.push('-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',output);
  await new Promise((resolve,reject)=>{
    const proc=spawn(ffmpeg,args,{stdio:'inherit'});
    proc.on('error',reject);
    proc.on('exit',code=>code===0?resolve():reject(new Error(`ffmpeg exited ${code}`)));
  });
  console.log(`Created ${output}`);
} finally {
  if(browser) await browser.close();
  server.close();
  if(process.env.KEEP_FRAMES!=='1') await fs.rm(frames,{recursive:true,force:true});
  else console.log(frames);
}
