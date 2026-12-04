const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context={locationAssignmentActive:require('../deliveryPolicy').locationAssignmentActive};vm.createContext(context);
const destination=fs.readFileSync(require.resolve('../customerLocation.js'),'utf8').replace(/export /g,'');
const inbox=fs.readFileSync(require.resolve('../locationInbox.js'),'utf8').replace(/^import .*;\n/gm,'').replace(/export /g,'');
vm.runInContext(destination+'\n'+inbox+'\nthis.rows=locationInboxRows;',context);
const list=[
 {id:'a',orderId:'100',customer:'Ana',customerLocation:{latitude:-8.84,longitude:13.23}},
 {id:'b',orderId:'101',customer:'João'},
 {id:'c',status:'Entregue',customerLocation:{latitude:0,longitude:0}},
 {id:'d',releasedAt:'2026-01-01'},
 {id:'e',driverConfirmedAt:'2026-01-01'},
 {id:'f',customerConfirmedAt:'2026-01-01',deliveryFee:100},
 {id:'g',adminDeliveryPaymentConfirmedAt:'2026-01-01',deliveryFee:100}
];
let rows=context.rows(list);
assert.equal(rows.length,3);
assert.equal(rows[0].destination.latitude,-8.84);
assert.equal(rows[1].destination,null);
assert.equal(context.rows(list,'b')[0].assignment.id,'a');
assert.equal(rows[0].number,1);assert.equal(rows[1].number,2);
rows=context.rows(list,'',{assignmentId:'b',destination:{latitude:-8.9,longitude:13.3}});
assert.equal(rows[1].destination.latitude,-8.9);
assert.equal(context.rows([]).length,0);
assert.equal(context.rows([{id:'x',mapsUrl:'https://maps.app.goo.gl/example'}])[0].destination.mapsUrl,'https://maps.app.goo.gl/example');
const app=fs.readFileSync(require.resolve('../App.js'),'utf8');
const waiting=app.slice(app.indexOf(' function openLocationWaiting('),app.indexOf(' async function openInboxLocation('));
assert.ok(waiting.includes('setLocationInboxOpen(true)'));
assert.ok(!waiting.includes('setGpsExpanded'));
assert.ok(!waiting.includes('startGpsTracking'));
assert.ok(app.includes('onPress={()=>openInboxLocation(assignment)}'));
const preview=app.slice(app.indexOf(' async function openLocationAssignment('),app.indexOf(' function backToLocations('));
assert.ok(!preview.includes('startGpsTracking'));
assert.ok(app.includes('onPress={beginSelectedRoute}'));
assert.ok(app.includes('Voltar às localizações dos clientes'));
assert.ok(app.includes('Abrir no Google Maps (opcional)'));
console.log('OK: caixa antes do GPS, rotas pendentes, localização recebida, troca de rota, link Maps e exclusão de rotas encerradas.');
