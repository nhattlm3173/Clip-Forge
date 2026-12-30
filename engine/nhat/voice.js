// Use a clean dialogue track. Amplitude follows syllables, not phonemes.
export function envelope(samples,hz,from,seconds){
  const count=Math.max(2,Math.ceil(seconds*24)+1);
  const half=Math.round(hz*.029);
  const energy=Array.from({length:count},(_,i)=>{
    const at=Math.round((from+i*seconds/(count-1))*hz);
    let sum=0;
    for(let j=Math.max(0,at-half);j<Math.min(at+half,samples.length);j++)sum+=samples[j]**2;
    return Math.sqrt(sum/(half*2));
  });
  const sorted=[...energy].sort((a,b)=>a-b);
  const peak=Math.max(.016,sorted[Math.floor((count-1)*.95)]);
  const floor=Math.max(.003,peak*.075);
  const amplitudes=energy.map(x=>Math.sqrt(Math.min(1,Math.max(0,(x-floor)/(peak-floor)))));
  return amplitudes.map((x,i)=>.61*x+.17*(amplitudes[i-1]??x)+.22*(amplitudes[i+1]??x));
}
export async function prepareVoice(episode){
  const shots=episode.shots.filter(shot=>shot.cues.some(c=>c.voice==='auto'));
  if(!shots.length)return;
  const res=await fetch(episode.audio);
  if(!res.ok)throw Error('Không đọc được lời thoại '+episode.audio);
  const context=new OfflineAudioContext(1,1,24000);
  const data=await context.decodeAudioData(await res.arrayBuffer());
  const samples=data.getChannelData(0);
  for(const shot of shots){
    const levels=envelope(samples,data.sampleRate,shot.from,shot.seconds);
    for(const cue of shot.cues)if(cue.voice==='auto')cue.voice=levels;
  }
}
