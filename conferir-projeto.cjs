const {name}=require('./package.json'),config=require('./app.json').expo;
if(name!=='tomas-agostinho-driver'||config.android?.package!=='ao.tomas.agostinho.driver'){
 console.error('Esta pasta não contém o projeto do motorista. Abra driver-mobile.');process.exit(1);
}
console.log('Projeto confirmado: '+config.name+' | '+config.slug+' | Expo Go na porta 8082');
