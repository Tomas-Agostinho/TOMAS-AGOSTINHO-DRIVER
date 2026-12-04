require('./conferir-projeto.cjs');
const path=require('node:path'),{spawn}=require('node:child_process');
const cli=path.join(path.dirname(require.resolve('expo/package.json')),'bin','cli');
// A ligação por QR não precisa do anúncio experimental de rede Bonjour.
const child=spawn(process.execPath,[cli,'start','--go','--port','8082',...process.argv.slice(2)],{
 cwd:__dirname,stdio:'inherit',env:{...process.env,EXPO_UNSTABLE_BONJOUR:'0'}
});
child.on('error',e=>{console.error(e.message);process.exitCode=1});
child.on('exit',code=>{process.exitCode=code??1});
