'use strict';
async function fetchWithTimeout(url,options={},fetchImpl=globalThis.fetch,timeoutMs=15000){
 const controller=new AbortController();
 let timer;
 try{
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('A ligação demorou demasiado. Verifique a internet e tente novamente.'))},timeoutMs)});
  return await Promise.race([(async()=>{const r=await fetchImpl(url,{...options,signal:controller.signal});return {ok:r.ok,status:r.status,body:await r.text()}})(),timeout]);
 }finally{clearTimeout(timer)}
}
module.exports={fetchWithTimeout};
