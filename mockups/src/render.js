// node render.js writes the approved and proposed PNGs one folder up
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();
for(const d of ['','next'])for(const [v,w] of [['ios',720],['android',720],['both',1440]]){
 const p=await b.newPage({viewport:{width:w,height:1120},deviceScaleFactor:3});
 await p.goto('file://'+path.join(__dirname,'index.html')+'?v='+v+'&d='+d);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 await p.screenshot({path:path.join(__dirname,'..','masjid-e-salaam-'+(d?'proposed-':'')+(v=='ios'?'iphone':v=='both'?'iphone-and-android':v)+'.png')});await p.close()}
await b.close()})();
