// The worker fetches only application assets from this site. Audio never leaves the worker.
import { env, pipeline } from './lib/transformers.min.js';
const rawFetch=self.fetch.bind(self);
const base=new URL('./',self.location.href);
let total=0;
const send=(text)=>self.postMessage({progress:text});
async function part(path) {
 const url=new URL(path,base);
 let cache=null;
 try{cache=await caches.open('clipmint-model-v1')}catch{}
 const hit=await cache?.match(url);
 const r=hit||await rawFetch(url,{signal:AbortSignal.timeout(150000)});
 if(!r.ok)throw Error('Speech files unavailable. Check the connection and retry.');
 if(!hit&&cache)try{await cache.put(url,r.clone())}catch{}
 const bytes=await r.arrayBuffer();
 total+=bytes.byteLength;
 send('Loading caption files · '+Math.round(total/1048576)+' MB');
 return bytes;
}
async function join(prefix,count) {
 const arrays=await Promise.all(Array.from({length:count},(_,i)=>part(prefix+String(i).padStart(2,'0')+'.bin')));
 return new Blob(arrays).arrayBuffer();
}
self.fetch=async(resource,...rest)=>{
 const u=new URL(resource.url||resource,base);
 if(u.origin!==base.origin)throw Error('Unexpected external speech file');
 const name=u.pathname.split('/').pop();
 if(name==='decoder_model_merged_quantized.onnx'){
  const buf=await join('models/whisper-tiny/onnx/decoder-',4);
  return new Response(buf,{headers:{'Content-Length':String(buf.byteLength)}});
 }
 if(name==='encoder_model_quantized.onnx'){
  const buf=await part(u);
  return new Response(buf,{headers:{'Content-Length':String(buf.byteLength)}});
 }
 return rawFetch(resource,...rest);
};
let transcriber;
async function init() {
 send('Loading multilingual captions · about 62 MB on first use');
 env.allowRemoteModels=false;
 env.allowLocalModels=true;
 env.localModelPath=new URL('models/',base).href;
 env.useBrowserCache=false;
 const wasm=env.backends.onnx.wasm;
 wasm.numThreads=1;
 wasm.proxy=false;
 wasm.wasmPaths=new URL('lib/',base).href;
 wasm.wasmBinary=await join('lib/ort-',3);
 const p=await pipeline('automatic-speech-recognition','whisper-tiny',{device:'wasm',dtype:'q8',local_files_only:true});
 return p;
}
self.onmessage=async({data:{audio,language}})=>{
 try{
  transcriber??=init();
  const p=await transcriber;
  const opts={return_timestamps:'word',chunk_length_s:25,stride_length_s:3,task:'transcribe',max_new_tokens:200};
  if(language!=='auto')opts.language=language;
  send('Recognizing speech on this device');
  const result=await p(audio,opts);
  self.postMessage({result:{text:result.text,chunks:result.chunks||[]}});
 }catch(e){self.postMessage({error:String(e.message||e).slice(0,200)})}
};
