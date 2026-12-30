const $=id=>document.getElementById(id);
const paths={
 scissors:'M8.5 8.5 21 21M21 3 8.5 15.5M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 folder:'M3 7V5q0-1 2-1h5l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V7zM3 10h18',
 desktop:'M4 3h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V5q0-2 2-2M12 17v4M8 21h8',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.01',
 upload:'M12 16V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 download:'M12 3v13m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3',
 link:'M10 13a5 5 0 0 0 7 .05l3.5-3.5a4.7 4.7 0 0 0-6.65-6.65L11.5 5.3M14 11a5 5 0 0 0-7 0l-3.45 3.5a4.7 4.7 0 0 0 6.65 6.65l2.4-2.4',
 paste:'M9 5H6Q4 5 4 7v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-3M9 3h6v4H9z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 ratio:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2',
 res:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M6 12h4M6 9v6M10 9v6M14 9v6h2q2 0 2-3t-2-3z',
 cc:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M10 10q-4-2-4 2t4 2M18 10q-4-2-4 2t4 2',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 spark:'M10 5q1 8 8 8-7 1-8 9-1-8-8-9 7-1 8-8M19 2v6M16 5h6M5 2v3M3.5 3.5h3',
 shield:'M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3M8 12l3 3 5-6',
 eye:'M1 12Q12-4 23 12 12 28 1 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 expand:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5',close:'M6 6l12 12M18 6 6 18',
 play:'M6 4L20 12 6 20Z',pause:'M5 4h4v16H5zM15 4h4v16h-4z',
 muted:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12'
};
function icon(key){
 const n=({paste:16,eye:15,shield:16,expand:17,help:22,desktop:17,spark:22,cc:21,play:18,pause:18,settings:16,download:18})[key]||19;
 return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'"><path d="'+paths[key]+'"/></svg>'
}
function icons(){document.querySelectorAll('i[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))}
icons();
for(let i=0;i<104;i++){
 const b=document.createElement('b'),x=Math.min(i,103-i);
 b.style.height=(3+(Math.abs(Math.sin(i*37.63)*Math.sin(i*2.6))*.85+.13)*(20+155*Math.exp(-Math.pow((x-17)/7,2))+52*Math.sin(x*.42)**2))+'px';$('wave').append(b)
}

let language='auto',style='mint',upload=false,file=null,mediaUrl='',busy=false,active=null;
const voice=new Audio('preview.mp3'),video=$('video'),seek=$('seek');
voice.muted=true;
const media=()=>!video.hidden?video:voice;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const lines=[[0,'MAKE EVERY','SECOND',' COUNT'],[1.95,'START WITH ONE','BIG IDEA',''],[3.9,'GIVE YOUR','AUDIENCE',''],[4.9,'A REASON','TO STAY',''],[6.45,'KEEP IT','SIMPLE',''],[7.85,'THEN BRING IT','TO LIFE','']];
function refresh(){
 let m=media(),t=m.currentTime||0,d=m===voice?12:(m.duration||0);
 if(!isFinite(d))d=0;
 seek.max=d||1;seek.value=t;seek.style.setProperty('--played',(100*t/(d||1))+'%');
 $('play').innerHTML=icon(m.paused?'play':'pause');$('play').ariaLabel=m.paused?'Play preview':'Pause preview';
 $('mute').innerHTML=icon(m.muted?'muted':'sound');$('mute').ariaLabel=m.muted?'Unmute preview':'Mute preview';
 $('timer').innerHTML=fmt(t)+' <span>/ '+fmt(d)+'</span>';
 let [,line,focus,tail]=lines.filter(l=>l[0]<=t%12).pop();
 $('subtitle').innerHTML=line+'<br><em>'+focus+'</em>'+tail;
}
for(const m of [video,voice])for(const e of ['loadedmetadata','timeupdate','volumechange','play','pause','ended'])m.addEventListener(e,refresh);
$('play').onclick=async()=>{const m=media();if(!m.paused)return m.pause();try{await m.play()}catch{error('Preview unavailable for this format. You can still try exporting.')}};
$('mute').onclick=()=>{const m=media();m.muted=!m.muted};
seek.oninput=()=>{media().currentTime=+seek.value;refresh()};
$('expand').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 const el=$('stage');if(el.classList.contains('big'))return el.classList.remove('big');
 try{await el.requestFullscreen()}catch{el.classList.add('big')}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('stage').classList.remove('big')});
function settings(){
 return {quality:+$('quality').value,ratio:$('ratio').value,count:+$('count').value,length:+$('length').value,captions:$('captions').checked,fast:$('fast').checked,language,style,video:upload?'':parse($('url').value)}
}
function sync(){
 const o=settings(),q=o.quality,r=o.ratio,l=Math.round(q*16/9);
 $('shape').textContent=r;$('size').textContent=(r==='16:9'?l:q)+' × '+(r==='9:16'?l:q);
 $('preview').className=r==='9:16'?'':r==='1:1'?'square':'wide';
 $('speedBox').hidden=!o.captions;
 $('speedInfo').textContent=o.fast?'Caption selected clips only · up to '+(o.length*o.count)+'s':'Caption the entire video before selecting cuts';
 $('captionOptions').disabled=!o.captions;$('subtitle').hidden=!o.captions||!video.hidden;
 $('languageName').textContent=({hi:'Hindi',en:'English',auto:'Auto-detect'})[language];
 $('subtitle').style.setProperty('--highlight',({mint:'#89f9ad',gold:'#ffdf33',white:'white'})[style]);
}
$('editor').onchange=sync;
function error(msg=''){$('error').hidden=!msg;$('error').textContent=msg}
function source(isUpload){
 media().pause();upload=isUpload;error();
 $('linkBox').hidden=upload;$('fileBox').hidden=!upload;
 $('youtube').classList.toggle('chosen',!upload);$('upload').classList.toggle('chosen',upload);
 $('cover').hidden=upload&&!!file;video.hidden=!$('cover').hidden;
 $('sample').textContent=video.hidden?'Sample preview':'Crop preview';
 $('sourceHint').textContent=upload?'MP4, MOV or WebM · Choose a file up to 4 GB and 2 hours.':'Capture a playing YouTube tab with audio in desktop Chrome or Edge.';
 $('generate').innerHTML=icon('spark')+(upload?'Generate clips':'Capture YouTube tab');
 sync();refresh()
}
$('youtube').onclick=()=>source(false);$('upload').onclick=()=>source(true);
function chooseFile(f){
 if(!f)return;
 if(f.size>4294967296||!f.size){error('Choose a video file up to 4 GB.');return false}
 if(mediaUrl)URL.revokeObjectURL(mediaUrl);
 file=f;mediaUrl=URL.createObjectURL(f);video.src=mediaUrl;$('filename').textContent=f.name;source(true);return true
}
video.onerror=()=>{if(!upload)return;video.hidden=true;$('cover').hidden=false;$('sample').textContent='Sample preview';error('Browser preview unavailable. You can still try exporting this file.')};
$('file').onchange=e=>chooseFile(e.target.files[0]);
$('fileBox').ondragover=e=>{e.preventDefault();$('fileBox').classList.add('drag')};
$('fileBox').ondragleave=()=>$('fileBox').classList.remove('drag');
$('fileBox').ondrop=e=>{e.preventDefault();$('fileBox').classList.remove('drag');chooseFile(e.dataTransfer.files[0])};
$('paste').onclick=async()=>{try{$('url').value=(await navigator.clipboard.readText()).trim();error()}catch{$('url').focus();error('Use Ctrl + V or touch and hold the field to paste.')}};
$('url').oninput=()=>error();
function parse(value){
 try{
 const u=new URL(/^https?:\/\//i.test(value.trim())?value.trim():'https://'+value.trim()),host=u.hostname.replace(/^(www\.|m\.|music\.)/,'');
 const id=host==='youtu.be'?u.pathname.split('/')[1]:host==='youtube.com'?(u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:embed|live|shorts)\/([^/]+)/)?.[1]):'';
 return /^[\w-]{11}$/.test(id||'')?id:'';
 }catch{return ''}
}
function modal(html,fixed=false){
 media().pause();$('content').innerHTML=html;$('close').hidden=fixed;$('modal').oncancel=e=>{if(fixed)e.preventDefault()};icons();
 if(!$('modal').open)$('modal').showModal()
}
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')&&!$('close').hidden){let r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('modal').close()}};
$('help').onclick=()=>{modal($('guide').innerHTML);$('okay').onclick=()=>$('modal').close()};
$('captionOptions').onclick=()=>{
 modal($('settings').innerHTML);$('lang').value=language;$('style').value=style;
 $('apply').onclick=()=>{language=$('lang').value;style=$('style').value;sync();$('modal').close()}
};
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
const memory=new Map(),blobURLs=[];
let dbReady;
function db(){
 if(!dbReady)dbReady=new Promise((resolve,reject)=>{
  const r=indexedDB.open('ClipMint-browser',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'id'});
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 });
 return dbReady
}
async function storeProject(method,entry){
 const database=await db();
 return new Promise((resolve,reject)=>{
  const tx=database.transaction('projects',method==='getAll'?'readonly':'readwrite');
  const records=tx.objectStore('projects');
  const r=method==='getAll'?records.getAll():records[method](entry);
  tx.oncomplete=()=>resolve(r.result);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Storage unavailable'))
 })
}
function clearURLs(){
 for(const url of blobURLs)URL.revokeObjectURL(url);blobURLs.length=0
}
function objectURL(blob){const url=URL.createObjectURL(blob);blobURLs.push(url);return url}
function showProjects(show){
 clearURLs();$('items').replaceChildren();$('projects').hidden=!show;$('studio').hidden=show;
 $('library').classList.toggle('on',show);$('create').classList.toggle('on',!show);
 media().pause();window.scrollTo(0,0)
}
$('create').onclick=()=>showProjects(false);
async function library(){
 showProjects(true);const list=$('items');
 const projects=new Map();
 try{for(const p of await storeProject('getAll')){
  for(const c of p.clips)if(c.blob instanceof ArrayBuffer)c.blob=new Blob([c.blob],{type:'video/'+c.ext});
  projects.set(p.id,p)
 }}catch{}
 for(const [k,p] of memory)projects.set(k,p);
 const header=el('div','','libraryIntro');
 const create=el('button','Create clips');create.onclick=()=>showProjects(false);
 header.append(el('p',projects.size?'Private to this browser. Download a copy to keep your clips.':'Your finished clips will appear in this browser.'),create);list.append(header);
 for(const p of [...projects.values()].sort((a,b)=>b.created-a.created)){
  const group=el('article'),grid=el('div','','results'),title=el('div','','projectTitle');
  const remove=el('button','Remove','remove');
  remove.onclick=()=>{
   modal('<h2>Remove these clips?</h2><p>This removes this export from this browser. Files you already downloaded are kept.</p><button class="primary" id="confirmRemove">Remove export</button>');
   $('confirmRemove').onclick=async()=>{
    try{if(!p.temporary)await storeProject('delete',p.id);memory.delete(p.id);$('modal').close();library()}
    catch{modal('<h2>Could not remove this export</h2><p>Check your browser storage settings and retry.</p>')}
   }
  };
  title.append(el('h3',p.title),remove);
  group.append(title,el('p',new Date(p.created).toLocaleString()+' · '+p.width+' × '+p.height+' · '+p.clips.length+' clip'+(p.clips.length===1?'':'s')));
  if(p.temporary)group.append(el('p','Storage unavailable. Download now before leaving the page.','noSave'));
  if(p.clips[0].ext==='webm')group.append(el('p','MP4 encoding is unavailable here. Your videos are in WebM format.'));
  group.append(grid);
  p.clips.forEach((c,index)=>{
   const url=objectURL(c.blob),card=el('div'),v=el('video'),links=el('div','','downloads');
   v.controls=true;v.playsInline=true;v.preload='metadata';v.src=url+'#t=0.1';
   card.append(v,el('p',fmt(c.start)+' – '+fmt(c.start+c.duration)+' · '+(c.subtitles?'Captioned':p.captionRequested?'No speech detected':'No captions')),links);
   const name='ClipMint-'+(index+1);
   for(const ext of c.subtitles?[c.ext,'srt']:[c.ext]){
    const a=el('a');a.href=ext==='srt'?objectURL(new Blob([c.subtitles],{type:'application/x-subrip;charset=utf-8'})):url;
    a.download=name+'.'+ext;a.innerHTML=icon('download')+(ext==='srt'?'SRT':'Download '+ext.toUpperCase());links.append(a)
   }
   grid.append(card)
  });
  list.append(group)
 }
}
$('library').onclick=library;
$('connect').onclick=async()=>{
 const address=location.origin+location.pathname;
 const done=()=>{const b=$('connect');b.innerHTML=icon('link')+'<span>Link copied</span>';b.classList.add('ready');setTimeout(()=>{b.innerHTML=icon('link')+'<span>Share studio</span>';b.classList.remove('ready')},2500)};
 try{await navigator.clipboard.writeText(address);done()}
 catch{modal('<h2>Share ClipMint</h2><p>Copy the studio link. Your videos and clips stay private.</p><input id="copylink" aria-label="Studio link" readonly>');$('copylink').value=address;$('copylink').select()}
};
function setProgress(pct,text){
 if(!$('status'))return;
 $('status').textContent=text;
 $('pct').value=Math.min(100,pct);$('percent').textContent=Math.round(pct)+'%';
}
async function run(file,o){
 if(busy)return;
 const controller=new AbortController();active=controller;busy=true;error();
 modal('<h2>Making your clips</h2><p id="status">Opening video…</p><div id="statusBar"><span>Processing in this browser</span><span id="percent">0%</span></div><progress id="pct" value="0" max="100"></progress><p id="statusSub">Keep the tab open. The first caption run loads about 62 MB of speech files.</p><button class="secondary" id="cancel">Cancel</button>',true);
 $('cancel').onclick=()=>{controller.abort();$('cancel').disabled=true;$('cancel').textContent='Stopping…'};
 let finished=false;
 try{
  const {produce}=await import('./processor.js');
  const p=await produce(file,o,controller.signal,setProgress);
  if(controller.signal.aborted)throw new DOMException('Cancelled','AbortError');
  setProgress(100,'Saving in this browser');
  try{await storeProject('put',p)}catch(e){
   // Some browsers can store ArrayBuffers but not Blob objects in IndexedDB.
   try{
    if(p.clips.reduce((size,c)=>size+c.blob.size,0)>120*1024*1024||e.name==='QuotaExceededError')throw e;
    const clips=await Promise.all(p.clips.map(async c=>({...c,blob:await c.blob.arrayBuffer()})));
    await storeProject('put',{...p,clips})
   }catch(err){console.warn('Clip storage unavailable',err?.name,err?.message);p.temporary=true;memory.set(p.id,p)}
  }
  finished=true
 }catch(e){error(controller.signal.aborted?'Export cancelled.':(e.message||'Export failed. Try a shorter video at 720p.'))}
 finally{busy=false;active=null;$('modal').close()}
 if(finished)await library()
}
$('demo').onclick=async()=>{
 const b=$('demo');b.disabled=true;
 try{const r=await fetch('sample.mp4');if(!r.ok)throw Error('Sample unavailable. Try your own file.');
 const f=new File([await r.blob()],'ClipMint sample.mp4',{type:'video/mp4'});chooseFile(f);await run(f,{...settings(),language:'en',count:1})}
 catch(e){error(e.message)}finally{b.disabled=false}
};
function useFile(){
 $('modal').close();source(true);$('file').click()
}
function youtubeGuide(o){
 if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder||!window.VideoEncoder||document.permissionsPolicy?.allowsFeature('display-capture')===false||document.featurePolicy?.allowsFeature('display-capture')===false){
  modal('<h2>Use a video file</h2><p>This browser does not allow tab capture. Use desktop Chrome or Edge for YouTube, or select an original video on this device.</p><button class="primary" id="useFile">Choose video</button>');
  $('useFile').onclick=useFile;return
 }
 modal($('captureGuide').innerHTML);
 const duration=o.count*o.length;
 $('captureDuration').textContent=o.count+' clip'+(o.count===1?'':'s')+' · '+o.length+' seconds each';
 const span=$('captureLength');
 for(const [seconds,label] of [[duration,'Match clip length'],[duration*2,'Find highlights'],[duration*4,'Find highlights']]){
   if(seconds<=Math.max(600,duration))span.add(new Option(fmt(seconds)+' · '+label,seconds))
 }
 const url=new URL('https://www.youtube.com/watch');url.searchParams.set('v',o.video);
 try{const t=new URL($('url').value).searchParams.get('t');if(t&&/^[0-9hms]+$/.test(t))url.searchParams.set('t',t)}catch{}
 $('openYT').href=url.href;$('useFile').onclick=useFile;
 $('startCapture').onclick=()=>capture(o,+$('captureLength').value)
}
async function capture(o,duration){
 if(busy)return;
 busy=true;
 let stream,recorder,timer,limit,discard=false;
 const clean=()=>{clearInterval(timer);clearTimeout(limit);if(stream)stream.getTracks().forEach(t=>t.stop())};
 const chunks=[];let captured;
 try{
  $('startCapture').disabled=true;
  stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser',width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30,max:30}},audio:true,systemAudio:'exclude',selfBrowserSurface:'exclude',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude'});
  if(!$('modal').open||!$('startCapture'))throw Error('Tab selection closed.');
  const view=stream.getVideoTracks()[0];
  if(view.getSettings().displaySurface!=='browser')throw Error('Select only the YouTube browser tab. The selected window or screen was not recorded.');
  if(!stream.getAudioTracks().length)throw Error('Select the YouTube tab and enable Share tab audio so your clip has sound.');
  const type=['video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!type)throw Error('Recording is unavailable. Try a local MP4.');
  recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:11500000,audioBitsPerSecond:160000});
  modal('<h2>Recording the selected tab</h2><p id="recordTime"></p><video id="captureLive" playsinline autoplay muted></video><progress id="recordBar" value="0"></progress><button class="primary" id="finishEarly" disabled>Finish and make clips</button><button class="secondary" id="stop">Cancel recording</button>',true);
  $('captureLive').srcObject=stream;
  const started=performance.now();
  const stop=()=>{if(recorder.state!=='inactive')recorder.stop()};
  const elapsed=()=>Math.max(0,(performance.now()-started)/1000);
  function tick(){
   $('recordBar').value=Math.min(1,elapsed()/duration);
   $('recordTime').textContent=fmt(elapsed())+' / '+fmt(duration)+' · Keep the video playing.';
   $('finishEarly').disabled=elapsed()<1.5;
   if(elapsed()>=duration)stop()
  }
  $('finishEarly').onclick=stop;$('stop').onclick=()=>{discard=true;stop()};
  view.onended=stop;
  await new Promise((resolve,reject)=>{
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   recorder.onerror=()=>reject(Error('Recording interrupted. Try a shorter section.'));
   recorder.onstop=resolve;
   recorder.start(1000);tick();timer=setInterval(tick,250);limit=setTimeout(stop,duration*1000);
  });
  if(discard)return;
  if(!chunks.length||elapsed()<1)throw Error('Nothing captured. Play the video before sharing the tab.');
  captured=new File(chunks,'YouTube '+o.video+(type.includes('webm')?'.webm':'.mp4'),{type:recorder.mimeType});
 }catch(e){
  error(e.name==='NotAllowedError'?'Tab sharing was cancelled or denied. You can still choose your original file.':e.message)
 }finally{clean();busy=false;$('modal').close()}
 if(captured&&chooseFile(captured))await run(captured,o)
}
$('editor').onsubmit=e=>{
 e.preventDefault();if(busy)return;error();const o=settings();
 if(upload){if(!file)return error('Choose a video file first.');return run(file,o)}
 if(!o.video){$('url').focus();return error('Paste a valid YouTube video or Shorts link.')}
 youtubeGuide(o)
};
source(false);sync();refresh();
