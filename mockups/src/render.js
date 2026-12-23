// node render.js writes the PNGs one folder up
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();
for(const [v,w] of [['ios',720],['android',720],['both',1440],['icon',1600]]){
 const p=await b.newPage({viewport:{width:w,height:1120},deviceScaleFactor:3});
 await p.goto('file://'+path.join(__dirname,'index.html')+'?v='+v);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 await p.screenshot({path:path.join(__dirname,'..','masjid-e-salaam-'+(v=='ios'?'iphone':v=='both'?'iphone-and-android':v=='icon'?'app-icon':v)+'.png')});await p.close()}
await b.close()})();
