// Times: Masjid-e-Salaam's own 2026 timetable, Tuesday 22 December (13 Rajab 1448).
const DAY=[['Fajr','6:33','6:45'],['Zuhr','12:12','12:45'],['\u2018Asr','2:05','2:45'],['Maghrib','3:57','3:57'],['\u2018Isha','5:43','6:30']],NEXT=4;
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
 <svg width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="#fff" opacity=".45"/><rect x="2" y="2" width="17" height="9" rx="2.4" fill="#fff"/><path d="M25 4.500v4c1.3-.5 1.3-3.5 0-4Z" fill="#fff" opacity=".5"/></svg>`;
const andIcons=`<svg width="18" height="14" viewBox="0 0 18 14" fill="#fff"><path d="M9 14 0 3.200a14 14 0 0 1 18 0Z"/></svg><svg width="14" height="14" fill="#fff"><path d="M14 0v14H0Z"/></svg>
 <svg width="9" height="15" fill="#fff"><path d="M3 0h3v1.500h2a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V2.500a1 1 0 0 1 1-1h2Z"/></svg>`;
// The doorway fills with brass as the jama'ah gets nearer: 5:41 is 104 of the 153 minutes from Maghrib 3:57 to 'Isha 6:30.
const FULL=104/153;
const app=wide=>`<div class="hero">
 <div class="top"><img class="logo" src="assets/masjid-horizontal-reversed.svg" alt=""><div class="bell">${ic('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4"/>').replace('<svg','<svg width="23" height="23"')}</div></div>
 <svg class="arches" viewBox="0 0 176 308"><defs><clipPath id="f${wide}"><path d="${doorway(104,218)}"/></clipPath></defs>
 <path d="${doorway(172,310,2)}" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".3" stroke-width="2.5"/>
 <g transform="translate(19 45)"><path d="${doorway(138,266)}" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/></g>
 <g transform="translate(36 90)" clip-path="url(#f${wide})"><rect width="104" height="218" fill="#fff" opacity=".2"/><rect y="${218*(1-FULL)}" width="104" height="218" fill="#cc9a3e"/></g></svg>
 <div class="count"><b>49</b>min to go</div>
 <div class="next"><div class="salam" lang="ar" dir="rtl">السلام عليكم</div><div class="date">Tue 22 Dec<br>13 Rajab 1448</div>
 <p>Next jama${Q}ah</p><div class="name">${Q}Isha</div><div class="time">6:30<small>pm</small></div><p>Begins 5:43 pm</p></div></div>
 <div class="sheet"><div class="cap"><b>Today</b><span>Full timetable ›</span></div>
 <section class="today"><div class="cols">${DAY.map((p,i)=>`<div class="${i==NEXT?'on':''}"><svg viewBox="0 0 15 24"><path d="${doorway(15,24)}" fill="${i==NEXT?'#cc9a3e':'#16264a'}"/></svg>${p[0]}<em>${p[1]}</em><strong>${p[2]}</strong></div>`).join('')}</div><div class="legend">Begins, then <b>jama${Q}ah</b></div></section>
 <section class="give"><svg viewBox="0 0 48 77"><defs><clipPath id="g${wide}"><path d="${doorway(48,80)}"/></clipPath></defs><image href="assets/new-masjid.jpg" width="48" height="80" preserveAspectRatio="xMidYMax slice" clip-path="url(#g${wide})"/></svg>
 <div><h3>Build our new masjid</h3><p>Phase 5 goal: £550,000</p></div><button>Donate</button></section></div>${nav}<div class="home"></div>`;
const ios=`<div class="phone ios"><i class="key l" style="top:168px;height:32px"></i><i class="key l" style="top:232px;height:62px"></i><i class="key l" style="top:308px;height:62px"></i><i class="key r" style="top:262px;height:100px"></i>
 <div class="body"></div><i class="band" style="left:0;top:92px"></i><i class="band" style="right:0;top:92px"></i><i class="band" style="left:0;bottom:92px"></i><i class="band" style="right:0;bottom:92px"></i>
 <div class="bezel"></div><div class="screen"><div class="status"><span>5:41</span><span>${iosIcons}</span></div><div class="island"></div>${app(0)}</div><div class="glare"></div></div>`;
const android=`<div class="phone android"><i class="key r" style="top:236px;height:54px"></i><i class="key r" style="top:326px;height:112px"></i><div class="body"></div><div class="bezel"></div>
 <div class="screen"><div class="status"><span>5:41</span><span>${andIcons}</span></div><div class="punch"></div>${app(1)}</div><div class="glare"></div></div>`;
const v=new URLSearchParams(location.search).get('v')||'both',st=document.getElementById('stage');
st.innerHTML={ios,android,both:ios+android}[v];
st.style.width=(v=='both'?1440:720)+'px';st.style.height='1120px';
