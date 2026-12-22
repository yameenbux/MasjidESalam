// Times: Masjid-e-Salaam's own 2026 timetable, Tuesday 22 December (13 Rajab 1448).
const DAY=[['Fajr','6:33','6:45'],['Zuhr','12:12','12:45'],['\u2018Asr','2:05','2:45'],['Maghrib','3:57','3:57'],['\u2018Isha','5:43','6:30']],NEXT=3;
// The clock reads 3:15 pm: 30 of the 72 minutes from \u2018Asr jama\u2018ah to Maghrib.
const NOW='3:15',LEFT=42,DONE=30/72;
const ic=(d,f)=>`<svg viewBox="0 0 24 24" fill="${f||'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const Q='\u2018';
// The doorway from brand/pattern, drawn to any width; the straight sides stretch, the arch never does.
const HALF=[[0.0,0.0],[-1.39,2.22],[-2.89,4.51],[-4.37,6.67],[-5.84,8.73],[-7.27,10.67],[-8.68,12.52],[-10.04,14.27],[-11.35,15.93],[-13.22,18.26],[-15.5,21.12],[-17.49,23.72],[-19.18,26.11],[-20.59,28.33],[-21.74,30.48],[-22.68,32.65],[-23.45,34.98],[-24.06,37.64],[-24.49,40.77],[-24.69,44.48],[-24.7,45.58]];
const doorway=(w,h,o=0)=>{const k=w/49.4,L=HALF.map(([x,y])=>[w/2+x*k+o,y*k+o]),R=L.map(([x,y])=>[w+2*o-x,y]).reverse();return 'M'+[...L,[o,h+o],[w+o,h+o],...R].map(p=>p.map(n=>n.toFixed(2)).join(' ')).join('L')+'Z'};
const TABS=[['Home','<path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1Z"/>'],
 ['Prayer times','<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>'],
 ['Events','<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/>'],
 ['Donate','<path d="M12 20S4 15.5 4 9.6A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.2C20 15.5 12 20 12 20Z"/>'],
 ['More','<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>']];
const nav=`<div class="nav">${TABS.map(([n,d],i)=>`<div class="${i?'':'on'}">${ic(d,i?'none':'currentColor')}${n}</div>`).join('')}</div>`;
const iosIcons=`<svg width="19" height="12" fill="#fff"><rect y="8" width="3.2" height="4" rx="1"/><rect x="5" y="5.5" width="3.2" height="6.5" rx="1"/><rect x="10" y="3" width="3.2" height="9" rx="1"/><rect x="15" width="3.2" height="12" rx="1"/></svg>
 <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#fff" stroke-width="2"><path d="M1 4.300a10.7 10.7 0 0 1 15 0M3.7 7.200a6.8 6.8 0 0 1 9.6 0"/><path d="M8.5 11.5 6.3 9.300a3.1 3.1 0 0 1 4.4 0Z" fill="#fff" stroke="none"/></svg>
 <svg width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="#fff" opacity=".45"/><rect x="2" y="2" width="17" height="9" rx="2.4" fill="#fff"/><path d="M25 4.5v4c1.3-.5 1.3-3.5 0-4Z" fill="#fff" opacity=".5"/></svg>`;
const andIcons=`<svg width="18" height="14" viewBox="0 0 18 14" fill="#fff"><path d="M9 14 0 3.200a14 14 0 0 1 18 0Z"/></svg><svg width="14" height="14" fill="#fff"><path d="M14 0v14H0Z"/></svg>
 <svg width="9" height="15" fill="#fff"><path d="M3 0h3v1.500h2a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V2.5a1 1 0 0 1 1-1h2Z"/></svg>`;
// The logo's outer arch as a picture frame: right half, x from the centre (1 = full), y in widths.
const ARCH=[[0.0,0.0],[0.0403,0.0277],[0.0623,0.0417],[0.0856,0.0552],[0.1102,0.0683],[0.1359,0.0809],[0.1626,0.0932],[0.1903,0.1051],[0.2189,0.1167],[0.2483,0.128],[0.2784,0.1391],[0.309,0.1499],[0.3402,0.1606],[0.3718,0.1712],[0.4036,0.1817],[0.4357,0.1921],[0.4678,0.2025],[0.4999,0.2129],[0.532,0.2234],[0.5639,0.234],[0.5954,0.2448],[0.6266,0.2557],[0.6573,0.2669],[0.6874,0.2783],[0.7168,0.2901],[0.7454,0.3022],[0.7731,0.3148],[0.7998,0.3277],[0.8253,0.3412],[0.8496,0.3553],[0.8726,0.3699],[0.894,0.3852],[0.9138,0.4012],[0.932,0.4178],[0.9482,0.4352],[0.9624,0.4533],[0.9745,0.4722],[0.9885,0.5021],[0.9971,0.5339],[1.0,0.5676],[1.0,1.025],[1,1.025]],AR=1.0250;
const frame=(w,h=w*AR)=>{const R=ARCH.map(([x,y])=>[w/2*(1+x),y*w]),L=ARCH.map(([x,y])=>[w/2*(1-x),y*w]).reverse();return 'M'+[...R,[w,h],[0,h],...L].map(p=>p.map(n=>n.toFixed(2)).join(' ')).join('L')+'Z'};
// Small line icons, 24 x 24. Fajr: light before the sun is up. Zuhr: high sun. Asr: low sun. Maghrib: sun going down. Isha: moon and star.
const glyph=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const ICON=['M2.5 16.5h19M6.5 20.3h11M6.5 16.5a5.5 5.5 0 0 1 11 0M12 5v2.6M4.4 8.8 6 10.4M19.6 8.8 18 10.4',
 'M16.2 12a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 1 1 8.4 0M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4',
 'M2.5 20.3h19M17.7 12.4a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 1 1 7.4 0M14 4.4v1.8M5.8 12.4h1.8M20.4 12.4h1.2M8.3 6.7l1.3 1.3M19.7 6.7l-1.3 1.3',
 'M2.5 18.5h19M7 18.5a5 5 0 0 1 10 0M12 3.5v6M9.5 7.3 12 9.8l2.5-2.5M4.6 11.4l1.5 1.3M19.4 11.4l-1.5 1.3',
 'M19.5 14.8A8 8 0 1 1 10 4.3a6.6 6.6 0 0 0 9.5 10.5ZM17.6 3.4v4M15.6 5.4h4'].map(glyph);
const SUNRISE=glyph('M2.5 18.5h19M7 18.5a5 5 0 0 1 10 0M12 9.8v-6M9.5 6 12 3.5 14.5 6M4.6 11.4l1.5 1.3M19.4 11.4l-1.5 1.3');
// Countdown: the brand doorway as a progress line, up one side and down the other.
const arch=(w,h)=>{const [first,...rest]=doorway(w,h).slice(1,-1).split('L'),n=HALF.length,p=[first,...rest],l=p.slice(0,n),r=p.slice(n+2);return 'M'+['0 '+h,...l.reverse(),...r.reverse(),w+' '+h].join('L')};
const app=wide=>`<div class="hero">
 <img class="logo" src="assets/masjid-stacked-reversed.svg" alt=""><div class="bell">${ic('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4"/>').replace('<svg','<svg width="22" height="22"')}</div>
 <div class="salam" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ</div>
 <div class="dates">Tuesday 22 December<i></i>13 Rajab 1448 AH</div>
 <div class="next"><div><p>Next jama${Q}ah</p><div class="name">Maghrib</div><div class="time">3:57<small>pm</small></div></div>
 <div class="count"><svg viewBox="0 0 88 116" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${arch(88,114)}" stroke="#fff" stroke-opacity=".17"/><path d="${arch(88,114)}" stroke="#cc9a3e" pathLength="100" stroke-dasharray="${(DONE*100).toFixed(1)} 200"/></svg><b>${LEFT}</b>min to go</div></div></div>
 <div class="sheet"><div class="cap"><b>Today</b><div class="legend">Begins and <b>jama${Q}ah</b></div></div>
 <section class="today"><div class="cols">${DAY.map((p,i)=>`<div class="${i==NEXT?'on':''}">${ICON[i]}${p[0]}<em>${p[1]}</em><strong>${p[2]}</strong></div>`).join('')}</div><div class="rise">${SUNRISE}<b>Sunrise 8:25</b><span>Fajr ends</span></div></section>
 <section class="give"><svg viewBox="0 0 118 ${118*AR}"><defs><clipPath id="g${wide}"><path d="${frame(118)}"/></clipPath></defs><image href="assets/new-masjid.jpg" width="118" height="${118*AR}" preserveAspectRatio="xMidYMax slice" clip-path="url(#g${wide})"/></svg>
 <div><h3>Build our new masjid</h3><p>Phase 5 goal: £550,000</p><nav>${[5,10,20,50].map(n=>`<button>£${n}</button>`).join('')}</nav></div></section></div>${nav}<div class="home"></div>`;
// Proposed version, opened with ?d=next. The logo's arch holds the next jama'ah, and its outline is the countdown.
const outline=w=>{const h=286,R=ARCH.map(([x,y])=>[w/2*(1+x),y*w]).filter(p=>p[1]<h),L=R.map(([x,y])=>[w-x,y]).reverse();return 'M'+[[0,h],...L,...R,[w,h]].map(p=>p.map(n=>n.toFixed(2)).join(' ')).join('L')};
const next=wide=>`<div class="hero b">
 <div class="bar"><img src="assets/masjid-horizontal-reversed.svg" alt=""><div class="bell">${ic('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4"/>').replace('<svg','<svg width="22" height="22"')}</div></div>
 <div class="gate"><svg viewBox="-6 -8 338 280" fill="none" stroke-width="7" stroke-linejoin="round"><path d="${outline(326)}" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".16"/><path d="${outline(326)}" stroke="#cc9a3e" stroke-linecap="round" pathLength="100" stroke-dasharray="${(DONE*100).toFixed(1)} 200"/></svg>
 <div class="salam" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ</div><div class="name">Maghrib</div><div class="time">3:57<small>pm</small></div><p>Jama${Q}ah in <b>${LEFT} min</b></p></div></div>
 <div class="sheet b"><div class="cap"><div><b>Tuesday 22 December</b><span>13 Rajab 1448 AH</span></div><div class="legend">Begins and <b>jama${Q}ah</b></div></div>
${app(wide).split('</div></div>\n').slice(-1)[0].replace(/^[^]*?(?= *<section class="today">)/,'').replace('<button>£5</button>','').replace('<button>£50</button>','<button>£50</button><button class="other">Other</button>')}`;
const home=new URLSearchParams(location.search).get('d')=='next'?next:app;
const ios=`<div class="phone ios"><i class="key l" style="top:168px;height:32px"></i><i class="key l" style="top:232px;height:62px"></i><i class="key l" style="top:308px;height:62px"></i><i class="key r" style="top:262px;height:100px"></i>
 <div class="body"></div><i class="band" style="left:0;top:92px"></i><i class="band" style="right:0;top:92px"></i><i class="band" style="left:0;bottom:92px"></i><i class="band" style="right:0;bottom:92px"></i>
 <div class="bezel"></div><div class="screen"><div class="status"><span>${NOW}</span><span>${iosIcons}</span></div><div class="island"></div>${home(0)}</div><div class="glare"></div></div>`;
const android=`<div class="phone android"><i class="key r" style="top:236px;height:54px"></i><i class="key r" style="top:326px;height:112px"></i><div class="body"></div><div class="bezel"></div>
 <div class="screen"><div class="status"><span>${NOW}</span><span>${andIcons}</span></div><div class="punch"></div>${home(1)}</div><div class="glare"></div></div>`;
const v=new URLSearchParams(location.search).get('v')||'both',st=document.getElementById('stage');
st.innerHTML={ios,android,both:ios+android}[v];
st.style.width=(v=='both'?1440:720)+'px';st.style.height='1120px';
