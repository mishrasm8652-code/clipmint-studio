import {Input,BlobSource,ALL_FORMATS,AudioBufferSink,Output,BufferTarget,Mp4OutputFormat,WebMOutputFormat,Conversion,canEncodeVideo,canEncodeAudio} from './lib/media.js';
const rate=16000;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const guard=signal=>{if(signal.aborted)throw new DOMException('Cancelled','AbortError')};
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let worker;
function recognize(samples,language,signal,update){
 guard(signal);
 if(!worker)worker=new Worker(new URL('./caption-worker.js',import.meta.url),{type:'module'});
 return new Promise((resolve,reject)=>{
  const cleanup=()=>{signal.removeEventListener('abort',abort);worker.onmessage=worker.onerror=null};
  const fail=e=>{cleanup();worker.terminate();worker=null;reject(e)};
  const abort=()=>fail(new DOMException('Cancelled','AbortError'));
  signal.addEventListener('abort',abort,{once:true});
  worker.onerror=e=>fail(Error('Could not load captions. '+(e.message||'Check your connection and retry.')));
  worker.onmessage=({data})=>{
    if(data.progress){update(data.progress);return}
    if(data.error){fail(Error('Caption error. '+data.error));return}
    cleanup();resolve(data.result)
  };
  worker.postMessage({audio:samples,language},[samples.buffer]);
 });
}
// Downmix directly into a mono timeline. Decode in small blocks to avoid loading
// the entire compressed video or a stereo, high-rate copy into browser memory.
async function audioRange(track,start,end,signal,progress){
 const sink=new AudioBufferSink(track),pcm=new Float32Array(Math.ceil((end-start)*rate));
 let last=0;
 for await(const {buffer,timestamp} of sink.buffers(start,end)){
  guard(signal);
  const a=buffer.getChannelData(0),b=buffer.numberOfChannels>1?buffer.getChannelData(1):a;
  let pos=Math.round((timestamp-start)*rate);
  const ratio=buffer.sampleRate/rate;
  for(let i=0;i*ratio<a.length;i++,pos++){
   if(pos<0||pos>=pcm.length)continue;
   let p=Math.floor(i*ratio),q=Math.min(a.length,Math.max(p+1,Math.floor((i+1)*ratio))),v=0;
   for(let x=p;x<q;x++)v+=a[x]+b[x];
   pcm[pos]=v/(2*(q-p))
  }
  if(performance.now()-last>180){last=performance.now();progress(clamp((timestamp-start)/(end-start),0,1))}
 }
 return pcm
}
function energies(pcm){
 const frame=rate/10,values=new Float32Array(Math.ceil(pcm.length/frame));
 for(let i=0;i<values.length;i++){
  let sum=0;const end=Math.min(pcm.length,(i+1)*frame);
  for(let n=i*frame;n<end;n++)sum+=pcm[n]*pcm[n];
  values[i]=Math.sqrt(sum/frame)
 }
 return values
}
function windows(length,count,duration,levels,words){
 const n=Math.min(count,Math.max(1,Math.floor(duration/(length*.78))));
 if(duration<=length)return [[0,duration]];
 const spans=[];
 const sorted=levels.slice().sort();
 const max=sorted[Math.floor(.93*sorted.length)]||.1;
 const threshold=Math.max(.002,max*.085);
 const total=new Float64Array(levels.length+1);
 for(let j=0;j<levels.length;j++)total[j+1]=total[j]+(levels[j]>=threshold?1:0)+.23*Math.min(1,levels[j]/max);
 const natural=new Set([0]);
 words.forEach((w,i)=>{if(!i||/[.!?।]$/.test(words[i-1].text)||w.start-words[i-1].end>.32)natural.add(Math.round(w.start*10))});
 for(let k=0;k<n;k++){
  const lo=Math.round(10*duration*k/n),hi=Math.round(10*duration*(k+1)/n);
  const size=Math.min(hi-lo,Math.round(length*10));
  let best=-1,range=[lo/10,Math.min(duration,(lo+size)/10)];
  const first=lo+size, last=hi;
  for(let end=first;end<=last;end++){
   const start=end-size;
   const score=(total[end]-total[start])/size
    +((levels[start-1]||0)<threshold?.07:0)+((levels[end]||0)<threshold?.055:0)
    +(natural.has(start)?.17:0)+(natural.has(end)?.13:0);
   if(score>best){best=score;range=[start/10,Math.min(duration,end/10)]}
  }
  spans.push(range)
 }
 return spans
}
function asWords(r,offset,duration){
 let chunks=r.chunks.filter(x=>x.text?.trim()&&Array.isArray(x.timestamp));
 if(!chunks.length&&r.text.trim()){
  const tokens=r.text.trim().split(/\s+/);
  chunks=tokens.map((text,i)=>({text,timestamp:[duration*i/tokens.length,duration*(i+1)/tokens.length]}))
 }
 return chunks.map((c,i)=>{
  let start=clamp(Number(c.timestamp[0])||0,0,duration);
  let end=clamp(Number(c.timestamp[1]??chunks[i+1]?.timestamp?.[0]??(start+.6)),start+.04,duration);
  if(end<=start)end=start+.25;
  return {text:c.text.trim(),start:offset+start,end:offset+end}
 }).filter(w=>w.start<offset+duration)
}
function makeLines(words,start,end,portrait){
 let lines=[],line=[];
 for(const w of words){
  if(w.start>=end||w.end<=start)continue;
  const prev=line.at(-1);
  if(prev&&(line.length>=5||prev.end+.5<w.start-start||/[.!?।]$/.test(prev.text)||line.map(x=>x.text).join(' ').length+w.text.length>(portrait?19:32))){
    lines.push(line);line=[];
  }
  line.push({text:w.text,start:Math.max(w.start-start,0),end:Math.min(end,w.end)-start})
 }
 if(line.length)lines.push(line);
 return lines.map((words,i)=>({start:words[0].start,end:Math.min(words.at(-1).end+.1,lines[i+1]?.[0].start??end-start),words})).filter(l=>l.end>l.start)
}
function srt(lines){
 const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',');
 return lines.map((l,i)=>[i+1,stamp(l.start)+' --> '+stamp(l.end),l.words.map(w=>w.text).join(' ')].join('\n')).join('\n\n')
}
function draw(ctx,line,t,W,H,style){
 const face='DM, Hind, sans-serif';
 let size=Math.round(Math.min(W*.088,H*.09));
 const font=()=>ctx.font='700 '+size+'px '+face;
 font();
 const width=words=>ctx.measureText(words.map(w=>w.text).join(' ')).width;
 const rows=[[]];
 for(const word of line.words){
  if(rows.at(-1).length && width([...rows.at(-1),word])>W*.87)rows.push([]);
  rows.at(-1).push(word)
 }
 const longest=Math.max(...rows.map(width));
 if(longest>W*.9){size=Math.floor(size*(W*.9)/longest);font()}
 ctx.lineJoin='round';ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.lineWidth=Math.max(3,size*.11);ctx.strokeStyle='rgba(6,7,10,.94)';
 let y=H*.765-(rows.length-1)*size*.57;
 const active=line.words.find(w=>w.start<=t&&t<w.end);
 for(const row of rows){
  let x=(W-width(row))/2;
  for(const w of row){
   ctx.fillStyle=w===active?({mint:'#89f9ad',gold:'#ffdf33',white:'#fff'})[style]:'#fff';
   ctx.strokeText(w.text,x,y);ctx.fillText(w.text,x,y);
   x+=ctx.measureText(w.text+' ').width;
  }
  y+=size*1.14
 }
}
async function render(input,video,audio,range,lines,opts,signal,update){
 const [start,end]=range;
 const W=opts.width,H=opts.height;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const context=canvas.getContext('2d',{alpha:false});
 const target=new BufferTarget();
 const output=new Output({target,format:opts.mp4?new Mp4OutputFormat({fastStart:'in-memory'}):new WebMOutputFormat()});
 const conversion=await Conversion.init({
  input,output,tracks:'primary',tags:{},trim:{start,end},showWarnings:false,
  video:{codec:opts.mp4?'avc':'vp9',bitrate:opts.bps,width:W,height:H,fit:'cover',forceTranscode:true,
    allowTransformationMetadata:false,frameRate:30,
    ...(lines.length?{process(sample){
     sample.draw(context,0,0,W,H);
     const l=lines.find(l=>sample.timestamp>=l.start&&sample.timestamp<l.end);
     if(l)draw(context,l,sample.timestamp,W,H,opts.style);
     return canvas
    }}:{})},
  audio:{codec:opts.mp4?'aac':'opus',bitrate:160000,numberOfChannels:2,sampleRate:48000}
 });
 if(!conversion.isValid||conversion.discardedTracks.some(x=>x.track===video||x.track===audio)){
  throw Error('The browser cannot export this video or its audio. Try an H.264 MP4 in Chrome or Edge at 720p.')
 }
 guard(signal);
 const cancel=()=>conversion.cancel().catch(()=>{});
 signal.addEventListener('abort',cancel,{once:true});
 conversion.onProgress=p=>update(clamp(p,0,1));
 try{await conversion.execute()}finally{signal.removeEventListener('abort',cancel)}
 guard(signal);
 if(!target.buffer?.byteLength)throw Error('The video encoder did not produce a file. Try 720p.');
 return new Blob([target.buffer],{type:opts.mp4?'video/mp4':'video/webm'})
}
export async function produce(file,opts,signal,progress){
 const input=new Input({formats:ALL_FORMATS,source:new BlobSource(file)});
 try{
  if(typeof VideoDecoder==='undefined'||typeof VideoEncoder==='undefined')throw Error('This browser lacks WebCodecs. Open this link in a current desktop Chrome or Edge browser.');
  const video=await input.getPrimaryVideoTrack(),audio=await input.getPrimaryAudioTrack();
  if(!video||!await video.canDecode())throw Error('Cannot read this video format. Use an MP4 with H.264 video or a WebM file.');
  if(audio&&!await audio.canDecode())throw Error('Unsupported audio format. Try an MP4 with AAC audio.');
  const duration=await input.computeDuration();
  if(!Number.isFinite(duration)||duration<.5||duration>7201)throw Error('Choose a video from 1 second to 2 hours.');
  const q=opts.quality,L=Math.round(q*16/9),width=opts.ratio==='16:9'?L:q,height=opts.ratio==='9:16'?L:q;
  const bps=q>=2160?30000000:q>=1080?8500000:4500000;
  const mp4=await canEncodeVideo('avc',{width,height,bitrate:bps});
  if(!mp4&&!await canEncodeVideo('vp9',{width,height,bitrate:bps}))throw Error('This device cannot encode at that size. Try 720p or desktop Chrome.');
  if(mp4&&audio&&!await canEncodeAudio('aac',{sampleRate:48000,numberOfChannels:2,bitrate:160000})){
   globalThis[Symbol.for('@mediabunny/aac-encoder:workerUrl')]=new URL('./lib/aac-worker.js',import.meta.url).href;
   (await import('./lib/aac.js')).registerAacEncoder()
  }
  const caption=opts.captions&&!!audio;
  let words=[],levels=new Float32Array(Math.ceil(duration*10)+1);
  if(audio){
   for(let t=0;t<duration;t+=90){
    const end=Math.min(t+90,duration);
    const pcm=await audioRange(audio,t,end,signal,f=>progress(3+16*((t+(end-t)*f)/duration),'Scanning audio · '+time(t+(end-t)*f)+' / '+time(duration)));
    const chunk=energies(pcm);levels.set(chunk.subarray(0,levels.length-t*10),t*10);
    if(caption&&!opts.fast&&chunk.some(v=>v>.002)){
     const r=await recognize(pcm,opts.language,signal,msg=>progress(3+16*t/duration,msg+' · '+time(t)+' / '+time(duration)));
     words.push(...asWords(r,t,end-t))
    }
   }
  }
  guard(signal);
  const ranges=windows(opts.length,opts.count,duration,levels,words);
  const clips=[];
  if(caption)await Promise.all([document.fonts.load('700 36px DM'),document.fonts.load('700 36px Hind')]);
  for(const [i,range] of ranges.entries()){
   guard(signal);const [start,end]=range,base=20+79*i/ranges.length,unit=79/ranges.length;
   const label='Clip '+(i+1)+' of '+ranges.length;
   let chosen=words;
   if(caption&&opts.fast){
    progress(base,label+' · Reading audio');
    const pcm=await audioRange(audio,start,end,signal,()=>{});
    if(energies(pcm).some(v=>v>.002)){
     const r=await recognize(pcm,opts.language,signal,msg=>progress(base+unit*.08,label+' · '+msg));
     chosen=asWords(r,start,end-start)
    }
   }
   const lines=makeLines(chosen,start,end,width<height);
   const mark=caption&&opts.fast?.4:0;
   const state=p=>progress(base+unit*(mark+p*(1-mark)),label+' · Encoding '+width+' × '+height);
   state(0);
   const blob=await render(input,video,audio,range,lines,{...opts,width,height,mp4,bps},signal,state);
   clips.push({blob,start,duration:end-start,subtitles:srt(lines),ext:mp4?'mp4':'webm'})
  }
  return {id:crypto.randomUUID(),created:Date.now(),title:file.name,width,height,clips,captionRequested:opts.captions}
 }finally{input.dispose()}
}
