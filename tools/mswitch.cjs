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
const panelLifecycle={add(){}},getQueuedFollowUpInputs=()=>[],getInlineEditTarget=()=>null;
panelRoot.addEventListener=()=>{};
eval(slice('  const rbPref =','  function selectWebChatExpectedConversation(')+slice('    const rbSwitchSurface=','    const resetCurrentWebChatConversation')+`
const go=detail=>rbSwitchSurface({detail}), a=id=>({id,url:"https://chatgpt.com/c/"+id,model});
assert.equal(rbSelection(panelRoot).surface,'chat');
rbSave(rbScope(panelRoot),a('AAA'),[{text:'chat'}]);
go('work');assert.equal(rbGet(rbScope(panelRoot)),null);
assert.deepEqual(rbSelection(panelRoot),{surface:'work',model:'GPT-6.3 Astra',effort:'medium'});
rbSave(rbScope(panelRoot),a('BBB'),[{text:'work'}]);
go('chat');assert.equal(rbGet(rbScope(panelRoot)).id,'AAA');assert.equal(chatHistory.get(5)[0].text,'chat');
busy=true;go('work');assert.equal(rbSelection(panelRoot).surface,'chat');busy=false;
go('work');assert.equal(rbGet(rbScope(panelRoot)).id,'BBB');assert.equal(chatHistory.get(5)[0].text,'work');
rbTabs.clear();rbSurfaces.clear();assert.equal(rbGet(rbScope(panelRoot)).id,'BBB');go('chat');assert.equal(rbGet(rbScope(panelRoot)).id,'AAA');
console.log("PASS mode defaults, split histories, busy guard, restart");
`)
