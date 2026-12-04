// One command to play with friends:  npm run share
// Starts the game server, opens a localtunnel with a fixed name, restarts the tunnel if it drops,
// and prints the link + the "tunnel password" friends must type the first time.
'use strict';
const {spawn}=require('child_process'),https=require('https'),http=require('http');
const PORT=+process.env.PORT||3000,NAME=process.env.NAME||'pecora-omosessuale';
const npx=process.platform==='win32'?'npx.cmd':'npx';

const srv=spawn(process.execPath,[__dirname+'/server.js'],{stdio:'inherit',env:{...process.env,PORT:String(PORT)}});
srv.on('exit',c=>{console.log('Game server stopped ('+c+').');process.exit(c||0)});

function password(){https.get('https://loca.lt/mytunnelpassword',r=>{let d='';r.on('data',x=>d+=x);r.on('end',()=>{
  console.log('\n  Tunnel password for friends (first visit only): '+d.trim()+'\n')})}).on('error',()=>{})}

let tries=0;
function tunnel(){
  tries++;
  const lt=spawn(npx,['-y','localtunnel','--port',String(PORT),'--local-host','127.0.0.1','--subdomain',NAME],{env:process.env});
  lt.stdout.on('data',d=>{const s=String(d),m=s.match(/https?:\/\/\S+/);
    if(m){tries=0;console.log('\n  ================================================');
      console.log('  SEND THIS LINK TO YOUR FRIENDS:  '+m[0]);
      if(!m[0].includes(NAME))console.log('  ("'+NAME+'" was taken, got a random name instead)');
      console.log('  ================================================');password()}
    else process.stdout.write(s)});
  lt.stderr.on('data',d=>process.stderr.write('[tunnel] '+d));
  lt.on('exit',()=>{const w=Math.min(30,3*tries);console.log('[tunnel] dropped, reconnecting in '+w+'s...');setTimeout(tunnel,w*1000)});
}
// wait until the game server answers, then open the tunnel
(function wait(n){http.get('http://127.0.0.1:'+PORT+'/status',r=>{r.resume();tunnel()}).on('error',()=>n>0?setTimeout(()=>wait(n-1),300):tunnel())})(30);
process.on('SIGINT',()=>{srv.kill();process.exit(0)});
