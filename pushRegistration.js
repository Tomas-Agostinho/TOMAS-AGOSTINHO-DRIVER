import {useEffect} from 'react';
import {Platform,AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Crypto from 'expo-crypto';
const KEY='@tomas/push-device-v1';
let queue=Promise.resolve(),blockedAuth=null;
const serial=fn=>{const next=queue.then(fn,fn);queue=next.catch(()=>{});return next;};
async function request(api,auth,path,body){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);
 try{const r=await fetch(api+path,{method:'POST',headers:{...(auth?{Authorization:'Bearer '+auth}:{}),'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal});return r.ok;}finally{clearTimeout(timer);}
}
async function revoke(api,device){
 if(!device?.token)return true;
 try{if(!await request(api,null,'/api/push/revoke',{token:device.token,deviceProof:device.deviceProof}))return false;await AsyncStorage.removeItem(KEY);return true;}catch{return false;}
}
export function unregisterPush(api,auth){
 blockedAuth=auth;
 return serial(async()=>{try{const device=JSON.parse(await AsyncStorage.getItem(KEY)||'{}');if(!device.token)return true;await AsyncStorage.setItem(KEY,JSON.stringify({...device,pending:true}));return await revoke(api,device);}catch{return false;}});
}
export function usePushRegistration(api,auth){
 useEffect(()=>{if(Platform.OS!=='android')return;let active=true;
 if(!auth)blockedAuth=null;
 const register=()=>serial(async()=>{try{
 if(!active)return;
 let old=JSON.parse(await AsyncStorage.getItem(KEY)||'{}');
 if(old.pending){if(!await revoke(api,old))return;old={};}
 if(!auth||blockedAuth===auth||!active)return;
 await Notifications.setNotificationChannelAsync('default',{name:'Notificações da loja',importance:Notifications.AndroidImportance.DEFAULT});
 let p=await Notifications.getPermissionsAsync();if(!p.granted&&p.canAskAgain)p=await Notifications.requestPermissionsAsync();
 if(!active||blockedAuth===auth||!p.granted)return;
 let timer;let result;
 try{result=await Promise.race([Notifications.getExpoPushTokenAsync({projectId:'147c2be2-f325-48d8-924f-79c0954734d5'}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),10000);})]);}finally{clearTimeout(timer);}
 if(!active||blockedAuth===auth)return;
 const token=result.data;
 if(old.token&&old.token!==token){await AsyncStorage.setItem(KEY,JSON.stringify({...old,pending:true}));if(!await revoke(api,old))return;old={};}
 const deviceProof=old.deviceProof||Array.from(await Crypto.getRandomBytesAsync(32),x=>x.toString(16).padStart(2,'0')).join('');
 const device={token,deviceProof};await AsyncStorage.setItem(KEY,JSON.stringify(device));
 if(active&&blockedAuth!==auth)await request(api,auth,'/api/push/devices',device);
 }catch{}});
 register();const sub=AppState.addEventListener('change',s=>{if(s==='active')register();});
 const timer=setInterval(()=>{if(AppState.currentState==='active')register();},120000);
 return()=>{active=false;sub.remove();clearInterval(timer);};
 },[api,auth]);
}
