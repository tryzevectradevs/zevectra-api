import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createApp} from '../src/app.js';
test('HTTP reservation retries survive restart',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'zevectra-'));const stateFile=join(dir,'state.json');let s;
 t.after(async()=>{if(s?.listening)await new Promise(r=>s.close(r));rmSync(dir,{recursive:true,force:true});});
 async function start(){s=createApp({stateFile});await new Promise(r=>s.listen(0,'127.0.0.1',r));return 'http://127.0.0.1:'+s.address().port;}
 const input={poolId:'demo',amount:'50',ttl:600};const headers={'content-type':'application/json','idempotency-key':'test-1'};
 async function post(base,data=input){return fetch(base+'/v1/reservations',{method:'POST',headers,body:JSON.stringify(data)});}
 let base=await start();const first=await post(base);assert.equal(first.status,201);const item=await first.json();
 await new Promise(r=>s.close(r));base=await start();const retry=await post(base);assert.equal((await retry.json()).id,item.id);
 assert.equal((await post(base,{...input,amount:'51'})).status,409);
 assert.equal((await(await fetch(base+'/v1/pools/demo')).json()).available,'999950');
});
