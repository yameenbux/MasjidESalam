// node render.js writes the PNGs one folder up. Serve the built web app on port 8102 first: the phones show the real app.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();
await Promise.all([['iphone',402,874,62,34,0,'iPhone'],['iphone-lower',402,874,62,34,2000,'iPhone'],['android',412,915,54,24,0,'Mozilla/5.0 (Linux; Android 16; Pixel) Chrome/140 Mobile']].map(async([n,width,height,top,bottom,y,userAgent])=>{
 const c=await b.newContext({viewport:{width,height},deviceScaleFactor:3,colorScheme:'light',userAgent,timezoneId:'Europe/London'}),p=await c.newPage(),cdp=await c.newCDPSession(p);
 await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,bottom,left:0,right:0}});await p.goto('http://localhost:8102/?at=2026-12-22T15:15');await p.getByText('Fajr ends').first().waitFor();
 if(y){await p.mouse.move(200,500);await p.mouse.wheel(0,y)}await p.waitForTimeout(700);await p.screenshot({path:path.join(__dirname,'assets','app-'+n+'.png')});await c.close()}));
for(const [v,w] of [['ios',720],['android',720],['both',1440],['icon',1600]]){
 const p=await b.newPage({viewport:{width:w,height:1120},deviceScaleFactor:3});
 await p.goto('file://'+path.join(__dirname,'index.html')+'?v='+v);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 await p.screenshot({path:path.join(__dirname,'..','masjid-e-salaam-'+(v=='ios'?'iphone':v=='both'?'iphone-and-android':v=='icon'?'app-icon':v)+'.png')});await p.close()}
await b.close()})();
