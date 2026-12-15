function rbFinish(){}
const s=require('fs').readFileSync(process.argv[2],'utf8'),assert=require('assert/strict')
const WEBCHAT_TARGETS=[{id:'chatgpt',hostname:'chatgpt.com',conversationPathPattern:/^\/c\/([A-Za-z0-9_-]+)\/?$/}]
const pref=new Map(),BINDINGS_PREF='test',Zotero={getMainWindow:()=>globalThis,Prefs:{get:k=>pref.get(k),set:(k,v)=>pref.set(k,v)}}
const title='Test Paper',paper={paperIdentity:'p',paper:{contentSourceMode:'pdf',title},image:'screenshot',assertCurrent(){}}
let bytes='a',name='test.pdf',call,receipt,bindings=0,mode='verified',active='a'
const captureWebChatReadingContext=()=>paper,snapshotPdfModule={shouldSendSnapshotPdf:()=>false},appLogger={debug(){},warn(...args){throw Error(args)}},waitForRemoteReadyIfNavigating=()=>{},submitQuery=(...args)=>(call=args,{seq:1}),resolveSelectedWebChatPdfBatch=()=>[{filename:name}],readLocalFileBytes=()=>Buffer.from('%PDF-'+bytes),bytesToBase642=b=>b.toString('base64')
const proof={userTurnMatched:true,attachmentContractVerified:true,submittedAttachmentVerified:true,submittedPdfCount:1}
const url=id=>'https://chatgpt.com/c/'+id
function pollForResponse(h,seq,answer,thinking,signal,delivery){
 const actual=mode==='wrong'?'different':active
 const data={remote_chat_id:actual,remote_chat_url:url(actual),diagnostic:call[2]&&mode!=='fail'?proof:{}}
 delivery(data);delivery(data)
 if(mode==='timeout'||mode==='fail')throw Error(mode)
 return {runState:'done',remoteChatUrl:url(actual),remoteChatId:actual}
}
const piece=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
eval(piece('  function getWebChatTargetByUrl','  function getWebChatTargetDisplayName')+piece('  function getReadingConversationBinding','  var BINDINGS_PREF')+piece('  function pdfReceiptList','  var init_pipeline')+`
;(async()=>{
let n=0
async function send(expect,chat,how='verified',more={}){
 active=chat;mode=how;call=null;receipt=0
 const options={question:'Q',target:'chatgpt',manualRoute:{id:chat,url:url(chat)},sendPdf:true,onPdfDelivered(){receipt++},...more}
 if(how==='verified') await sendWebChatQuestion(options)
 else await assert.rejects(()=>sendWebChatQuestion(options),/timeout|fail|返回的聊天/)
 assert.equal(!!call[2],expect,'case '+(n+1))
 assert.deepEqual(call[5],['screenshot'])
 assert.equal(receipt,expect&&['verified','timeout'].includes(how)?1:0)
 if(!options.forceNewChat)assert.equal(call[10],chat)
 n++
}
await send(true,'a','timeout',{forceNewChat:true,manualRoute:null});await send(false,'a','verified',{manualRoute:null})
await send(false,'a');await send(true,'b','fail');await send(true,'b');await send(false,'b')
await send(true,'b','verified',{resendPdf:true});await send(false,'b')
bytes='b';await send(true,'b');await send(false,'b');name='renamed.pdf';await send(false,'b')
name='test.pdf';bytes='a';await send(false,'a')
let loadedHistory=[{role:'user',manualWebChatTarget:{id:'c'},pdfHistoryNames:['test(3).pdf'],text:'Paper: Test Paper'}]
await send(false,'c','verified',{loadedHistory});bytes='changed';await send(true,'c','verified',{loadedHistory})
await send(true,'d','verified',{loadedHistory});await send(true,'e','wrong');await send(true,'e')
await send(true,'f','verified',{forceNewChat:true,manualRoute:null});assert.equal(call[7],true)
assert.equal(pdfSubmitted({...proof,userTurnMatched:false}),false);assert.equal(pdfSubmitted({...proof,submittedPdfCount:0}),false)
console.log(n,'send paths passed + 2 rejected receipt checks')
})()`)
