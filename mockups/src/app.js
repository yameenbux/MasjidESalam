// Times: Masjid-e-Salaam's own 2026 timetable, Tuesday 22 December (13 Rajab 1448).
const DAY=[['Fajr','6:33','6:45'],['Sunrise','8:25',''],['Zuhr','12:12','12:45'],['\u2018Asr','2:05','2:45'],['Maghrib','3:57','3:57'],['\u2018Isha','5:43','6:30']],NEXT=4;
// The clock reads 3:15 pm: 30 of the 72 minutes from \u2018Asr jama\u2018ah to Maghrib, and 70 of the 112 between their start times.
const NOW='3:15',LEFT=42,DONE=30/72,SUN=70/112;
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
// The sun's height through the day. Horizon is y=74, crossed at sunrise and Maghrib; the peak falls just before Zuhr begins.
const W=370,HZ=74,X=DAY.map((_,i)=>W/12*(2*i+1)),PEAK=X[2]-2;
// Each point is [x, y, slope].
const P=[[-8,103,-.05],[X[0],97,-.1],[X[1],HZ,-1.25],[PEAK,26,0],[X[3],41,.5],[X[4],HZ,.55],[X[5],98,.2],[W+8,102,.1]],M=P.map(p=>p[2]);
const yAt=x=>{let i=0;while(x>P[i+1][0])i++;const [x0,y0]=P[i],[x1,y1]=P[i+1],h=x1-x0,t=(x-x0)/h;return (2*t**3-3*t*t+1)*y0+(t**3-2*t*t+t)*h*M[i]+(3*t*t-2*t**3)*y1+(t**3-t*t)*h*M[i+1]};
const run=(a,b)=>{let d='';for(let x=a;x<=b;x+=1)d+=(d?'L':'M')+x.toFixed(1)+' '+yAt(x).toFixed(2);return d};
const sx=X[3]+(X[4]-X[3])*SUN;
const sky=n=>`<svg class="sky" viewBox="0 0 370 108"><defs>
 <linearGradient id="s${n}"><stop offset="0" stop-color="#16264a"/><stop offset=".12" stop-color="#22376a"/><stop offset=".3" stop-color="#7f9acb"/><stop offset=".48" stop-color="#a9c0e6"/><stop offset=".64" stop-color="#7f9acb"/><stop offset=".86" stop-color="#22376a"/><stop offset="1" stop-color="#16264a"/></linearGradient>
 <radialGradient id="w${n}"><stop offset="0" stop-color="#f6d9a0"/><stop offset=".35" stop-color="#e2b76c" stop-opacity=".7"/><stop offset="1" stop-color="#cc9a3e" stop-opacity="0"/></radialGradient><clipPath id="a${n}"><path d="M0 0H370V${HZ}H0Z"/></clipPath>
 <radialGradient id="h${n}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff1d2" stop-opacity=".6"/><stop offset="1" stop-color="#fff1d2" stop-opacity="0"/></radialGradient></defs>
 <rect width="370" height="108" fill="url(#s${n})"/><g clip-path="url(#a${n})">${[X[1],X[4]].map(x=>`<ellipse cx="${x}" cy="${HZ}" rx="78" ry="50" fill="url(#w${n})"/>`).join('')}</g><rect y="${HZ}" width="370" height="34" fill="#16264a"/>
 <g fill="#fff"><circle cx="16" cy="24" r="1.1"/><circle cx="38" cy="44" r=".8"/><circle cx="50" cy="16" r=".9"/><circle cx="326" cy="20" r=".9"/><circle cx="344" cy="46" r="1.1"/><circle cx="357" cy="26" r=".8"/></g>
 <path d="M0 ${HZ}H370" stroke="#fff" stroke-opacity=".3"/>
 <path d="${run(sx,374)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="1 5.5" stroke-linecap="round" opacity=".9"/>
 <path d="${run(-4,sx)}" fill="none" stroke="#fff" stroke-width="2.5"/>
 ${X.map((x,i)=>i==1?'':`<circle cx="${x}" cy="${yAt(x)}" r="4.5" fill="${x<sx?'#fff':'#16264a'}" stroke="#fff" stroke-width="2"/>`).join('')}
 <circle cx="${sx}" cy="${yAt(sx)}" r="25" fill="url(#h${n})"/><circle cx="${sx}" cy="${yAt(sx)}" r="9" fill="#cc9a3e" stroke="#fff" stroke-width="2.5"/></svg>`;
// Countdown: the brand doorway as a progress line, up one side and down the other.
const arch=(w,h)=>{const [first,...rest]=doorway(w,h).slice(1,-1).split('L'),n=HALF.length,p=[first,...rest],l=p.slice(0,n),r=p.slice(n+2);return 'M'+['0 '+h,...l.reverse(),...r.reverse(),w+' '+h].join('L')};
const app=wide=>`<div class="hero">
 <img class="logo" src="assets/masjid-stacked-reversed.svg" alt=""><div class="bell">${ic('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4"/>').replace('<svg','<svg width="22" height="22"')}</div>
 <div class="salam" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ</div>
 <div class="dates">Tuesday 22 December<i></i>13 Rajab 1448 AH</div>
 <div class="next"><div><p>Next jama${Q}ah</p><div class="name">Maghrib</div><div class="time">3:57<small>pm</small></div></div>
 <div class="count"><svg viewBox="0 0 88 116" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${arch(88,114)}" stroke="#fff" stroke-opacity=".17"/><path d="${arch(88,114)}" stroke="#cc9a3e" pathLength="100" stroke-dasharray="${(DONE*100).toFixed(1)} 200"/></svg><b>${LEFT}</b>min to go</div></div></div>
 <div class="sheet"><div class="cap"><b>Today</b><div class="legend">Begins, then <b>jama${Q}ah</b></div></div>
 <section class="today">${sky(wide)}<div class="cols">${DAY.map((p,i)=>`<div class="${i==NEXT?'on':p[2]?'':'none'}">${p[0]}<em>${p[1]}</em><strong>${p[2]||'–'}</strong></div>`).join('')}</div></section>
 <section class="give"><svg viewBox="0 0 48 77"><defs><clipPath id="g${wide}"><path d="${doorway(48,80)}"/></clipPath></defs><image href="assets/new-masjid.jpg" width="48" height="80" preserveAspectRatio="xMidYMax slice" clip-path="url(#g${wide})"/></svg>
 <div><h3>Build our new masjid</h3><p>Phase 5 goal: £550,000</p></div><button>Donate</button></section></div>${nav}<div class="home"></div>`;
const ios=`<div class="phone ios"><i class="key l" style="top:168px;height:32px"></i><i class="key l" style="top:232px;height:62px"></i><i class="key l" style="top:308px;height:62px"></i><i class="key r" style="top:262px;height:100px"></i>
 <div class="body"></div><i class="band" style="left:0;top:92px"></i><i class="band" style="right:0;top:92px"></i><i class="band" style="left:0;bottom:92px"></i><i class="band" style="right:0;bottom:92px"></i>
 <div class="bezel"></div><div class="screen"><div class="status"><span>${NOW}</span><span>${iosIcons}</span></div><div class="island"></div>${app(0)}</div><div class="glare"></div></div>`;
const android=`<div class="phone android"><i class="key r" style="top:236px;height:54px"></i><i class="key r" style="top:326px;height:112px"></i><div class="body"></div><div class="bezel"></div>
 <div class="screen"><div class="status"><span>${NOW}</span><span>${andIcons}</span></div><div class="punch"></div>${app(1)}</div><div class="glare"></div></div>`;
const v=new URLSearchParams(location.search).get('v')||'both',st=document.getElementById('stage');
st.innerHTML={ios,android,both:ios+android}[v];
st.style.width=(v=='both'?1440:720)+'px';st.style.height='1120px';
