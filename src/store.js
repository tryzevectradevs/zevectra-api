import {readFileSync,writeFileSync,renameSync,unlinkSync,openSync,fsyncSync,closeSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {LiquidityEngine} from 'zevectra-core';
export function loadEngine(path){
 if(path){try{return LiquidityEngine.restore(JSON.parse(readFileSync(path,'utf8')));}catch(e){if(e.code!=='ENOENT')throw e;}}
 const engine=new LiquidityEngine();engine.addPool('demo','1000000');return engine;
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
