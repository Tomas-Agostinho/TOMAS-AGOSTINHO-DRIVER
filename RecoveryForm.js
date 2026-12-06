import React,{useState,useRef} from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet} from 'react-native';
export default function RecoveryForm({api,role}){
 const [open,setOpen]=useState(false),[email,setEmail]=useState(''),[challenge,setChallenge]=useState(''),[code,setCode]=useState(''),[secret,setSecret]=useState(''),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const lock=useRef(false),driver=role==='driver';
 function clear(){setChallenge('');setCode('');setSecret('');setConfirm('');setMessage('');setEmail('');setOpen(false);}
 async function submit(){
  if(lock.current)return;
  if(!challenge&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setMessage('Informe um e-mail válido.');return;}
  if(challenge&&(!/^\d{6}$/.test(code)||secret!==confirm||(driver?!/^\d{4,8}$/.test(secret):secret.length<8))){setMessage('Verifique o código e a confirmação da nova credencial.');return;}
  lock.current=true;setBusy(true);setMessage('');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetch(api+'/api/'+role+'/recovery/'+(challenge?'confirm':'request'),{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify(challenge?{challengeId:challenge,code,[driver?'pin':'password']:secret}:{email:email.trim().toLowerCase()})});
   if(!response.ok){setMessage(response.status===429?'Tente novamente mais tarde.':response.status===400?'Código ou dados inválidos.':'Recuperação temporariamente indisponível.');return;}
   const data=await response.json();
   if(challenge){if(data.ok!==true)throw Error();clear();setMessage('Credencial alterada. Entre novamente.');}
   else{if(!/^[a-f0-9]{48}$/.test(data.challengeId||''))throw Error();setChallenge(data.challengeId);setMessage('Se existir uma conta elegível, receberá um código no e-mail registado.');}
  }catch{setMessage('Não foi possível concluir. Tente novamente.');}
  finally{clearTimeout(timer);lock.current=false;setBusy(false);}
 }
 return <View style={s.root}>{!open?<TouchableOpacity onPress={()=>{setOpen(true);setMessage('');}}><Text style={s.link}>{driver?'Esqueci o PIN':'Esqueci a palavra-passe'}</Text></TouchableOpacity>:<View><Text style={s.title}>Recuperar acesso por e-mail</Text>{!challenge?<TextInput style={s.input} editable={!busy} value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="E-mail verificado"/>:<><TextInput style={s.input} editable={!busy} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} placeholder="Código de seis dígitos"/><TextInput style={s.input} editable={!busy} value={secret} onChangeText={setSecret} secureTextEntry keyboardType={driver?'number-pad':'default'} placeholder={driver?'Novo PIN':'Nova palavra-passe'}/><TextInput style={s.input} editable={!busy} value={confirm} onChangeText={setConfirm} secureTextEntry keyboardType={driver?'number-pad':'default'} placeholder="Confirmar nova credencial"/></>}<TouchableOpacity disabled={busy} onPress={submit} style={s.button}><Text style={s.white}>{busy?'A processar...':challenge?'Alterar credencial':'Solicitar código'}</Text></TouchableOpacity><TouchableOpacity disabled={busy} onPress={clear}><Text style={s.link}>Cancelar recuperação</Text></TouchableOpacity></View>}{!!message&&<Text accessibilityLiveRegion="polite" style={s.message}>{message}</Text>}</View>;
}
const s=StyleSheet.create({root:{marginVertical:10},title:{fontWeight:'700',color:'#174b32',marginBottom:8},input:{borderWidth:1,borderColor:'#b7c9bf',borderRadius:8,padding:12,marginBottom:8,color:'#142c20',backgroundColor:'#fff'},button:{backgroundColor:'#087a3e',padding:12,borderRadius:8},white:{color:'#fff',textAlign:'center',fontWeight:'700'},link:{color:'#087a3e',textAlign:'center',padding:10,fontWeight:'700'},message:{color:'#344b3e',marginTop:8}});
