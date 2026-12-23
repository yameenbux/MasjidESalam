// ?v=icon: the app icon large, on its App Store page, and on an Android home screen
if(v=='icon'){
const G={me:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',left:'<path d="m15 5-7 7 7 7"/>',share:'<path d="M12 15V4m-4 4 4-4 4 4M6 12v8h12v-8"/>',phone:'<path d="M6 4h3l2 5-2 1.5a11 11 0 0 0 5 5l1.5-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-2Z"/>',
 msg:'<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-8l-5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5Z"/>',cam:'<path d="M4 8h4l1.5-2.5h5L16 8h4v11H4Z"/><circle cx="12" cy="13" r="3.3"/>',
 cal:'<path d="M5 6h14v14H5ZM5 10.5h14M9 3.5V7M15 3.5V7"/>',mail:'<path d="M4 6h16v12H4Zm0 1 8 6 8-6"/>',map:'<path d="M12 21s-6.5-6.3-6.5-11a6.5 6.5 0 0 1 13 0c0 4.700-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
 pic:'<path d="M4 5h16v14H4Zm0 11 5-5 4 4 3-3 4 4"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',web:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16-3-3-3-13 0-16Z"/>',find:'<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>'};
const g=(n,s=26)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${G[n]}</svg>`;
const shot=(t,c,n)=>`<div class="shot ${c}"><b>${t}</b><div class="ios mini"><div class="screen"><div class="status"><span>${NOW}</span><span>${iosIcons}</span></div><div class="island"></div>${app(n)}</div></div></div>`;
const store=`<div class="store"><div class="sbar">${g('left')}${g('share')}</div>
 <div class="top"><img src="assets/app-icon-masjid.svg" alt=""><div><h1>Masjid-e-Salaam Bolton</h1><p>Prayer times and events</p><span class="get">Get</span></div></div>
 <div class="facts"><div>Age<b>4+</b></div><div>Category<b>Lifestyle</b></div><div>Price<b>Free</b></div></div>
 <div class="shots">${shot(`Every jama${Q}ah time, at a glance`,'',0)}${shot('Help build our new masjid','low',2)}</div></div>`;
const a=(n,l,c)=>`<div class="ap"><i style="background:${c}">${g(n,28)}</i>${l}</div>`;
const launcher=`<div class="launch"><div class="big">3:15</div><div class="day">Tuesday 22 December</div>
 <div class="grid">${a('cal','Calendar','#5b7fb5')}${a('mail','Mail','#7d8aa5')}${a('map','Maps','#5f9a86')}${a('pic','Photos','#a98bb0')}
 ${a('clock','Clock','#7d8aa5')}<div class="ap"><i class="ours"><img src="assets/app-icon-small-masjid.svg" alt=""></i>Masjid-e-Salaam</div>${a('web','Browser','#5b7fb5')}${a('find','Search','#c08f6a')}</div>
 <div class="dock">${a('phone','','#5f9a86')}${a('msg','','#5b7fb5')}${a('cam','','#7d8aa5')}${a('me','','#a98bb0')}</div></div>`;
st.className='icon';
st.innerHTML=ios.replace(app(0),store)+'<div class="hero-icon"><img src="assets/app-icon-masjid.svg" alt=""></div>'+android.replace(app(1),launcher);
}
