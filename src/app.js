import { createServer } from 'node:http';
import { timingSafeEqual,createHash } from 'node:crypto';
import { LiquidityEngine } from 'zevectra-core';
import {loadEngine,persist} from './store.js';
const hash=s=>createHash('sha256').update(s).digest();
function send(res,status,data){res.writeHead(status,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data));}
async function body(req){let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>8192)throw new Error('body too large');chunks.push(chunk);}if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw new Error('expected application/json');const v=JSON.parse(Buffer.concat(chunks).toString());if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('expected object');return v;}
export function createApp({token='',engine,stateFile,pools}={}){
  if(engine&&stateFile)throw new Error('provide engine or stateFile, not both');
  if(engine){if(engine.listPools().length===0)engine.addPool('demo','1000000');}else engine=loadEngine(stateFile,pools);
  function mutate(fn){
    if(!stateFile)return fn();
    const before=engine.snapshot();
    const result=fn();
    try{persist(stateFile,engine);}catch{engine=LiquidityEngine.restore(before);const e=new Error('state persistence failed');e.status=503;throw e;}
    return result;
  }
  return createServer({requestTimeout:10000,headersTimeout:5000},async(req,res)=>{
    try{
      const path=new URL(req.url,'http://localhost').pathname,m=req.method;
      if(m==='GET'&&path==='/health')return send(res,200,{ok:true,mode:'simulation'});
      if(token&&!timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+token)))return send(res,401,{error:'unauthorized'});
      if(m==='GET'&&path==='/v1/pools')return send(res,200,{pools:engine.listPools(),mode:'simulation'});
      const poolRoute=path.match(/^\/v1\/pools\/([a-zA-Z0-9._:-]{1,100})$/);
      if(m==='GET'&&poolRoute)return send(res,200,{...engine.capacity(poolRoute[1]),mode:'simulation'});
      if(m==='POST'&&(path==='/v1/quote'||path==='/v1/reservations')){
        const {poolId,amount,ttl}=await body(req);const input={poolId,amount,ttl};
        if(path.endsWith('quote'))return send(res,200,engine.quote(input));
        const idempotencyKey=req.headers['idempotency-key'];
        return send(res,201,mutate(()=>engine.reserve(input,{idempotencyKey})));
      }
      const match=path.match(/^\/v1\/reservations\/([a-zA-Z0-9-]+)(?:\/(release|settle))?$/);
      if(match){const [,id,action]=match;if(m==='GET'&&!action)return send(res,200,engine.get(id));if(m==='POST'&&action)return send(res,200,mutate(()=>engine[action](id)));}
      return send(res,404,{error:'not found'});
    }catch(e){if(!res.headersSent)send(res,e.status===503?503:e.message==='idempotency key conflict'?409:400,{error:e instanceof Error?e.message:'invalid request'});}
  });
}
