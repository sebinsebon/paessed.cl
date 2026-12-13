import { createLearningState } from "./engine.ts";
import { DIAGNOSTIC_DRAFT } from "./repository.ts";
import { createLocalId, createAccountLearningState, enqueueOperation, getSyncOwner, notifyLocalChange, openLocalDatabase } from "../sync/local.ts";

export type SavedDefaultExamSession = {id:string;index:number;answers:Record<string,string>;completedAt?:string;assisted?:string[];evidenceDelivered?:boolean};
const DB="paessed-learning";
function open():Promise<IDBDatabase>{ return openLocalDatabase(); }
function stores(write = false, owner: string | null = getSyncOwner()): string[] { return write && owner ? ["exam-sessions", "outbox", "meta"] : ["exam-sessions"]; }
function queue(tx:IDBTransaction,id:string,value:SavedDefaultExamSession,owner:string|null) { if (owner) enqueueOperation(tx,{type:"session",mode:"exam",sourceId:`default:${id}`,session:value}); }
export function validateExamSessions(value:unknown):Record<string,SavedDefaultExamSession>{
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Las sesiones del respaldo son inválidas.");
  const result:Record<string,SavedDefaultExamSession>={};
  for(const [key,v]of Object.entries(value)){
    const s=v as SavedDefaultExamSession;
    if(!/^m1-(invierno|regular|pdt)-\d{4}$/.test(key)||!s||typeof s.id!=="string"||!s.id||!Number.isInteger(s.index)||s.index<0||s.index>=65||!s.answers||typeof s.answers!=="object"||Array.isArray(s.answers)||Object.entries(s.answers).some(([id,a])=>!/^demre:[a-f\d]{64}:([1-9]|[1-5]\d|6[0-5])$/.test(id)||typeof a!=="string"||! /^[A-E]$/.test(a))||(s.completedAt!==undefined&&(!Number.isFinite(Date.parse(s.completedAt))))||(s.assisted!==undefined&&(!Array.isArray(s.assisted)||!s.assisted.every(id=>typeof id==="string"&&/^demre:[a-f\d]{64}:\d+$/.test(id)))))throw new Error("El respaldo contiene un ensayo inválido.");
    if(s.evidenceDelivered!==undefined&&typeof s.evidenceDelivered!=="boolean")throw new Error("Estado de entrega inválido.");
    result[key]=structuredClone(s);
  }return result;
}
export async function readExamSession(id:string):Promise<SavedDefaultExamSession>{
  const owner=getSyncOwner(),db=await openLocalDatabase(owner);return new Promise((resolve,reject)=>{
    const tx=db.transaction(stores(true,owner),"readwrite");const store=tx.objectStore("exam-sessions");const request=store.get(id);let value:SavedDefaultExamSession;
    request.onsuccess=()=>{try{value=request.result??{id:createLocalId(),index:0,answers:{}};validateExamSessions({[id]:value});if(!request.result){store.put(value,id);queue(tx,id,value,owner);}}catch(e){tx.abort();reject(e);}};
    tx.oncomplete=()=>{resolve(value!);};tx.onerror=()=>{reject(tx.error);};tx.onabort=()=>{reject(tx.error??new Error("No se pudo cargar el ensayo."));};
  });
}
export async function saveExamSession(id:string,value:SavedDefaultExamSession,change?:{questionId:string;answer:string}):Promise<SavedDefaultExamSession>{
  validateExamSessions({[id]:value});const owner=getSyncOwner(),db=await openLocalDatabase(owner);return new Promise((resolve,reject)=>{
    const tx=db.transaction(stores(true,owner),"readwrite");const store=tx.objectStore("exam-sessions");const request=store.get(id);
    let result=value;
    request.onsuccess=()=>{try{const old=request.result as SavedDefaultExamSession|undefined;if(old?.completedAt){result={...old,evidenceDelivered:old.evidenceDelivered||value.evidenceDelivered};store.put(result,id);queue(tx,id,result,owner);return;}const merged=old?{...old.answers}:{...value.answers};if(change){if(change.answer)merged[change.questionId]=change.answer;else delete merged[change.questionId];}result={...value,answers:merged};validateExamSessions({[id]:result});store.put(result,id);queue(tx,id,result,owner);}catch(e){tx.abort();reject(e);}};
    tx.oncomplete=()=>{window.dispatchEvent(new Event("paessed-learning-change"));notifyLocalChange();resolve(result);};tx.onerror=tx.onabort=()=>{reject(tx.error??new Error("No se pudo guardar el ensayo."));};
  });
}
export async function listExamSessions():Promise<Record<string,SavedDefaultExamSession>>{
  const owner=getSyncOwner(),db=await openLocalDatabase(owner);return new Promise((resolve,reject)=>{
    const tx=db.transaction("exam-sessions","readonly");const store=tx.objectStore("exam-sessions");const values=store.getAll();const keys=store.getAllKeys();
    tx.oncomplete=()=>{try{resolve(validateExamSessions(Object.fromEntries(keys.result.map((key,i)=>[String(key),values.result[i]]))));}catch(e){reject(e);}};tx.onerror=()=>{reject(tx.error);};
  });
}
export async function restoreExamSessions(value:unknown):Promise<void>{
  const records=validateExamSessions(value);const owner=getSyncOwner(),db=await openLocalDatabase(owner);return new Promise((resolve,reject)=>{
    const tx=db.transaction(stores(true,owner),"readwrite");const store=tx.objectStore("exam-sessions");
    let failure:unknown;
    for(const [key,value]of Object.entries(records)){const request=store.get(key);request.onsuccess=()=>{const old=request.result as SavedDefaultExamSession|undefined;if(old&&old.id!==value.id&&Object.keys(old.answers).length){failure=new Error("El respaldo incluye otra sesión de este ensayo. Conserva el progreso actual antes de restaurarla.");tx.abort();return;}if(!old?.completedAt){const merged=old&&old.id===value.id?{...value,answers:{...value.answers,...old.answers}}:value;store.put(merged,key);queue(tx,key,merged,owner);}};}
    tx.oncomplete=()=>{resolve();};tx.onerror=tx.onabort=()=>{reject(failure??tx.error);};
  });
}
export async function clearLearningState():Promise<void>{
  const owner=getSyncOwner(), db=await openLocalDatabase(owner);return new Promise((resolve,reject)=>{const tx=db.transaction(owner?["state","exam-sessions","playground-sessions","saved-questions","outbox","meta"]:["state","exam-sessions"],"readwrite");tx.objectStore("state").put(owner?createAccountLearningState(owner):createLearningState(),"current");tx.objectStore("state").delete(DIAGNOSTIC_DRAFT);tx.objectStore("exam-sessions").clear();if(owner){tx.objectStore("playground-sessions").clear();tx.objectStore("saved-questions").clear();enqueueOperation(tx,{type:"reset"});}tx.oncomplete=()=>{window.dispatchEvent(new Event("paessed-learning-change"));notifyLocalChange();const channel=new BroadcastChannel(owner?`paessed-account-${owner}-v3`:"paessed-learning");channel.postMessage("changed");channel.close();resolve();};tx.onerror=()=>{reject(tx.error);};});
}
