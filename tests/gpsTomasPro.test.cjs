const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const map=fs.readFileSync(path.join(__dirname,'..','GpsTomasProMap.js'),'utf8');
const app=fs.readFileSync(path.join(__dirname,'..','App.js'),'utf8');

test('app motorista usa o GPS TOMÁS PRO com maximizar e minimizar',()=>{
  assert.match(app,/GpsTomasProMap/);
  assert.match(app,/role="driver"/);
  assert.match(app,/gpsExpanded/);
  assert.match(app,/Minimizar GPS/);
});

test('motorista possui os quatro modos cartográficos',()=>{
  for(const mode of ['streets','satellite','hybrid','night'])assert.match(map,new RegExp(`key:'${mode}'`));
});

test('navegação apresenta próxima manobra, rota viária e chegada',()=>{
  assert.match(map,/steps=true/);
  assert.match(map,/Vire à esquerda/);
  assert.match(map,/Vire à direita/);
  assert.match(map,/nextTurnMeters/);
  assert.match(map,/routeRefreshSeconds/);
});

test('frequência do GPS é carregada da configuração administrativa',()=>{
  assert.match(app,/locationIntervalSeconds/);
  assert.match(app,/gps-tomas-pro\/config/);
});
