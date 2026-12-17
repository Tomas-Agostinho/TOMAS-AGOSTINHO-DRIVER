const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {photoUrl,photoSource,imageDetails,imageSize}=require('../profilePhoto');
const api='https://example.test';
assert.equal(photoUrl({profilePhoto:{url:'/uploads/photo.jpg'}},api),api+'/uploads/photo.jpg');
assert.equal(photoUrl({profilePhoto:{url:api+'/photo.jpg'}},api),api+'/photo.jpg');
assert.equal(photoUrl({profilePhoto:'uploads/photo.jpg'},api),api+'/uploads/photo.jpg');
assert.equal(photoUrl({profilePhoto:{uri:'https://cdn.test/photo.png'}},api),'https://cdn.test/photo.png');
assert.equal(photoUrl({},api),'');
assert.equal(photoUrl({profilePhoto:'javascript:alert(1)'},api),'');
assert.deepEqual(photoSource(api+'/photo.jpg','secret',api).headers,{Authorization:'Bearer secret'});
assert.equal(photoSource('https://cdn.test/photo.jpg','secret',api).headers,undefined);
assert.equal(photoSource('file:///photo.jpg','secret',api).headers,undefined);
for(const [hex,type] of [['ffd8ffe00000','image/jpeg'],['89504e470d0a1a0a','image/png'],['52494646240000005745425056503820','image/webp'],['474946383961','image/gif']]) {
 const bytes=Buffer.from(hex,'hex');
 assert.equal(imageDetails(bytes.toString('base64')).mimeType,type);
 assert.equal(imageSize(bytes.toString('base64')),bytes.length);
}
assert.throws(()=>imageDetails(Buffer.from('not an image').toString('base64')));
const app=fs.readFileSync(require.resolve('../App.js'),'utf8');
const edit=app.slice(app.indexOf(' async function editProfilePhoto(){'),app.indexOf(' async function changeAccessPin()'));
async function scenario({cancel=false,networkError=false,size=0,switched=false}={}) {
 const writes=[],requests=[],alerts=[],busyStates=[],photos=[];
 const context={busy:false,driver:{id:'driver-1'},token:'session',
  currentTokenRef:{current:switched?'other':'session'},
  photoStorageId:()=> 'driver-1',photoUriKey:()=> 'photo:driver-1',
  setBusy:v=>busyStates.push(v),
  DocumentPicker:{getDocumentAsync:async(options)=>{assert.equal(options.type,'image/*');return cancel?{canceled:true,assets:null}:{canceled:false,assets:[{uri:'file:///cache/image.jpg',size}]}}},
  fileToBase64:async()=>({base64:'/9j/AAAA'}),imageSize,imageDetails,Paths:{document:'file:///documents/'},
  ExpoFile:class {constructor(path,name){this.uri=path+name;this.exists=false}create(){}write(data,options){assert.equal(options.encoding,'base64');writes.push(data);this.exists=true}},
  AsyncStorage:{setItem:async(key,uri)=>writes.push({key,uri})},
  setLocalProfilePhoto:uri=>photos.push(uri),setDriver:()=>{},
  request:async(url,options)=>{requests.push({url,options});if(networkError)throw Error('Network request failed');return{driver:{id:'driver-1'}}},
  Alert:{alert:(...args)=>alerts.push(args)},console:{warn:()=>{}},Date};
 vm.createContext(context);vm.runInContext(edit,context);await context.editProfilePhoto();
 return{writes,requests,alerts,busyStates,photos};
}
(async()=>{
 const success=await scenario();
 assert.equal(success.requests[0].url,'/api/driver/profile-photo');
 assert.equal(success.requests[0].options.queueWhenOffline,false);
 assert.equal(JSON.parse(success.requests[0].options.body).photo.mimeType,'image/jpeg');
 assert.equal(success.photos.length,1);
 assert.match(success.photos[0],/documents\/tomas-motorista-perfil-driver-1-\d+\.jpg$/);
 assert.equal(success.alerts[0][0],'Fotografia atualizada');
 const cancelled=await scenario({cancel:true});assert.equal(cancelled.writes.length,0);assert.equal(cancelled.alerts.length,0);assert.equal(cancelled.busyStates.at(-1),false);
 const offline=await scenario({networkError:true});assert.equal(offline.photos.length,1);assert.equal(offline.alerts[0][0],'Fotografia guardada no telefone');
 const large=await scenario({size:6*1024*1024});assert.equal(large.writes.length,0);assert.equal(large.requests.length,0);assert.equal(large.alerts[0][0],'Editar foto');
 const switched=await scenario({switched:true});assert.equal(switched.writes.length,0);assert.equal(switched.requests.length,0);
 console.log('OK: URLs, autorização, formatos, gravação, envio, cancelamento, limite, erro de rede e troca de conta.');
})().catch(e=>{console.error(e);process.exitCode=1});
