import React,{useEffect,useRef,useState} from 'react';
import {StyleSheet,Text,TouchableOpacity,View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {WebView} from 'react-native-webview';

export const GPS_TOMAS_MAP_MODES=[
  {key:'streets',icon:'≡',label:'Ruas'},
  {key:'satellite',icon:'▦',label:'Satélite'},
  {key:'hybrid',icon:'◫',label:'Híbrido'},
  {key:'night',icon:'◐',label:'Noturno'},
];

const MODE_KEY='@gps_tomas_pro_map_mode';
const validMode=value=>GPS_TOMAS_MAP_MODES.some(item=>item.key===value);

export function formatGpsDistance(metres){
  const value=Number(metres);
  if(!Number.isFinite(value)||value<0)return '';
  if(value<1000)return `${Math.max(10,Math.round(value/10)*10)} m`;
  return `${(value/1000).toFixed(value<10000?1:0)} km`;
}

export function buildGpsTomasProHtml(mapMode='hybrid',role='client',compact=false,settings={}){
  const mode=validMode(mapMode)?mapMode:'hybrid';
  const safeRole=role==='driver'?'driver':'client';
  const routeRefreshMs=Math.max(10000,Math.min(120000,Number(settings.routeRefreshSeconds||15)*1000));
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><style>
html,body,#map{height:100%;margin:0;background:${mode==='night'?'#111820':'#e8f0eb'};touch-action:none;overflow:hidden}.leaflet-control-attribution{font:8px Arial;background:rgba(255,255,255,.78)!important;max-width:72%;white-space:nowrap;overflow:hidden}.leaflet-control-zoom{margin-top:${compact?8:58}px!important}.gps-driver{width:28px;height:28px;border:4px solid #fff;border-radius:50%;background:#087d49;box-shadow:0 3px 12px #001d12aa;position:relative;display:flex;align-items:center;justify-content:center}.gps-driver:before{content:'▲';color:#fff;font:900 13px Arial;transform:translateY(-1px)}.gps-driver:after{content:'';position:absolute;inset:-11px;border:2px solid rgba(8,125,73,.38);border-radius:50%;animation:pulse 1.5s infinite}.gps-client{width:25px;height:25px;border:4px solid #fff;border-radius:50% 50% 50% 0;background:#e9334a;box-shadow:0 3px 11px #3a0008aa;transform:rotate(-45deg)}.gps-client:after{content:'';position:absolute;width:7px;height:7px;left:5px;top:5px;background:#fff;border-radius:50%}.gps-turn{width:18px;height:18px;border:3px solid #fff;border-radius:50%;background:#f4b400;box-shadow:0 2px 8px #3a2500aa}.gps-center{position:absolute;z-index:999;right:10px;bottom:${compact?10:78}px;width:${compact?38:48}px;height:${compact?38:48}px;border:2px solid #fff;border-radius:50%;background:#20262bee;color:#74b8ff;font:900 ${compact?20:25}px Arial;box-shadow:0 3px 12px #0007}.gps-loading{position:absolute;z-index:998;left:10px;bottom:${compact?10:80}px;background:#102c22e8;color:#fff;border-radius:14px;padding:7px 10px;font:800 10px Arial;box-shadow:0 2px 8px #0005;pointer-events:none;max-width:65%}@keyframes pulse{0%{transform:scale(.55);opacity:1}100%{transform:scale(1.9);opacity:0}}</style></head><body><div id="map"></div><div id="loading" class="gps-loading">GPS TOMÁS PRO · a preparar rota…</div><button id="center" class="gps-center" type="button" aria-label="Centralizar mapa">➤</button><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>(function(){
var ROLE=${JSON.stringify(safeRole)},MODE=${JSON.stringify(mode)},COMPACT=${compact?'true':'false'},ROUTE_REFRESH_MS=${routeRefreshMs};
var map,driver,client,routeLine,routeBorder,trailLine,fallbackLine,turnMarker,lastDriver=null,lastClient=null,routeTimer=null,routeKey='',requestNumber=0,manualUntil=0,firstFit=true,lastRouteAt=0;
function post(value){try{if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(value))}catch(e){}}
function driverIcon(heading){var angle=isFinite(heading)?Number(heading):0;return L.divIcon({className:'',html:'<div class="gps-driver" style="transform:rotate('+angle+'deg)"></div>',iconSize:[36,36],iconAnchor:[18,18]})}
function clientIcon(){return L.divIcon({className:'',html:'<div class="gps-client"></div>',iconSize:[33,33],iconAnchor:[16,28]})}
function turnIcon(){return L.divIcon({className:'',html:'<div class="gps-turn"></div>',iconSize:[24,24],iconAnchor:[12,12]})}
function addTiles(){var layer;if(MODE==='streets'){layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,keepBuffer:4,attribution:'© OpenStreetMap'}).addTo(map)}else if(MODE==='night'){layer=L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{subdomains:'abcd',maxZoom:20,keepBuffer:4,attribution:'© OpenStreetMap © CARTO'}).addTo(map)}else{layer=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,keepBuffer:4,attribution:'Imagens © Esri, Maxar e comunidade GIS'}).addTo(map);if(MODE==='hybrid')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Reference_Overlay/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,keepBuffer:4,pane:'overlayPane',attribution:'Nomes e limites © Esri'}).addTo(map)}return layer}
function init(){if(map||!window.L)return;map=L.map('map',{zoomControl:!COMPACT,attributionControl:!COMPACT,dragging:true,touchZoom:true,doubleClickZoom:true,scrollWheelZoom:true,inertia:true,zoomAnimation:true,preferCanvas:true}).setView([-8.84,13.23],13);addTiles();map.on('dragstart zoomstart',function(){manualUntil=Date.now()+12000});map.on('click',function(e){post({type:'pick',latitude:e.latlng.lat,longitude:e.latlng.lng})});document.getElementById('center').onclick=function(){manualUntil=0;fitRoute(true)};setTimeout(function(){map.invalidateSize(true)},120)}
function fitRoute(force){if(!map)return;if(lastDriver&&lastClient){if(force||firstFit||Date.now()>manualUntil)map.fitBounds(L.latLngBounds([lastDriver,lastClient]),{padding:[COMPACT?25:58,COMPACT?25:74],maxZoom:17,animate:true});firstFit=false}else if(lastDriver&&(force||Date.now()>manualUntil))map.flyTo(lastDriver,Math.max(map.getZoom(),16),{animate:true,duration:.65});else if(lastClient&&(force||Date.now()>manualUntil))map.flyTo(lastClient,Math.max(map.getZoom(),16),{animate:true,duration:.65})}
function animate(marker,from,to){if(!from){marker.setLatLng(to);return}var started=performance.now();function frame(t){var k=Math.min(1,(t-started)/900),e=1-Math.pow(1-k,3);marker.setLatLng([from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e]);if(k<1)requestAnimationFrame(frame)}requestAnimationFrame(frame)}
function instruction(m){if(!m)return 'Continue em frente';var type=String(m.type||''),modifier=String(m.modifier||'');if(type==='arrive')return 'Chegou ao destino';if(type==='roundabout'||type==='rotary')return 'Entre na rotunda'+(m.exit?' e use a '+m.exit+'.ª saída':'');if(type==='merge')return modifier.indexOf('left')>=0?'Entre à esquerda':'Entre à direita';if(type==='on ramp'||type==='off ramp')return 'Use a rampa '+(modifier.indexOf('left')>=0?'à esquerda':'à direita');if(modifier.indexOf('uturn')>=0)return 'Faça inversão de marcha';if(modifier.indexOf('sharp left')>=0)return 'Vire acentuadamente à esquerda';if(modifier.indexOf('sharp right')>=0)return 'Vire acentuadamente à direita';if(modifier.indexOf('slight left')>=0)return 'Mantenha-se ligeiramente à esquerda';if(modifier.indexOf('slight right')>=0)return 'Mantenha-se ligeiramente à direita';if(modifier.indexOf('left')>=0)return 'Vire à esquerda';if(modifier.indexOf('right')>=0)return 'Vire à direita';return type==='depart'?'Inicie a rota':'Continue em frente'}
function clock(seconds){try{return new Date(Date.now()+seconds*1000).toLocaleTimeString('pt-AO',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function showRoute(points,a,b){if(routeBorder)routeBorder.setLatLngs(points);else routeBorder=L.polyline(points,{color:MODE==='night'?'#06130d':'#ffffff',weight:10,opacity:.86,lineCap:'round',lineJoin:'round'}).addTo(map);if(routeLine)routeLine.setLatLngs(points);else routeLine=L.polyline(points,{color:'#18b96b',weight:6,opacity:1,lineCap:'round',lineJoin:'round'}).addTo(map);if(fallbackLine){map.removeLayer(fallbackLine);fallbackLine=null}if(firstFit)fitRoute(false)}
function routeFallback(a,b){var R=6371000,rad=function(v){return v*Math.PI/180},dlat=rad(b[0]-a[0]),dlon=rad(b[1]-a[1]),h=Math.sin(dlat/2)*Math.sin(dlat/2)+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dlon/2)*Math.sin(dlon/2),metres=2*R*Math.asin(Math.min(1,Math.sqrt(h))),seconds=Math.max(60,metres/7);if(!fallbackLine)fallbackLine=L.polyline([a,b],{color:'#18b96b',weight:5,opacity:.78,dashArray:'9 7'}).addTo(map);document.getElementById('loading').style.display='none';post({type:'route',source:'estimate',km:metres/1000,min:Math.max(1,Math.round(seconds/60)),eta:clock(seconds),remainingMeters:metres,nextTurnMeters:metres,instruction:'Continue até ao destino'})}
function requestRoute(a,b){var key=a[0].toFixed(4)+','+a[1].toFixed(4)+'>'+b[0].toFixed(5)+','+b[1].toFixed(5);if(key===routeKey)return;clearTimeout(routeTimer);var delay=Math.max(300,ROUTE_REFRESH_MS-(Date.now()-lastRouteAt));routeTimer=setTimeout(async function(){routeKey=key;lastRouteAt=Date.now();var current=++requestNumber;document.getElementById('loading').style.display='block';try{var url='https://router.project-osrm.org/route/v1/driving/'+a[1]+','+a[0]+';'+b[1]+','+b[0]+'?overview=full&geometries=geojson&steps=true';var response=await fetch(url);if(!response.ok)throw new Error('route');var json=await response.json(),route=json&&json.routes&&json.routes[0];if(current!==requestNumber)return;if(!route||!route.geometry)throw new Error('route');var points=route.geometry.coordinates.map(function(point){return[point[1],point[0]]});showRoute(points,a,b);var steps=route.legs&&route.legs[0]&&route.legs[0].steps||[],currentStep=steps[0]||{},nextStep=steps[1]||currentStep,maneuver=nextStep.maneuver||currentStep.maneuver||{},nextDistance=Math.max(0,Number(currentStep.distance||0));if(turnMarker&&maneuver.location)turnMarker.setLatLng([maneuver.location[1],maneuver.location[0]]);else if(maneuver.location)turnMarker=L.marker([maneuver.location[1],maneuver.location[0]],{icon:turnIcon(),zIndexOffset:850}).addTo(map);document.getElementById('loading').style.display='none';post({type:'route',source:'road',km:Number(route.distance||0)/1000,min:Math.max(1,Math.round(Number(route.duration||0)/60)),eta:clock(Number(route.duration||0)),remainingMeters:Number(route.distance||0),nextTurnMeters:nextDistance,instruction:instruction(maneuver),road:String(nextStep.name||currentStep.name||'')})}catch(e){if(current===requestNumber)routeFallback(a,b)}},delay)}
window.centerTomasMap=function(){manualUntil=0;fitRoute(true)};
window.updateTomasMap=function(raw){try{init();var data=typeof raw==='string'?JSON.parse(raw):raw,p=null,q=null;if(data.latest&&isFinite(data.latest.latitude)&&isFinite(data.latest.longitude)){p=[+data.latest.latitude,+data.latest.longitude];var from=lastDriver&&lastDriver.slice();if(!driver)driver=L.marker(p,{icon:driverIcon(data.latest.heading),zIndexOffset:1000}).addTo(map).bindPopup('<b>Motorista TOMÁS</b><br>Posição em tempo real');else{driver.setIcon(driverIcon(data.latest.heading));animate(driver,from,p)}lastDriver=p}if(data.destination&&isFinite(data.destination.latitude)&&isFinite(data.destination.longitude)){q=[+data.destination.latitude,+data.destination.longitude];if(!client)client=L.marker(q,{icon:clientIcon(),zIndexOffset:900}).addTo(map).bindPopup('<b>Cliente</b><br>Destino da entrega');else client.setLatLng(q);lastClient=q}if(Array.isArray(data.trail)&&data.trail.length>1){var trail=data.trail.filter(function(point){return isFinite(point.latitude)&&isFinite(point.longitude)}).map(function(point){return[+point.latitude,+point.longitude]});if(trailLine)trailLine.setLatLngs(trail);else trailLine=L.polyline(trail,{color:'#46d58a',weight:3,opacity:.48,dashArray:'4 6'}).addTo(map)}if(p&&q)requestRoute(p,q);else{document.getElementById('loading').innerHTML=p?'GPS ativo · aguardando destino':'Aguardando posição GPS';if(p&&Date.now()>manualUntil)map.panTo(p,{animate:true,duration:.7});else if(q&&Date.now()>manualUntil)map.setView(q,16)}if(firstFit&&(p||q))fitRoute(false);setTimeout(function(){map.invalidateSize(true)},60)}catch(e){document.getElementById('loading').innerHTML='Não foi possível atualizar o mapa'}};
document.addEventListener('DOMContentLoaded',init);setTimeout(init,250)})();</script></body></html>`;
}

export default function GpsTomasProMap({latest,destination,trail=[],height=300,onPick,onRouteInfo,fullScreen=false,role='client',configUrl=''}){
  const ref=useRef(null);
  const [mapMode,setMapMode]=useState('hybrid');
  const [routeInfo,setRouteInfo]=useState(null);
  const [settings,setSettings]=useState({enabled:true,defaultMapMode:'hybrid',enabledMapModes:GPS_TOMAS_MAP_MODES.map(item=>item.key),showEstimatedArrival:true,showTurnInstructions:true});
  const compact=height<180;
  const availableModes=GPS_TOMAS_MAP_MODES.filter(item=>settings.enabledMapModes.includes(item.key));
  const payload={latest:latest||null,destination:destination||null,trail:Array.isArray(trail)?trail:[]};

  useEffect(()=>{let active=true;AsyncStorage.getItem(MODE_KEY).then(value=>{if(active&&validMode(value))setMapMode(value)}).catch(()=>{});return()=>{active=false}},[]);
  useEffect(()=>{let active=true;if(configUrl)fetch(configUrl).then(response=>response.ok?response.json():null).then(async value=>{if(!active||!value||!Array.isArray(value.enabledMapModes))return;const enabled=value.enabledMapModes.filter(validMode);setSettings(current=>({...current,...value,enabledMapModes:enabled}));const stored=await AsyncStorage.getItem(MODE_KEY).catch(()=>null);if(active&&(!validMode(stored)||!enabled.includes(stored)))setMapMode(enabled.includes(value.defaultMapMode)?value.defaultMapMode:(enabled[0]||'streets'))}).catch(()=>{});return()=>{active=false}},[configUrl]);
  useEffect(()=>{if(!settings.enabledMapModes.includes(mapMode)){const next=settings.enabledMapModes.includes(settings.defaultMapMode)?settings.defaultMapMode:(settings.enabledMapModes[0]||'streets');setMapMode(next)}},[settings.enabledMapModes.join('|'),settings.defaultMapMode,mapMode]);
  const inject=()=>{try{ref.current?.injectJavaScript(`window.updateTomasMap(${JSON.stringify(JSON.stringify(payload))});true;`)}catch(_){}}
  useEffect(()=>{inject()},[latest?.latitude,latest?.longitude,latest?.heading,destination?.latitude,destination?.longitude,trail?.length,mapMode]);
  const chooseMode=value=>{setMapMode(value);AsyncStorage.setItem(MODE_KEY,value).catch(()=>{})};
  const frameStyle=fullScreen?styles.fullFrame:[styles.frame,{height,minHeight:height}];
  const webStyle=fullScreen?styles.fullWeb:{height,minHeight:height,width:'100%',backgroundColor:'#18231c'};
  const handleMessage=event=>{try{const message=JSON.parse(event.nativeEvent.data||'{}');if(message.type==='route'){setRouteInfo(message);onRouteInfo?.(message)}else if(message.type==='pick'&&onPick)onPick({latitude:Number(message.latitude),longitude:Number(message.longitude)})}catch(_){}};
  const primary=routeInfo?(role==='driver'&&settings.showTurnInstructions?`${formatGpsDistance(routeInfo.nextTurnMeters)} · ${routeInfo.instruction||'Continue em frente'}`:`Destino a ${Number(routeInfo.km||0).toFixed(1)} km`):'';
  const secondary=routeInfo&&settings.showEstimatedArrival?`${routeInfo.min} min restantes${routeInfo.eta?` · chegada ${routeInfo.eta}`:''}`:'';

  if(settings.enabled===false)return <View style={[frameStyle,styles.disabled]}><Text style={styles.disabledTitle}>GPS TOMÁS PRO</Text><Text style={styles.disabledText}>O rastreamento está temporariamente pausado pela loja.</Text></View>;

  return <View style={frameStyle}>
    <WebView key={`${mapMode}-${compact?'compact':'full'}-${settings.routeRefreshSeconds||15}`} ref={ref} originWhitelist={['*']} onShouldStartLoadWithRequest={request=>request.url==='about:blank'||request.url.startsWith('data:text/html')} source={{html:buildGpsTomasProHtml(mapMode,role,compact,settings)}} style={webStyle} javaScriptEnabled domStorageEnabled mixedContentMode="never" nestedScrollEnabled scrollEnabled={false} overScrollMode="never" androidLayerType="hardware" setSupportMultipleWindows={false} onLoadEnd={inject} onMessage={handleMessage} onError={()=>{}}/>
    {!compact?<View style={styles.modeBar}>{availableModes.map(item=><TouchableOpacity key={item.key} accessibilityLabel={`Mapa ${item.label}`} style={[styles.modeButton,mapMode===item.key&&styles.modeButtonActive]} onPress={()=>chooseMode(item.key)}><Text style={styles.modeIcon}>{item.icon}</Text><Text numberOfLines={1} style={styles.modeLabel}>{item.label}</Text></TouchableOpacity>)}</View>:null}
    {routeInfo&&!compact&&(settings.showTurnInstructions||settings.showEstimatedArrival)?<View pointerEvents="none" style={styles.routeCard}><Text numberOfLines={2} style={styles.routePrimary}>{primary}</Text>{secondary?<Text style={styles.routeSecondary}>{secondary}</Text>:null}</View>:null}
  </View>;
}

const styles=StyleSheet.create({
  frame:{width:'100%',position:'relative',overflow:'hidden',backgroundColor:'#18231c'},
  fullFrame:{flex:1,width:'100%',minHeight:0,position:'relative',overflow:'hidden',backgroundColor:'#18231c'},
  fullWeb:{flex:1,width:'100%',backgroundColor:'#18231c'},
  modeBar:{position:'absolute',top:9,left:8,right:8,zIndex:30,elevation:30,flexDirection:'row',gap:5,padding:4,borderRadius:16,backgroundColor:'rgba(29,34,38,.93)',borderWidth:1,borderColor:'rgba(255,255,255,.32)'},
  modeButton:{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:3,paddingVertical:7,paddingHorizontal:2,borderRadius:11},
  modeButtonActive:{backgroundColor:'#087d49'},
  modeIcon:{color:'#fff',fontSize:12,fontWeight:'900'},
  modeLabel:{color:'#fff',fontSize:9,fontWeight:'800'},
  routeCard:{position:'absolute',left:9,right:9,bottom:9,zIndex:29,elevation:29,borderRadius:17,paddingVertical:9,paddingHorizontal:13,backgroundColor:'rgba(14,39,30,.94)',borderWidth:1,borderColor:'rgba(111,228,167,.35)'},
  routePrimary:{color:'#fff',fontSize:12,fontWeight:'900'},
  routeSecondary:{color:'#bdeacf',fontSize:10,fontWeight:'700',marginTop:2},
  disabled:{alignItems:'center',justifyContent:'center',padding:24,backgroundColor:'#eef4f0'},
  disabledTitle:{color:'#0d603c',fontSize:16,fontWeight:'900'},
  disabledText:{color:'#53685c',fontSize:12,textAlign:'center',marginTop:5},
});
