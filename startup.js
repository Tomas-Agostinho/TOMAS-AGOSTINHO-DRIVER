'use strict';
async function fetchWithTimeout(url,options={},fetchImpl=globalThis.fetch,timeoutMs=15000){
 const controller=new AbortController();
 let timer;
 try{
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('A ligação demorou demasiado. Verifique a internet e tente novamente.'))},timeoutMs)});
  return await Promise.race([(async()=>{const r=await fetchImpl(url,{...options,signal:controller.signal});return {ok:r.ok,status:r.status,body:await r.text()}})(),timeout]);
 }finally{clearTimeout(timer)}
}
async function restoreDriverSession(storage,key,sessionKey,limitMs){
 const [tokenRaw,sessionRaw]=await Promise.all([storage.getItem(key),storage.getItem(sessionKey)]);
 const session=Number(sessionRaw||0);
 if(session&&Date.now()-session>limitMs){await storage.multiRemove([key,sessionKey]);return {token:'',expired:true}}
 return {token:typeof tokenRaw==='string'?tokenRaw.trim():'',expired:false};
}
module.exports={fetchWithTimeout,restoreDriverSession};
