const fs=require('fs'),vm=require('vm'),a=require('node:assert/strict'),shared=require('./extension/webchat_shared.js');
const z=fs.readFileSync('addon.js','utf8'),b=fs.readFileSync('extension/background.js','utf8');
function part(s,i,j){let start=s.indexOf(i),end=s.indexOf(j,start);a(start>=0&&end>start);return s.slice(start,end)}
const ep={},Zotero={Server:{Endpoints:ep},Prefs:{get(){}}};
const ctx=vm.createContext({__esm:o=>Object.values(o)[0],Zotero,init_logging(){},init_types2(){},appLogger:console,console,URL,getWebChatTarget:()=>({}),isWebChatUrlForTarget:()=>true,getWebChatConversationId:u=>u?.split('/c/')[1],setTimeout:(fn,t)=>t>10000?setTimeout(fn,t).unref():setTimeout(fn,t),POLL_INTERVAL_MS:5,TIMEOUT_MS4:2000});
vm.runInContext(part(z,'  function getRelayBaseUrl()','  // src/webchat/client.ts')+part(z,'  function createAbortError3()','  async function sendNewChat(')+';init_relayServer();registerWebChatRelay();relaySetExtensionCapabilitiesForTests([1])',ctx);
const call=async(path,data)=>{const C=ep['/llm-for-zotero/webchat'+path];const r=await new C().init({data});return JSON.parse(r[2])};
const url=id=>'https://chatgpt.com/c/'+id;
const submit=(id,signal)=>{const r=ctx.rbSubmit({chatgpt_mode:{surface:"work",model:"GPT-6.3 Astra",effort:"xhigh"},prompt:'question '+id,target:'chatgpt',delivery_contract_version:1,expected_chat_url:id?url(id):undefined,expected_chat_id:id},signal);a(r.ok,r.error);return r.seq};
const tabs=new Map(),streams=new Map(),errors=[];
const worker=vm.createContext({shared,console,URL,activeTarget:'chatgpt',activeChatTabId:null,SUPPORTED_DELIVERY_CONTRACTS:[1],MAX_PRE_SUBMIT_RELEASES:3,debugLog(){},broadcastStatus(){},chrome:{tabs:{create:async o=>{a.equal(o.active,false);const t={...o,id:tabs.size+1};tabs.set(t.id,t);return t},get:async id=>tabs.get(id),update:async(id,o)=>{a.equal(o.autoDiscardable,false)}}},ensureTabReady:async()=>{},ensureContentScript:async()=>{},waitForTabLoad:async()=>{},publishReadyConversationState:async(id,u,{binding})=>{a.equal(tabs.get(id).url,u);a((await call('/update_turn_state',{...binding,remote_chat_url:u,turn_status:'ready'})).ok);return {chatUrl:u}},serverPost:async(p,data)=>{let r=await call(p,data);a(r.ok,r.error||r.reason);return r},submitError:async(seq,e)=>errors.push(e),streamPipeline:(id,msg)=>new Promise(r=>streams.set(msg.seq,{id,r,msg}))});
vm.runInContext(part(b,'const SITE_CONFIGS =','let activeTarget =')+part(b,'let pipelineRunning','let activeChatTabId')+part(b,'async function runPipeline(','async function submitError(')+ ';globalThis.jobs=rbRuns',worker);
const tick=()=>new Promise(r=>setTimeout(r,10));
async function start(seq){
 const p=await call('/poll_query');a.equal(p.query?.seq,seq)
 const c=await call('/claim_query',{seq});a(c.ok);a.equal(c.query.chatgpt_mode.surface,"work");a.equal(c.query.chatgpt_mode.model,"GPT-6.3 Astra");a.equal(c.query.chatgpt_mode.effort,"xhigh");const run={seq,parallel:true,attempt:1};worker.jobs.set(seq,run);
 const task=worker.runPipeline(c.query,run).finally(()=>worker.jobs.delete(seq));await tick();a.deepEqual(errors,[]);a(streams.has(seq));streams.get(seq).task=task;
}
async function finish(seq,id){
 const {id:tab,r,task}=streams.get(seq);tabs.get(tab).url=url(id);
 r({remoteChatId:id,remoteChatUrl:url(id),text:'answer '+id,runState:'done',diagnostic:{composerTextMatched:true,userTurnMatched:true,assistantTurnMatched:true,attachmentRequested:false,attachmentContractVerified:true,submittedPdfCount:0}});await task;a.deepEqual(errors,[]);
}
(async()=>{
 const x=submit('A'),y=submit('B'),z=submit('A'),w=submit(null);
 await start(x);await start(y);await start(w);a.equal(tabs.size,3);a.equal((await call('/poll_query')).query,null);
 const poll=k=>ctx.pollForResponse('',k,()=>{});
 const px=poll(x),py=poll(y);
 a((await call('/update_partial',{seq:x,attempt:1,partial_text:'A part',text:'A part',answer_revision:1})).ok);
 a.equal((await call('/poll_response',{seq:y})).partial_text,null);
 a.equal((await call('/poll_response',{seq:x})).partial_text,'A part');
 a.equal((await call('/update_partial',{seq:y,attempt:2})).ok,false);
 a.equal((await call('/submit_response',{seq:y,attempt:1,remote_chat_id:'A'})).error,'Unexpected conversation ID');
 await finish(y,'B');a.equal((await py).text,'answer B');ctx.rbFinish(y);
 a.equal((await call('/poll_response',{seq:x})).status,'running');
 await finish(x,'A');a.equal((await px).remoteChatId,'A');ctx.rbFinish(x);
 await start(z);a.equal(streams.get(x).id,streams.get(z).id);
 await finish(z,'A');ctx.rbFinish(z);
 const controller=new AbortController(),other=submit('C',controller.signal);await start(other);controller.abort();ctx.rbFinish(other);
 a.equal((await call('/poll_stop')).seq,other);
 a.equal((await call('/poll_response',{seq:w})).status,'running');
 await finish(w,'D');a.equal((await poll(w)).text,'answer D');ctx.rbFinish(w);
 console.log('PASS: parallel tabs, FIFO shared chat, fresh chat, reverse order, stream isolation, stale attempt, mismatched ID, follow-up tab reuse, scoped stop');
})().catch(e=>{console.error(e);process.exitCode=1})
