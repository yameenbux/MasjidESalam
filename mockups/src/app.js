// Times: Masjid-e-Salaam's own 2026 timetable, Tuesday 22 December (13 Rajab 1448).
const DAY=[['Fajr','6:33','6:45'],['Zohr','12:12','12:45'],['Asr','2:05','2:45'],['Maghrib','3:57','3:57'],['Isha','5:43','6:30']],NEXT=4;
const ic=(d,f)=>`<svg viewBox="0 0 24 24" fill="${f||'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const minaret=`<g fill="#d9d5dc">
 <path d="M42 0a21 21 0 1 1-26 35A24 24 0 0 0 42 0Z" transform="translate(-4 0)"/>
 <circle cx="29" cy="50" r="6.5"/><circle cx="29" cy="65" r="9.5"/>
 <path d="M29 72c3 14 26 20 26 36 0 8-4 13-8 17H11c-4-4-8-9-8-17 0-16 23-22 26-36Z"/>
 <path d="M-9 150h76v27H-9Zm11 25h13v-10a6.5 6.5 0 0 0-13 0Zm20.5 0h13v-10a6.5 6.5 0 0 0-13 0Zm20.5 0h13v-10a6.5 6.5 0 0 0-13 0Z" fill-rule="evenodd"/>
 <path d="M-3 182h64v137H-3Zm21 137h22v-24a11 11 0 0 0-22 0Z" fill-rule="evenodd"/>
 <path d="M-9 325h76v26H-9Zm11 26h13v-9a6.5 6.5 0 0 0-13 0Zm20.5 0h13v-9a6.5 6.5 0 0 0-13 0Zm20.5 0h13v-9a6.5 6.5 0 0 0-13 0Z" fill-rule="evenodd"/>
</g><rect x="-10" y="130" width="78" height="14" fill="#f8bb19"/>`;
// Redrawn from the masjid's 224px logo: left tower base slopes in, right mirrors it.
const base='<path d="M-3 358h64v20L-3 400Z" fill="#d9d5dc"/>';
const logo=`<svg class="logo" viewBox="0 0 640 402"><g transform="translate(11 0)">${minaret}${base}</g>
 <g transform="translate(571 0)">${minaret}<g transform="translate(58 0) scale(-1 1)">${base}</g></g>
 <path d="M88 306Q320 184 552 306Q320 226 88 306Z" fill="#fff"/><path d="M200 292Q320 256 440 292Q320 268 200 292Z" fill="#f8bb19"/>
 <text x="320" y="352" text-anchor="middle" font-family="Marcellus" font-size="52" textLength="456" lengthAdjust="spacingAndGlyphs" fill="#fff" stroke="#fff" stroke-width=".8">MASJID-E-SALAAM</text></svg>`;
const y=x=>40-34*(1-((x-179)/179)**2), xs=[0,1,2,3,4].map(i=>35.8+i*71.6);
const arc=`<svg class="arc" viewBox="0 0 358 48"><path d="M4 40Q179 -28 354 40Q179 -21 4 40Z" fill="#cfcbd4"/>${xs.map((x,i)=>i==NEXT
 ?`<circle cx="${x}" cy="${y(x)+1.5}" r="11" fill="#f8bb19" opacity=".28"/><circle cx="${x}" cy="${y(x)+1.5}" r="6.5" fill="#f8bb19" stroke="#fff" stroke-width="2"/>`
 :`<circle cx="${x}" cy="${y(x)+1.5}" r="5.5" fill="#1c1a20" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`;
const TABS=[['Home','<path d="M4 11 12 4l8 7v8.500a1 1 0 0 1-1 1h-4.500V15h-5v5.500H5a1 1 0 0 1-1-1Z"/>'],
 ['Timetable','<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.5 3v4M15.5 3v4"/>'],
 ['Live','<circle cx="12" cy="12" r="2.2"/><path d="M7.7 16.300a6 6 0 0 1 0-8.600M16.3 7.700a6 6 0 0 1 0 8.600M4.8 19.200a10 10 0 0 1 0-14.400M19.2 4.800a10 10 0 0 1 0 14.4"/>'],
 ['Madrasah','<path d="M12 7c-2-1.7-4.5-2.2-8-2.200v13c3.5 0 6 .5 8 2.2 2-1.7 4.5-2.2 8-2.200v-13c-3.5 0-6 .5-8 2.200Zm0 0v13"/>'],
 ['More','<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>']];
const nav=`<div class="nav">${TABS.map(([n,d],i)=>`<div class="${i?'':'on'}">${ic(d,i?'none':'currentColor')}${n}</div>`).join('')}</div>`;
const iosIcons=`<svg width="19" height="12" fill="#fff"><rect y="8" width="3.2" height="4" rx="1"/><rect x="5" y="5.5" width="3.2" height="6.5" rx="1"/><rect x="10" y="3" width="3.2" height="9" rx="1"/><rect x="15" width="3.2" height="12" rx="1"/></svg>
 <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#fff" stroke-width="2"><path d="M1 4.300a10.7 10.7 0 0 1 15 0M3.7 7.200a6.8 6.8 0 0 1 9.6 0"/><path d="M8.5 11.5 6.3 9.300a3.1 3.1 0 0 1 4.4 0Z" fill="#fff" stroke="none"/></svg>
 <svg width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="#fff" opacity=".45"/><rect x="2" y="2" width="17" height="9" rx="2.4" fill="#fff"/><path d="M25 4.500v4c1.3-.5 1.3-3.5 0-4Z" fill="#fff" opacity=".5"/></svg>`;
const andIcons=`<svg width="18" height="14" viewBox="0 0 18 14" fill="#fff"><path d="M9 14 0 3.200a14 14 0 0 1 18 0Z"/></svg><svg width="14" height="14" fill="#fff"><path d="M14 0v14H0Z"/></svg>
 <svg width="9" height="15" fill="#fff"><path d="M3 0h3v1.500h2a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V2.500a1 1 0 0 1 1-1h2Z"/></svg>`;
const app=`<div class="hero"><div class="photo"></div>
 <div class="top">${logo}<div class="bell">${ic('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.500h4"/>').replace('<svg','<svg width="22" height="22"')}</div></div>
 <div class="next"><div class="date">Tuesday 22 December · 13 Rajab 1448</div>
 <div class="name">Isha jamaat <i lang="ar" dir="rtl">العشاء</i></div>
 <div class="row"><div class="time">6:30<small>pm</small></div><div class="when"><b>in 49 min</b>Begins 5:43 pm</div></div></div></div>
 <div class="sheet"><section class="today"><div class="cap"><b>Today</b>Begins, then jamaat</div>${arc}
 <div class="cols">${DAY.map((p,i)=>`<div class="${i==NEXT?'on':''}">${p[0]}<em>${p[1]}</em><strong>${p[2]}</strong></div>`).join('')}</div></section>
 <section class="phase"><h3>Build our new masjid</h3><p>Phase 5 goal: £550,000</p><button>Donate</button><div class="courses"><u>1 ✓</u><u>2 ✓</u><u>3 ✓</u><u>4 ✓</u><u>5</u></div></section></div>${nav}<div class="home"></div>`;
const ios=`<div class="phone ios"><i class="key l" style="top:168px;height:32px"></i><i class="key l" style="top:232px;height:62px"></i><i class="key l" style="top:308px;height:62px"></i><i class="key r" style="top:262px;height:100px"></i>
 <div class="body"></div><i class="band" style="left:0;top:92px"></i><i class="band" style="right:0;top:92px"></i><i class="band" style="left:0;bottom:92px"></i><i class="band" style="right:0;bottom:92px"></i>
 <div class="bezel"></div><div class="screen"><div class="status"><span>5:41</span><span>${iosIcons}</span></div><div class="island"></div>${app}</div><div class="glare"></div></div>`;
const android=`<div class="phone android"><i class="key r" style="top:236px;height:54px"></i><i class="key r" style="top:326px;height:112px"></i><div class="body"></div><div class="bezel"></div>
 <div class="screen"><div class="status"><span>5:41</span><span>${andIcons}</span></div><div class="punch"></div>${app}</div><div class="glare"></div></div>`;
const v=new URLSearchParams(location.search).get('v')||'both',st=document.getElementById('stage');
st.innerHTML={ios,android,both:ios+android}[v];
st.style.width=(v=='both'?1440:720)+'px';st.style.height='1120px';
