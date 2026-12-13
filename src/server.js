import { createApp } from './app.js';
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8787),token=process.env.ZEVECTRA_API_TOKEN||'';
if(!['127.0.0.1','::1','localhost'].includes(host)&&!token)throw new Error('Token required for external binding');
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid port');
const server=createApp({token,stateFile:process.env.ZEVECTRA_STATE_FILE||undefined,pools:process.env.ZEVECTRA_POOLS_JSON?JSON.parse(process.env.ZEVECTRA_POOLS_JSON):undefined});server.listen(port,host,()=>console.log('Simulation API listening on '+host+':'+port));
for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>server.close(()=>process.exit(0)));
