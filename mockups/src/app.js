// The screens are pictures of the real app, taken by render.js: Tuesday 22 December 2026 at 3:15 pm.
const NOW='3:15',Q='\u2018';
const iosIcons=`<svg width="19" height="12" fill="#fff"><rect y="8" width="3.2" height="4" rx="1"/><rect x="5" y="5.5" width="3.2" height="6.5" rx="1"/><rect x="10" y="3" width="3.2" height="9" rx="1"/><rect x="15" width="3.2" height="12" rx="1"/></svg>
 <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#fff" stroke-width="2"><path d="M1 4.300a10.7 10.7 0 0 1 15 0M3.7 7.200a6.8 6.8 0 0 1 9.6 0"/><path d="M8.5 11.5 6.3 9.300a3.1 3.1 0 0 1 4.4 0Z" fill="#fff" stroke="none"/></svg>
 <svg width="27" height="13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="#fff" opacity=".45"/><rect x="2" y="2" width="17" height="9" rx="2.4" fill="#fff"/><path d="M25 4.5v4c1.3-.5 1.3-3.5 0-4Z" fill="#fff" opacity=".5"/></svg>`;
const andIcons=`<svg width="18" height="14" viewBox="0 0 18 14" fill="#fff"><path d="M9 14 0 3.200a14 14 0 0 1 18 0Z"/></svg><svg width="14" height="14" fill="#fff"><path d="M14 0v14H0Z"/></svg>
 <svg width="9" height="15" fill="#fff"><path d="M3 0h3v1.500h2a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V2.5a1 1 0 0 1 1-1h2Z"/></svg>`;
// 0: iPhone. 1: Android. 2: iPhone, scrolled down to the new masjid.
const app=i=>`<img class="app" src="assets/app-${['iphone','android','iphone-lower'][i]}.png" alt="">${i?'<div class="home"></div>':''}`; // no bottom bar on the first: it would run through the donation buttons
const ios=`<div class="phone ios"><i class="key l" style="top:168px;height:32px"></i><i class="key l" style="top:232px;height:62px"></i><i class="key l" style="top:308px;height:62px"></i><i class="key r" style="top:262px;height:100px"></i>
 <div class="body"></div><i class="band" style="left:0;top:92px"></i><i class="band" style="right:0;top:92px"></i><i class="band" style="left:0;bottom:92px"></i><i class="band" style="right:0;bottom:92px"></i>
 <div class="bezel"></div><div class="screen"><div class="status"><span>${NOW}</span><span>${iosIcons}</span></div><div class="island"></div>${app(0)}</div><div class="glare"></div></div>`;
const android=`<div class="phone android"><i class="key r" style="top:236px;height:54px"></i><i class="key r" style="top:326px;height:112px"></i><div class="body"></div><div class="bezel"></div>
 <div class="screen"><div class="status"><span>${NOW}</span><span>${andIcons}</span></div><div class="punch"></div>${app(1)}</div><div class="glare"></div></div>`;
const v=new URLSearchParams(location.search).get('v')||'both',st=document.getElementById('stage');
st.innerHTML={ios,android,both:ios+android}[v]||"";
st.style.width=({both:1440,icon:1600}[v]||720)+'px';st.style.height='1120px';
