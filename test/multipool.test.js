import test from 'node:test';import assert from 'node:assert/strict';import {createApp} from '../src/app.js';
test('configured pool inventory and independent reservations',async t=>{
 const s=createApp({pools:[{id:'demo',capacity:'100'},{id:'alt',capacity:'200'}]});await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>s.close(r)));
 const base='http://127.0.0.1:'+s.address().port;const read=async path=>(await fetch(base+path)).json();
 const response=await fetch(base+'/v1/reservations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({poolId:'alt',amount:'20',ttl:60})});
 assert.equal(response.status,201);assert.equal((await read('/v1/pools/alt')).available,'180');assert.equal((await read('/v1/pools/demo')).available,'100');assert.equal((await read('/v1/pools')).pools.length,2);
});
