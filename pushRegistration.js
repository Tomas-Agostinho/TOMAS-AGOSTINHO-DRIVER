import {useEffect} from 'react';
import {Platform,AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Crypto from 'expo-crypto';
const KEY='@tomas/push-device-v1';
let queue=Promise.resolve();
const serial=fn=>{const next=queue.then(fn,fn);queue=next.catch(()=>{});return next;};
async function request(api,auth,method,body){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),10000);
 try{const r=await fetch(api+'/api/push/devices',{method,headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal});return r.ok;}finally{clearTimeout(timer);}
}
export function unregisterPush(api,auth){return serial(async()=>{try{const raw=await AsyncStorage.getItem(KEY);if(!raw||!auth)return true;const device=JSON.parse(raw);if(!device.token)return true;return await request(api,auth,'DELETE',device);}catch{return false;}});}
export function usePushRegistration(api,auth){
 useEffect(()=>{if(!auth||Platform.OS!=='android')return;let active=true;
 const register=()=>serial(async()=>{try{
 if(!active)return;
 await Notifications.setNotificationChannelAsync('default',{name:'Notificações da loja',importance:Notifications.AndroidImportance.DEFAULT});
 let p=await Notifications.getPermissionsAsync();if(!p.granted&&p.canAskAgain)p=await Notifications.requestPermissionsAsync();
 if(!active||!p.granted)return;
 const old=JSON.parse(await AsyncStorage.getItem(KEY)||'{}');
 const deviceProof=old.deviceProof||Array.from(await Crypto.getRandomBytesAsync(32),x=>x.toString(16).padStart(2,'0')).join('');
 const token=(await Notifications.getExpoPushTokenAsync({projectId:'147c2be2-f325-48d8-924f-79c0954734d5'})).data;
 if(!active)return;
 const device={token,deviceProof};await AsyncStorage.setItem(KEY,JSON.stringify(device));
 if(active)await request(api,auth,'POST',device);
 }catch{}});
 register();const sub=AppState.addEventListener('change',s=>{if(s==='active')register();});
 return()=>{active=false;sub.remove();};
 },[api,auth]);
}
