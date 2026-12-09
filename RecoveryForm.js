import React,{useState,useRef} from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet} from 'react-native';
export default function RecoveryForm({api,role,fromSettings=false}){
 const [open,setOpen]=useState(false),[method,setMethod]=useState('sms'),[contact,setContact]=useState(''),[challenge,setChallenge]=useState(''),[code,setCode]=useState(''),[secret,setSecret]=useState(''),[confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const lock=useRef(false),driver=role==='driver';
 function clear(){setChallenge('');setCode('');setSecret('');setConfirm('');setMessage('');setContact('');setOpen(false);}
 function changeMethod(next){if(busy)return;setMethod(next);setChallenge('');setCode('');setSecret('');setConfirm('');setMessage('');setContact('');}
 async function submit(){
  if(lock.current)return;
  const value=contact.trim();
  if(!challenge&&(method==='sms'?!/^(?:\+?244)?9\d{8}$/.test(value.replace(/\s/g,'')):!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))){setMessage(method==='sms'?'Informe um telefone angolano válido.':'Informe um e-mail válido.');return;}
  if(challenge&&(!/^\d{4,10}$/.test(code)||secret!==confirm||(driver?!/^\d{4,8}$/.test(secret):secret.length<8))){setMessage('Verifique o código e a confirmação da nova credencial.');return;}
  lock.current=true;setBusy(true);setMessage('');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const requestBody=method==='sms'?{method:'sms',phone:value}:{method:'email',email:value.toLowerCase()};
   const response=await fetch(api+'/api/'+role+'/recovery/'+(challenge?'confirm':'request'),{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify(challenge?{challengeId:challenge,code,[driver?'pin':'password']:secret}:requestBody)});
   if(!response.ok){setMessage(response.status===429?'Tente novamente mais tarde.':response.status===400?'Código ou dados inválidos.':'Recuperação temporariamente indisponível.');return;}
   const data=await response.json();
   if(challenge){if(data.ok!==true)throw Error();clear();setMessage('Credencial alterada. Entre novamente.');}
   else{if(!/^[a-f0-9]{48}$/.test(data.challengeId||''))throw Error();setChallenge(data.challengeId);setMessage('Se existir uma conta elegível, receberá um código no contacto verificado.');}
  }catch{setMessage('Não foi possível concluir. Tente novamente.');}
  finally{clearTimeout(timer);lock.current=false;setBusy(false);}
 }
 return <View style={s.root}>{!open?<TouchableOpacity onPress={()=>{setOpen(true);setMessage('');}}><Text style={s.link}>{driver?'Esqueci o PIN':fromSettings?'Alterar palavra-passe':'Esqueci a palavra-passe'}</Text></TouchableOpacity>:<View><Text style={s.title}>Recuperar acesso</Text>{!challenge&&<View style={s.tabs}><TouchableOpacity style={[s.tab,method==='sms'&&s.tabOn]} onPress={()=>changeMethod('sms')}><Text style={method==='sms'?s.tabTextOn:s.tabText}>SMS</Text></TouchableOpacity><TouchableOpacity style={[s.tab,method==='email'&&s.tabOn]} onPress={()=>changeMethod('email')}><Text style={method==='email'?s.tabTextOn:s.tabText}>E-mail</Text></TouchableOpacity></View>}{!challenge?<TextInput style={s.input} editable={!busy} value={contact} onChangeText={setContact} autoCapitalize="none" autoCorrect={false} keyboardType={method==='sms'?'phone-pad':'email-address'} placeholder={method==='sms'?'Telefone verificado · Ex.: 923 000 000':'E-mail verificado'}/>:<><TextInput style={s.input} editable={!busy} value={code} onChangeText={v=>setCode(v.replace(/\D/g,'').slice(0,10))} keyboardType="number-pad" maxLength={10} placeholder="Código recebido"/><TextInput style={s.input} editable={!busy} value={secret} onChangeText={setSecret} secureTextEntry keyboardType={driver?'number-pad':'default'} placeholder={driver?'Novo PIN':'Nova palavra-passe'}/><TextInput style={s.input} editable={!busy} value={confirm} onChangeText={setConfirm} secureTextEntry keyboardType={driver?'number-pad':'default'} placeholder="Confirmar nova credencial"/></>}<TouchableOpacity disabled={busy} onPress={submit} style={s.button}><Text style={s.white}>{busy?'A processar...':challenge?'Alterar credencial':'Solicitar código'}</Text></TouchableOpacity><TouchableOpacity disabled={busy} onPress={clear}><Text style={s.link}>Cancelar recuperação</Text></TouchableOpacity></View>}{!!message&&<Text accessibilityLiveRegion="polite" style={s.message}>{message}</Text>}</View>;
}
const s=StyleSheet.create({root:{marginVertical:10},title:{fontWeight:'700',color:'#174b32',marginBottom:8},tabs:{flexDirection:'row',gap:8,marginBottom:8},tab:{flex:1,padding:10,borderWidth:1,borderColor:'#b7c9bf',borderRadius:8,alignItems:'center'},tabOn:{backgroundColor:'#087a3e',borderColor:'#087a3e'},tabText:{color:'#174b32',fontWeight:'700'},tabTextOn:{color:'#fff',fontWeight:'700'},input:{borderWidth:1,borderColor:'#b7c9bf',borderRadius:8,padding:12,marginBottom:8,color:'#142c20',backgroundColor:'#fff'},button:{backgroundColor:'#087a3e',padding:12,borderRadius:8},white:{color:'#fff',textAlign:'center',fontWeight:'700'},link:{color:'#087a3e',textAlign:'center',padding:10,fontWeight:'700'},message:{color:'#344b3e',marginTop:8}});

