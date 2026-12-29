// No private content is transmitted to cloud AI. Inference runs in a worker.
let worker,seq=0;const jobs=new Map();
function reset(message){worker?.terminate();worker=null;for(const j of jobs.values()){clearTimeout(j.timer);j.reject(Error(message))}jobs.clear()}
function request(action,kind,data={},progress=()=>{}){
  if(!window.Worker||!window.WebAssembly)return Promise.reject(Error('This browser cannot run downloadable models'));
  if(!worker){
    worker=new Worker('./model-worker.js',{type:'module'});
    worker.onmessage=({data:m})=>{
      const j=jobs.get(m.id);if(!j)return;
      if(m.progress){j.progress(m.progress);return}
      jobs.delete(m.id);clearTimeout(j.timer);
      if(m.error)j.reject(Error(m.error));else j.resolve(m.result);
    };
    worker.onerror=e=>reset(e.message||'Model worker stopped; device memory or browser support may be insufficient');
  }
  return new Promise((resolve,reject)=>{
    const id=++seq,timer=setTimeout(()=>reset('Model processing timed out; try a shorter recording or reconnect to Wi-Fi'),12*60*1000);
    jobs.set(id,{resolve,reject,progress,timer});
    try{worker.postMessage({id,action,kind,...data},data.audio?[data.audio.buffer]:[])}catch(e){clearTimeout(timer);jobs.delete(id);reject(e)}
  });
}
export const loadModel=(kind,progress)=>request('load',kind,{},progress);
export const generateLocal=(prompt,progress)=>request('generate','text',{prompt},progress);
export async function transcribeLocal(blob,language,progress){
  const Audio=window.AudioContext||window.webkitAudioContext;
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!Audio||!Offline)throw Error('Audio decoding is not available on this browser');
  const ctx=new Audio();
  let decoded;
  try{decoded=await ctx.decodeAudioData(await blob.arrayBuffer())}finally{await ctx.close().catch(()=>{})}
  if(!decoded.length)throw Error('Empty recording');
  if(decoded.duration>600)throw Error('Recordings over ten minutes need to be split or transcribed manually');
  const resampler=new Offline(1,Math.max(1,Math.ceil(decoded.duration*16000)),16000);
  const source=resampler.createBufferSource();source.buffer=decoded;source.connect(resampler.destination);source.start();
  const pcm=(await resampler.startRendering()).getChannelData(0);
  return request('transcribe','voice',{audio:new Float32Array(pcm),language},progress);
}
