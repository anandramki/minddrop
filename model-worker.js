// Runs inference locally. Only model/runtime assets are downloaded.
const CDN='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let lib,activeKind,activePipe;
let chain=Promise.resolve();
const configs={
  voice:{task:'automatic-speech-recognition',model:'onnx-community/whisper-tiny',dtype:'q8'},
  text:{task:'text-generation',model:'onnx-community/SmolLM2-360M-Instruct-ONNX',dtype:'q4'}
};
async function getPipe(kind,id){
  if(activeKind===kind&&activePipe)return activePipe;
  if(activePipe){await activePipe.dispose();activePipe=null;activeKind=null}
  if(!lib){
    lib=await import(CDN);
    lib.env.allowLocalModels=false;
    lib.env.useBrowserCache=true;
    lib.env.backends.onnx.wasm.numThreads=1;
    lib.env.backends.onnx.wasm.proxy=false;
  }
  const cfg=configs[kind];
  if(!cfg)throw Error('Unknown model');
  activePipe=await lib.pipeline(cfg.task,cfg.model,{device:'wasm',dtype:cfg.dtype,progress_callback:p=>self.postMessage({id,progress:{status:p.status,file:p.file,progress:p.progress,loaded:p.loaded,total:p.total}})});
  activeKind=kind;
  return activePipe;
}
async function run({id,action,kind,audio,language,prompt}){
  try{
    const model=await getPipe(kind,id);
    let result;
    if(action==='load')result=true;
    else if(action==='transcribe'){
      if(!(audio instanceof Float32Array)||!audio.length)throw Error('No decoded audio');
      const options={chunk_length_s:25,stride_length_s:4,return_timestamps:false,task:'transcribe'};
      if(language)options.language=language;
      const out=await model(audio,options);
      result=out.text||'';
    }else if(action==='generate'){
      const out=await model([{role:'user',content:prompt}],{max_new_tokens:480,do_sample:false,return_full_text:false});
      const generated=out?.[0]?.generated_text;
      result=typeof generated==='string'?generated:Array.isArray(generated)?generated.at(-1)?.content:'';
      if(!result)throw Error('The model returned an empty response');
    }else throw Error('Unknown model action');
    self.postMessage({id,result});
  }catch(e){self.postMessage({id,error:e.message||String(e)})}
}
self.onmessage=e=>{chain=chain.then(()=>run(e.data)).catch(()=>{})};
