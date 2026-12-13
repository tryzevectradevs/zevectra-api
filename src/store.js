import {readFileSync,writeFileSync,renameSync,unlinkSync,openSync,fsyncSync,closeSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {LiquidityEngine} from 'zevectra-core';
export function loadEngine(path,pools=[{id:'demo',capacity:'1000000'}]){
 if(path){try{return LiquidityEngine.restore(JSON.parse(readFileSync(path,'utf8')));}catch(e){if(e.code!=='ENOENT')throw e;}}
 if(!Array.isArray(pools)||pools.length<1||pools.length>100)throw new Error('expected 1..100 pools');
 const engine=new LiquidityEngine();for(const p of pools)engine.addPool(p.id,p.capacity);return engine;
}
export function persist(path,engine){
 if(!path)return;
 const tmp=path+'.'+randomUUID()+'.tmp';
 try{
  writeFileSync(tmp,JSON.stringify(engine.snapshot())+'\n',{mode:0o600,flag:'wx'});
  const fd=openSync(tmp,'r+');try{fsyncSync(fd);}finally{closeSync(fd);}
  renameSync(tmp,path);
 }finally{try{unlinkSync(tmp);}catch(e){if(e.code!=='ENOENT')throw e;}}
}
