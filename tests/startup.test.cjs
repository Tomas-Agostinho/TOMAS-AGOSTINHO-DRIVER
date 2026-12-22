const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),babel=require('@babel/core');
const {fetchWithTimeout}=require('../startup');
(async()=>{
 await assert.rejects(fetchWithTimeout('test',{},()=>new Promise(()=>{}),10),/demorou/);
 await assert.rejects(fetchWithTimeout('test',{},async()=>({ok:true,status:200,text:()=>new Promise(()=>{})}),10),/demorou/);
 assert.equal((await fetchWithTimeout('test',{},async()=>({ok:true,status:200,text:async()=>'{"id":"D1"}'}))).body,'{"id":"D1"}');
 const source=fs.readFileSync(require.resolve('../App.js'),'utf8');
 const code=babel.transformSync(source,{configFile:false,babelrc:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']}).code;
 const cache={};function local(p){const f=path.resolve(__dirname,'..',p.endsWith('.js')?p:p+'.js');if(cache[f])return cache[f];const m={exports:{}};vm.runInNewContext(babel.transformSync(fs.readFileSync(f,'utf8'),{configFile:false,babelrc:false,plugins:['@babel/plugin-transform-react-jsx','@babel/plugin-transform-modules-commonjs']}).code,{module:m,exports:m.exports,require:p=>p.startsWith('.')?local(p):{}});return cache[f]=m.exports;}
 const ast=babel.parseSync(source,{configFile:false,babelrc:false,parserOpts:{plugins:['jsx']}});
 const app=ast.program.body.find(n=>n.type==='ExportDefaultDeclaration').declaration;
 const stateNames=app.body.body.filter(n=>n.type==='VariableDeclaration').flatMap(n=>n.declarations).filter(n=>n.init?.callee?.name==='useState').map(n=>n.id.elements[0].name);
 stateNames.unshift("connected");
 const routes=[{id:'A1',orderId:'O1',customer:'Cliente 1',status:'Aceite',location:{latitude:-8.84,longitude:13.23}},{id:'A2',orderId:'O2',customer:'Cliente 2',status:'Aceite',location:{latitude:-8.85,longitude:13.24}},{id:'A3',orderId:'O3',customer:'Cliente 3',status:'Aceite',location:{latitude:null,longitude:13.25}}];
 for(const mode of ['splash','login','loading','home','home-locations']){
  let index=0;const effects=[],timers=[],state=[];
  const react={useState:v=>{const i=index++,name=stateNames[i];state[i]=name==='connected'?true:name==='token'&&(mode==='loading'||mode.startsWith('home'))?'driver-token':name==='driver'&&mode.startsWith('home')?{id:'D1',name:'Motorista',verificationStatus:'Verificado'}:name==='splashVisible'&&mode!=='splash'?false:name==='items'&&mode==='home-locations'?routes:name==='homeLocation'&&mode==='home-locations'?{latitude:-8.83,longitude:13.22}:v;return [state[i],n=>state[i]=n]},useRef:v=>({current:v}),useEffect:f=>effects.push(f),createElement:(type,props,...children)=>({type,props,children})};
  const native=new Proxy({Platform:{OS:'android',select:o=>o.android||o.default},StyleSheet:{create:o=>o}},{get:(o,k)=>o[k]||k});
  const m={exports:{}};vm.runInNewContext(code,{module:m,exports:m.exports,require:p=>p==='react'?react:p==='react-native'?native:p.startsWith('./assets/')?1:p==='./pushRegistration'?{usePushRegistration:()=>{},unregisterPush:async()=>true}:['./RecoveryForm','./EmailVerification','./PhoneVerification','./AccountDeletion','./GpsTomasProMap'].includes(p)?()=>null:p.startsWith('./')?local(p):{},process:{env:{}},setTimeout:(f,ms)=>{timers.push({f,ms});return 1},clearTimeout:()=>{},setInterval,clearInterval,console,Intl,AbortController});
  const tree=m.exports.default();assert.ok(tree);if(mode==='home-locations'){const rendered=JSON.stringify(tree);assert.match(rendered,/Cliente 1/);assert.match(rendered,/Cliente 2/);assert.match(rendered,/Cliente 3/);assert.match(rendered,/km em linha reta/);}
  effects.find(effect=>effect.toString().includes("setSplashVisible"))();const splashTimer=timers.find(timer=>timer.ms===2300);assert.ok(splashTimer);splashTimer.f();assert.equal(state[stateNames.indexOf('splashVisible')],false);
 }
 const loadCode=source.slice(source.indexOf(' async function load(){'),source.indexOf(' function isLocationNotification'))+'\nthis.load=load;';
 let profile=null,error=null;
 const ctx={token:'driver-token',loadingTokenRef:{current:null},currentTokenRef:{current:'driver-token'},setStartupError:v=>error=v,setDriver:v=>profile=v,request:async url=>{if(url==='/api/driver/me')return {id:'D1'};throw new Error('internet indisponível')},AsyncStorage:{getItem:async()=>null},DISMISSED_NOTIFICATIONS_KEY:'dismissed'};
 vm.runInNewContext(loadCode,ctx);await ctx.load();assert.equal(profile.id,'D1');assert.equal(error,'Não foi possível atualizar. Tente novamente.');assert.equal(ctx.loadingTokenRef.current,null);
 const pkg=require('../package.json'),config=require('../app.json').expo;
 assert.match(pkg.scripts.start,/iniciar-motorista/);assert.match(fs.readFileSync(require.resolve('../iniciar-motorista.cjs'),'utf8'),/'--go','--port','8082'/);assert.equal(config.android.package,'ao.tomas.agostinho.driver');assert.notEqual(config.extra.eas.projectId,'e0efc843-12fa-4910-958c-22f8651bf9fa');
 console.log('OK início motorista: telas renderizam, abertura termina, rede/corpo bloqueado com timeout, perfil independente dos serviços e identidade própria.');
})().catch(e=>{console.error(e);process.exitCode=1});
