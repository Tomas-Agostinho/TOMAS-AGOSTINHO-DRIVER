import React,{useEffect,useState,useRef} from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet} from 'react-native';
export default function EmailVerification({api,token,role,email}){
 const [status,setStatus]=useState(null),[challenge,setChallenge]=useState(''),[code,setCode]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const [address,setAddress]=useState(''),[pin,setPin]=useState(''),[editing,setEditing]=useState(false);
 const lock=useRef(false);
 const base=api+'/api/'+role+'/email-verification';
 async function call(path,body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:controller.signal});if(!r.ok)throw new Error(String(r.status));return await r.json();}finally{clearTimeout(timer);}
 }
 useEffect(()=>{let active=true;setStatus(null);setChallenge('');setCode('');setMessage('');call('').then(j=>{if(active)setStatus(j)}).catch(()=>{if(active)setMessage('Verificação temporariamente indisponível.')});return()=>{active=false};},[base,token,email]);
 async function saveAddress(){
 if(lock.current)return;
 const next=address.trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)||next.length>254||!/^\d{4,8}$/.test(pin)){setMessage('Introduza um e-mail válido e o PIN atual.');return;}
 lock.current=true;setBusy(true);setMessage('');
 try{const j=await call('/address',{email:next,pin});setStatus(j);setChallenge('');setCode('');setAddress('');setEditing(false);setMessage('E-mail guardado. Confirme o endereço.');}
 catch(e){setMessage(e.message==='429'?'Aguarde antes de tentar novamente.':'Não foi possível guardar o e-mail. Confirme os dados.');}
 finally{setPin('');lock.current=false;setBusy(false);}
 }
 async function action(confirm){
 if(lock.current)return;if(confirm&&!/^\d{6}$/.test(code)){setMessage('Introduza os seis dígitos.');return;}
 lock.current=true;setBusy(true);setMessage('');
 try{const j=await call(confirm?'/confirm':'/request',confirm?{challengeId:challenge,code}:{});
 if(confirm){if(j.emailVerified!==true)throw new Error('invalid');setStatus(v=>({...v,emailVerified:true}));setChallenge('');setCode('');setMessage('E-mail confirmado com sucesso.');}
 else{if(!/^[a-f0-9]{48}$/.test(j.challengeId||''))throw new Error('invalid');setChallenge(j.challengeId);setCode('');setMessage('Código enviado. Consulte o seu e-mail.');}
 }catch(e){setMessage(e.message==='429'?'Aguarde antes de tentar novamente.':confirm?'Não foi possível confirmar o código.':'Não foi possível enviar o código.');}finally{lock.current=false;setBusy(false);}
 }
 return <View style={s.card}><Text style={s.title}>Verificação de e-mail</Text>{status?<><Text>{status.email||'Nenhum e-mail registado'}</Text><Text style={{color:status.emailVerified?'#167342':'#8a5800'}}>{status.emailVerified?'✓ E-mail verificado':'E-mail não verificado'}</Text>{!status.emailVerified&&!!status.email&&<><TouchableOpacity disabled={busy} style={s.btn} onPress={()=>action(false)}><Text style={s.white}>{challenge?'Reenviar código':'Enviar código de verificação'}</Text></TouchableOpacity>{!!challenge&&<><TextInput style={s.input} value={code} onChangeText={v=>setCode(v.replace(/\D/g,'').slice(0,6))} keyboardType="number-pad" maxLength={6} placeholder="Código de seis dígitos"/><TouchableOpacity disabled={busy} style={s.btn} onPress={()=>action(true)}><Text style={s.white}>Confirmar e-mail</Text></TouchableOpacity></>}</>}{!editing?<TouchableOpacity disabled={busy} style={s.btn} onPress={()=>{setAddress(status.email||'');setPin('');setEditing(true);}}><Text style={s.white}>{status.email?'Alterar e-mail':'Registar e-mail'}</Text></TouchableOpacity>:<><TextInput style={s.input} value={address} onChangeText={setAddress} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" maxLength={254} placeholder="Endereço de e-mail" editable={!busy}/><TextInput style={s.input} value={pin} onChangeText={v=>setPin(v.replace(/\D/g,'').slice(0,8))} secureTextEntry keyboardType="number-pad" maxLength={8} placeholder="PIN atual" editable={!busy}/><TouchableOpacity disabled={busy} style={s.btn} onPress={saveAddress}><Text style={s.white}>Guardar e-mail</Text></TouchableOpacity><TouchableOpacity disabled={busy} onPress={()=>{setEditing(false);setPin('');setAddress('');}}><Text>Cancelar</Text></TouchableOpacity></>}</>:null}{!!message&&<Text>{message}</Text>}</View>;
}
const s=StyleSheet.create({card:{padding:14,borderWidth:1,borderColor:'#d6e2da',borderRadius:12,backgroundColor:'#fff',gap:9,marginVertical:10},title:{fontWeight:'700',fontSize:16,color:'#183c28'},btn:{backgroundColor:'#167342',padding:12,borderRadius:8,alignItems:'center'},white:{color:'#fff',fontWeight:'600'},input:{borderWidth:1,borderColor:'#ccc',borderRadius:8,padding:12}});
