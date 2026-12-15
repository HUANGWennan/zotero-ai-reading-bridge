const assert=require('node:assert/strict'),fs=require('fs'),prefs={},model="chatgpt.com",tab={selectedID:"x"};
const Zotero={Prefs:{get:k=>prefs[k],set:(k,v)=>prefs[k]=v},getMainWindow:()=>({Zotero_Tabs:tab}),Items:{get:id=>({id,key:"K"+id,libraryID:1,parentID:2,isAttachment:()=>true,isNote:()=>true})},Reader:{getByTabID:()=>({itemID:3})},Server:{Endpoints:{}}};
const getWebChatConversationId=url=>url.split('/').pop(),getWebChatTargetByUrl=()=>({modelName:model});
const item={},isWebChatMode=()=>true,getConversationKey=()=>5,chatHistory=new Map(),getSelectedModelInfo=()=>({currentModel:model}),webChatIsolatedConversationKeys=new Set(),loadedConversationKeys=new Set(),setupHandlersCleaned=false;
let run,force=true;const clearWebChatConversationForceNewChat=()=>force=false,markNextWebChatSendAsNewChat=()=>force=true;
const panelRoot={querySelector:()=>null,dataset:{noteId:"1",basePaperItemId:"2"},isConnected:true,getClientRects:()=>[1],ownerDocument:{defaultView:{setTimeout:f=>run=f}}};
function init_client(){}function init_relayServer(){}function relaySetCommand(){}function relayUpdateTurnState(){}function getRelayBaseUrl(){}function refreshChatPreservingScroll(){}
let scrape=async()=>[{text:"ok",kind:"bot"}];function navigateAndScrape(){return scrape()}
const src=fs.readFileSync('addon.js','utf8'),slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const isRequestPending=()=>busy,appLogger=console;
let busy=false;
eval(slice('  const rbPref =','  function selectWebChatExpectedConversation(')+slice('    function rbRestore(){','    const resetCurrentWebChatConversation')+`
(async()=>{
const scope=rbScope(panelRoot),A={id:'AAA',url:'https://chatgpt.com/c/AAA',model},B={...A,id:'BBB',url:'https://chatgpt.com/c/BBB'};
const deps={body:{querySelector:()=>panelRoot},getItem:()=>item,getConversationKey,isWebChatMode,clearNextWebChatNewChatIntent:()=>force=false,refreshChatPreservingScroll,setConversationHistory:(k,v)=>chatHistory.set(k,v),log(){},setSelectedReasoningLevel(){},setSelectedReasoningProvider(){},updateReasoningButton(){}};
const hist=[{kind:'user',text:'old?'},{kind:'bot',text:'old!'}];
let pending=[];
scrape=()=>new Promise((ok,fail)=>pending.push({ok,fail}));
const open=a=>rbImportChat(deps,item,5,scope,a,'');
for(const action of ['manual','auto','answer-first','timeout','late-copy','error','second-question']){
 busy=false;rbCache.clear();chatHistory.clear();
 let waiting;
 if(action==='auto'){rbSave(scope,A);rbRestore();waiting=run()}else waiting=open(A);
 const h=chatHistory.get(5);assert.equal(force,false);assert.equal(rbGet(scope).id,A.id);
 assert.equal(manualReadingRoute(h,model,'chatgpt',false).id,A.id);
 busy=true;
 const user={role:'user',text:'new?'},bot={role:'assistant',text:'part',streaming:true};
 h.push(user,bot);
 if(action==='answer-first'){bot.streaming=false;bot.webchatChatId=A.id;rbSave(scope,{...A},h);busy=false}
 if(action==='second-question'){h.push({role:'user',text:'next'},{role:'assistant',text:'queued'});}
 const job=pending.shift();
 if(action==='error')job.fail(Error('timeout'));
 else if(action==='timeout')job.ok([]);
 else if(action==='late-copy'){bot.rbDelivered=true;job.ok([...hist,{kind:'user',text:'note\\nUser question:\\nnew?'},{kind:'bot',text:'part'}])}
 else job.ok(hist);
 await waiting;assert.equal(chatHistory.get(5),h);assert.equal(h.filter(m=>m.text==='new?').length,1);
 const index=['timeout','error'].includes(action)?0:2;
 assert.equal(h[index],user);assert.equal(h[index+1],bot);bot.text='finished';assert.equal(h[index+1].text,'finished');assert.equal(h.length,index+(action==='second-question'?4:2));
 console.log('PASS',action)
}
busy=false;const first=open(A),second=open(B);pending.pop().ok([{kind:'user',text:'B'}]);await second;pending.pop().ok(hist);await first;
assert.equal(chatHistory.get(5)[0].text,'B');assert.equal(rbGet(scope).id,'BBB');
const third=open(A);rbSave(scope,null);chatHistory.set(5,[]);pending.pop().ok(hist);await third;assert.equal(chatHistory.get(5).length,0);assert.equal(rbGet(scope),null);
console.log('PASS switched selection, explicit new chat');
})().catch(e=>{console.error(e);process.exitCode=1})`)
