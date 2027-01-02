import {nextRound} from './next-round.js?v=1';
// 女神之塔：攻略和工具同一頁。沒開房間時進度存在自己的瀏覽器；開房間後全隊同步。
// 房間資料：{v:1, at:時間, m:{p1:'名字'}, c:{'01':'p2','302':'p1'}, u:'16 位向上號碼', h:'大廳下排上排', l:拉桿第幾組, r:'400 四次回答', g:'9 個花盆'}。p1 就是隊長。
import CFG from './artale-db.js?v=1';
const $=i=>document.getElementById(i),on=(b,v)=>b.setAttribute('aria-pressed',v),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let tm;function toast(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tm);tm=setTimeout(()=>$('toast').classList.remove('on'),2600)}
function copy(t,ok){const old=()=>{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();let r=false;try{r=document.execCommand('copy')}catch(e){}x.remove();toast(r?ok:'沒有複製成功，請再按一次。')};navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast(ok),old):old()}

// 在地圖上點一下，找離手指最近的那一個（手機上圓圈很小，不用點很準）
function near(box,e,pts,max){const s=box.querySelector('svg');if(!s||!e.clientX&&!e.clientY)return -1;const r=s.getBoundingClientRect(),v=s.viewBox.baseVal,k=r.width/v.width;let b=-1,d=max;pts.forEach((p,i)=>{const x=Math.hypot(r.left+(p[0]-v.x)*k-e.clientX,r.top+(p[1]-v.y)*k-e.clientY);if(x<d){d=x;b=i}});return b}
const keyTap=(box,f)=>{box.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('[tabindex]')){e.preventDefault();f(e)}}};

/* ---------- 共用進度 ---------- */
const ZERO={u:'0'.repeat(16),h:'00',l:0,r:'----',g:'-'.repeat(9)},OKP={u:v=>/^[0-4]{16}$/.test(v),h:v=>/^[0-4]{2}$/.test(v),l:v=>Number.isInteger(v)&&v>=0&&v<=9,r:v=>/^[-012]{4}$/.test(v),g:v=>/^[-pbk]{9}$/.test(v)};
const prog=d=>{const o={};for(const k in ZERO)o[k]=d&&OKP[k](d[k])?d[k]:ZERO[k];return o},put=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1);
let mine;try{mine=prog(JSON.parse(sessionStorage.getItem('godprog')))}catch(e){mine=prog()}
let st=null,seat='',pick='',code='';
const now=()=>st||mine;
// 先改自己的畫面，再送到房間
// 圖沒變就不重畫
const pic=id=>({set h(v){const e=$(id);if(e.h0!==v){e.h0=v;e.innerHTML=v}}});
function save(fn){if(!st){fn(mine);try{sessionStorage.setItem('godprog',JSON.stringify(mine))}catch(e){}return tools()}change(s=>{fn(s);return s},true)}
// 房間裡有別人時，重來要按兩次
let armed='',at;const many=()=>st&&Object.keys(st.m).length>1;
function again(b,fn){if(!many()||armed===b.id){armed='';clearTimeout(at);b.textContent=b.dataset.o||b.textContent;b.classList.remove('sure');return fn()}
  b.dataset.o=b.dataset.o||b.textContent;armed=b.id;b.textContent='全隊都會清掉，再按一次';b.classList.add('sure');clearTimeout(at);at=setTimeout(()=>{armed='';b.textContent=b.dataset.o;b.classList.remove('sure')},4000)}

/* ---------- 唱片：台灣時間下午 1 點換日，等於用 UTC-5 的星期幾 ---------- */
const CD=[['日','恢宏','紅色','#d3232a'],['一','和諧','橙色','#e07a1f'],['二','恐怖','黃色','#e8c33a'],['三','有趣','紫色','#8b2fa8'],['四','憂鬱','深藍色','#2431b0'],['五','蕭瑟','淺藍色','#2aa3cf'],['六','清雅','綠色','#2f9b3a']];
const cdDay=ms=>new Date(ms-5*3600e3).getUTCDay();
function cds(){const t=Date.now(),d=cdDay(t),c=CD[d],x=CD[(d+1)%7],am=new Date(t+8*3600e3).getUTCHours()<13;
  $('cdNow').innerHTML=`<i class="disc" style="background:${c[3]}"></i><div><small>現在放這張</small><strong>${c[2]}唱片</strong><span>${c[1]}音樂，${am?'今天':'明天'}下午 1 點換成${x[2]}</span></div>`;
  $('cds').innerHTML=[1,2,3,4,5,6,0].map(i=>`<li class="${i===d?'on':''}">星期${CD[i][0]}<i class="disc" style="background:${CD[i][3]}"></i>${CD[i][2]}<small>${CD[i][1]}</small></li>`).join('')}
cds();setInterval(cds,60000);

/* ---------- 倉庫：由上到下的出現順序，一步一步走（自己看，不同步） ---------- */
const SL=[10,4,5,3,13,9,14,1],SR=[15,7,2,11,6,12,8],SP=[];SL.forEach((n,i)=>SP[n]={L:1,y:68+i*74,f:8-i});SR.forEach((n,i)=>SP[n]={L:0,y:105+i*74,f:7-i});let sn=1;
const sd=o=>(o.L?'左邊':'右邊')+'第 '+o.f+' 層';
function store(){const c=SP[sn],x=SP[sn+1];let h='<rect width="600" height="612" fill="#4b4260"/><rect x="225" width="150" height="612" fill="#3a3350"/><g stroke="#c69a55" stroke-width="9"><path d="M284 40V580M316 40V580"/><path stroke-dasharray="6 20" stroke-width="32" d="M300 44V580"/></g>';
  for(let n=1;n<16;n++){const o=SP[n],X=o.L?10:390,cur=n===sn,nx=n===sn+1,done=n<sn;
    h+=`<g data-n="${n}" style="cursor:pointer"${done?' opacity=".45"':''}><rect x="${X}" y="${o.y-56}" width="200" height="66" rx="12" fill="${cur?'#c2185b':done?'#6d6280':'#8d6f8f'}"${cur?' stroke="#fff3b8" stroke-width="9"':nx?' stroke="#ffe58a" stroke-width="6" stroke-dasharray="14 9"':''}/><text x="${X+(cur||nx?62:100)}" y="${o.y-7}" text-anchor="middle" font-size="44" fill="#fff">${n}</text>${cur||nx?`<text x="${X+142}" y="${o.y-12}" text-anchor="middle" font-size="31" fill="${cur?'#fff3b8':'#ffe58a'}">${cur?'現在':'下一隻'}</text>`:''}</g>`}
  $('storePic').innerHTML=`<svg class="pic" viewBox="0 0 600 612" role="img" aria-label="第 ${sn} 隻在${sd(c)}">${h}</svg>`;
  $('stNow').textContent=`第 ${sn} 隻：${sd(c)}`;
  $('stMove').innerHTML=x?`下一隻<b>${x.y<c.y?'往上':'往下'}</b>，${sd(x)}`:'<b>最後一隻，打死會掉碎片 2。</b>';
  $('stPrev').disabled=sn===1;$('stNext').disabled=sn===15}
$('storePic').onclick=e=>{const g=e.target.closest('[data-n]');if(g){sn=+g.dataset.n;store()}};
$('stNext').onclick=()=>{if(sn<15){sn++;store()}};$('stPrev').onclick=()=>{if(sn>1){sn--;store()}};$('stZero').onclick=()=>{sn=1;store()};store();

/* ---------- 400：4 個人分三個平台的 15 種站法，照四次回答篩選 ---------- */
const Q=[['全空',[0,0,0]],['隊長站左',[1,0,0]],['隊長站中',[0,1,0]],['隊長站右',[0,0,1]]],ALL=[];for(let a=0;a<5;a++)for(let b=0;b<5-a;b++)ALL.push([a,b,4-a-b]);
const hit=(t,g)=>t.reduce((n,x,i)=>n+(x===g[i]),0),left=r=>ALL.filter(t=>[...r].every((v,i)=>v==='-'||hit(t,Q[i][1])===+v));
$('ask').innerHTML=Q.map((q,i)=>`<div class="ask"><span>${q[0]}</span>${[0,1,2].map(v=>`<button type="button" data-i="${i}" data-v="${v}" aria-label="${q[0]}，${v} 個正確">${v}</button>`).join('')}</div>`).join('');
function seal(){const R=now().r,L=left(R),one=L.length===1;document.querySelectorAll('#ask button').forEach(b=>{const i=+b.dataset.i,v=b.dataset.v;on(b,R[i]===v);b.disabled=R[i]!==v&&!left(put(R,i,v)).length});
  $('ansCopy').disabled=!one;$('ans').innerHTML=(one?L[0]:['？','？','？']).map((n,i)=>`<div><small>${['左','中','右'][i]}</small><b>${n}</b></div>`).join('')+`<p>${one?'照這樣站，隊長再問一次就過關':R!=='----'?`還有 ${L.length} 種可能，繼續點`:'點完下面的數字，這裡會出現答案'}</p>`}
$('ask').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,v=now().r[i]===b.dataset.v?'-':b.dataset.v;save(s=>{s.r=put(s.r,i,v)})};
$('ansZero').onclick=e=>again(e.currentTarget,()=>save(s=>{s.r=ZERO.r}));$('ansCopy').onclick=()=>copy(left(now().r)[0].join(''),'答案已複製，貼到隊伍頻道。');

/* ---------- 大廳：四間房的位置，和 302、301 中間的兩排平台 ---------- */
const wid=c=>c.charCodeAt(0)>255?2:1.2,fit=s=>{const a=[...String(s)];if(a.reduce((n,c)=>n+wid(c),0)<=10)return a.join('');let n=0,o='';for(const c of a){n+=wid(c);if(n>8)break;o+=c}return o+'…'};
function pill(y,n,t,r){const x=r?456:36,c=x+97;if(n==='入口')return `<rect x="${x}" y="${y-31}" width="194" height="62" rx="31" fill="#fffaf0"/><text x="${c}" y="${y+14}" text-anchor="middle" font-size="38" fill="#3a2f25">${t}</text>`;
  const k=st&&st.c[n],i=k?SEATS.indexOf(k):-1,me=k&&k===pick;return `<g class="slot" role="button" tabindex="0" data-room="${n}" aria-label="${n}，${t}，${k?esc(st.m[k])+' 已認領':'還沒有人'}"><rect x="${r?262:30}" y="${y-62}" width="${r?392:398}" height="124" fill="transparent"/><rect x="${x}" y="${y-50}" width="194" height="100" rx="24" fill="${k?COL[i][0]:'#fffaf0'}" stroke="${me?'#ffd21f':k?'#3a2f25':'#a4602a'}" stroke-width="${me?9:5}"${k?'':' stroke-dasharray="14 8"'}/><text x="${c}" y="${y-8}" text-anchor="middle" font-size="32" fill="${k?COL[i][1]:'#3a2f25'}">${t}</text><text x="${c}" y="${y+33}" text-anchor="middle" font-size="34" fill="${k?COL[i][1]:'#a4602a'}">${k?esc(fit(st.m[k])):'點我認領'}</text></g>`}
function hall(){const H=now().h,R=[[95,'303','誰都可以',1],[365,'302','物理打',1],[930,'301','法師打',0],[1225,'入口','易克在這',1],[1470,'304','打箱子',1]];
  let h='<image href="party-img/goddess-map-hall.jpg" width="684" height="1710"/>'+R.map(([y,n,t,r])=>`<rect x="267" y="${y-38}" width="156" height="76" rx="16" fill="${n==='入口'?'#54495f':'#3a2f25'}" stroke="#ffd98a" stroke-width="5"/><text x="345" y="${y+20}" text-anchor="middle" font-size="${n==='入口'?50:58}" fill="#ffd98a">${n}</text>${pill(y,n,t,r)}`).join('');
  [[822,0,'下排'],[642,1,'上排']].forEach(([y,k,t])=>{h+=`<text x="118" y="${y+12}" text-anchor="middle" font-size="40" fill="#ffd98a">${t}</text>`;[480,398,296,212].forEach((x,i)=>{const v=i+1,me=+H[k]===v;h+=`<g class="slot" role="button" tabindex="0" data-h="${k}" data-v="${v}" aria-pressed="${me}" aria-label="${t} ${v} 號"><rect x="${x-43}" y="${y-62}" width="86" height="116" fill="transparent"/><circle cx="${x}" cy="${y}" r="37" fill="${me?'#ffd21f':'#fffaf0'}" stroke="#3a2f25" stroke-width="${me?9:5}"/><text x="${x}" y="${y+17}" text-anchor="middle" font-size="48" fill="#3a2f25">${v}</text></g>`})});
  const f=document.activeElement,fk=f&&f.dataset&&f.dataset.room?`[data-room="${f.dataset.room}"]`:f&&f.dataset&&f.dataset.h?`[data-h="${f.dataset.h}"][data-v="${f.dataset.v}"]`:'';
  pic('hallPic').h=`<svg class="pic" viewBox="0 0 684 1710" role="group" aria-label="大廳由上到下：303、302、兩排平台、301、入口、304">${h}</svg>`;if(fk){const e=$('hallPic').querySelector(fk);e&&e.focus({preventScroll:true})}
  const any=H!=='00',full=!H.includes('0');pic('hallOut').h=any?`下排 <b>${+H[0]||'？'}</b>、上排 <b>${+H[1]||'？'}</b>`:'踩對哪一格，就點圖上那一格';$('hallCopy').disabled=!full}
const tapH=g=>{const k=+g.dataset.h,v=now().h[k]===g.dataset.v?'0':g.dataset.v;save(s=>{s.h=put(s.h,k,v)})};
const hallTap=e=>{const g=e.target.closest('[data-h]'),r=e.target.closest('[data-room]');if(g)tapH(g);else if(r)claim(r.dataset.room)};$('hallPic').onclick=hallTap;keyTap($('hallPic'),hallTap);
$('hallZero').onclick=e=>again(e.currentTarget,()=>save(s=>{s.h=ZERO.h}));$('hallCopy').onclick=()=>copy(now().h,'號碼已複製，貼到隊伍頻道。');
// 304：箱子座標取自原版地圖資料
{const B=[[-783,-402],[-1063,-223],[-464,-42],[-796,17],[-1061,77],[908,-282],[504,-223],[767,-103],[461,-43],[1058,17]],s=1400/2247;
  pic('darkPic').h=`<svg class="gmap" viewBox="0 0 1400 448" role="img" aria-label="304 房 10 個箱子的位置：左邊 5 個、右邊 5 個，中間是出口"><image href="party-img/goddess-map-304.jpg" width="1400" height="448"/>${B.map(([x,y],i)=>`<circle cx="${Math.round((x+1116)*s)}" cy="${Math.round((y+405+110)*s-30)}" r="40" fill="#ffd21f" stroke="#3a2f25" stroke-width="6"/><text x="${Math.round((x+1116)*s)}" y="${Math.round((y+405+110)*s-12)}" text-anchor="middle" font-size="50" font-weight="800" fill="#3a2f25">${i+1}</text>`).join('')}<text x="716" y="180" text-anchor="middle" font-size="46" font-weight="800" fill="#ffd98a">出口</text></svg>`}

/* ---------- 向上通道：第 1、3 段繩子在右邊，第 2、4 段在左邊 ---------- */
let seg=0;const segs=u=>[0,1,2,3].map(g=>u.slice(g*4,g*4+4)),upText=u=>segs(u).filter(x=>x!=='0000').map(x=>x.replace(/0/g,'＿')).join(' ');
function up(){const u=now().u,S=segs(u),L=seg%2,next=S[seg].indexOf('0');
  $('upSeg').innerHTML=S.map((x,g)=>`<button type="button" data-g="${g}" aria-pressed="${g===seg}"><small>第 ${g+1} 段${x.includes('0')?'':' ✓'}</small>${x.replace(/0/g,'＿')}</button>`).join('');
  $('rows').innerHTML=`<p class="rope ${L?'l':''}">繩子在${L?'左':'右'}邊，從那邊數 1</p>`+[3,2,1,0].map(r=>`<div class="row${r===next?' next':''}"><span>${r===3?'最上排':r===0?'最下排':'第 '+(r+1)+' 排'}</span>${(L?[1,2,3,4]:[4,3,2,1]).map(v=>`<button type="button" data-k="${seg*4+r}" data-v="${v}" aria-pressed="${+S[seg][r]===v}" aria-label="第 ${seg+1} 段由下往上第 ${r+1} 排，${v} 號">${v}</button>`).join('')}</div>`).join('');
  $('upCopy').disabled=!upText(u)}
$('upSeg').onclick=e=>{const b=e.target.closest('button');if(b){seg=+b.dataset.g;up()}};
$('rows').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k,v=now().u[k]===b.dataset.v?'0':b.dataset.v,g=seg;save(s=>{s.u=put(s.u,k,v)});if(v!=='0'&&g<3&&!segs(now().u)[g].includes('0'))setTimeout(()=>{if(seg===g){seg++;up()}},450)};
$('upZero').onclick=e=>again(e.currentTarget,()=>{seg=0;save(s=>{s.u=ZERO.u})});$('upCopy').onclick=()=>copy(upText(now().u),'號碼已複製，貼到隊伍頻道。');

/* ---------- 拉桿：10 組，按下一步自動換 ---------- */
const LV=['12','13','14','15','23','24','25','34','35','45'];
function lever(){const n=now().l,c=LV[n],b=n?LV[n-1]:'',dn=[...c].filter(x=>!b.includes(x)),ub=[...b].filter(x=>!c.includes(x));
  $('lvPic').innerHTML=[1,2,3,4,5].map(x=>{const d=c.includes(x),w=d&&dn.includes(String(x));return `<div class="lev${d?' dn':''}${x%2?'':' hi'}"><b>${x}</b><svg viewBox="0 0 40 60" aria-hidden="true"><rect x="6" y="8" width="18" height="44" rx="5" fill="currentColor" opacity=".35"/><path d="M15 30 L32 ${d?48:12}" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="${d?48:12}" r="7" fill="#d3232a"/></svg><small>${d?(w&&n?'敲下來':'朝下'):ub.includes(String(x))?'敲回去':'朝上'}</small></div>`}).join('');
  $('lvNow').textContent=`${[...c].join('、')} 朝下`;$('lvMove').innerHTML=(n?`把 <b>${ub.join('、')}</b> 敲回去，再敲 <b>${dn.join('、')}</b>`:'其他三個朝上')+`<br>第 ${n+1} 組，共 10 組`;
  $('lvPrev').disabled=!n;$('lvNext').disabled=n===9}
const goL=d=>{const n=Math.max(0,Math.min(9,now().l+d));save(s=>{s.l=n})};
$('lvNext').onclick=()=>goL(1);$('lvPrev').onclick=()=>goL(-1);$('lvZero').onclick=e=>again(e.currentTarget,()=>save(s=>{s.l=0}));

/* ---------- 庭園：9 個空花盆。k＝王盆（種不出花）b＝黑花 p＝種過了。位置取自原版地圖資料，並用直播核對 ---------- */
const POT=[['左上左',-870,-701],['左中左',-870,-341],['左中右',-639,-341],['左下中',-755,19],['右上中',315,-701],['右中左',200,-339],['右中中',315,-339],['右下左',200,20],['右下右',430,20]],MK={k:['王盆','#ffd21f','#3a2f25'],b:['黑花','#1d1a18','#ffd98a'],p:['種過','#f7a8c4','#5b1230'],'-':['','#fffaf0','#3a2f25']};
let brush='k';
// 圓圈的位置；右邊相鄰的兩盆往外推一點，手指才分得開
const PP=POT.map(([n,x,y])=>[Math.round((x+1019)*1400/1610)+({'右中左':-22,'右中中':22}[n]||0),Math.round((y+909)*1400/1610)-36]);
function garden(){const G=now().g,s=1400/1610,X=x=>Math.round((x+1019)*s),Y=y=>Math.round((y+909)*s);
  pic('potPic').h=`<svg class="gmap" viewBox="60 0 1270 956" role="group" aria-label="庭園 9 個空花盆和 9 隻食人花的位置"><image href="party-img/goddess-map-garden.jpg" width="1400" height="956"/>${[[-289,-757,1],[-95,-552,2],[-418,-448,1],[-348,-199,2],[-246,30,3]].map(([x,y,n])=>`<rect x="${X(x)-88}" y="${Y(y)-34}" width="176" height="58" rx="29" fill="#a8392b"/><text x="${X(x)}" y="${Y(y)+8}" text-anchor="middle" font-size="40" font-weight="800" fill="#fff">花 ${n} 隻</text>`).join('')}${POT.map(([n],i)=>{const m=MK[G[i]],on=G[i]!=='-',[px,py]=PP[i];return `<g data-p="${i}" role="button" tabindex="0" aria-label="${n}，${m[0]||'空盆'}"><circle cx="${px}" cy="${py}" r="58" fill="${m[1]}" stroke="${G[i]==='k'?'#a8392b':'#3a2f25'}" stroke-width="${G[i]==='k'?12:6}"/><text x="${px}" y="${py+(on?14:18)}" text-anchor="middle" font-size="${on?42:52}" font-weight="800" fill="${m[2]}">${m[0]||n[2]}</text></g>`}).join('')}</svg>`;
  document.querySelectorAll('#brush button').forEach(b=>on(b,b.dataset.b===brush));
  const k=G.indexOf('k'),b=G.indexOf('b'),t=[...G].filter(x=>x!=='-').length;
  $('potOut').innerHTML=k<0&&b<0?'先選上面要標什麼，再點花盆':`${k<0?'王盆還沒找到':'王盆 <b>'+POT[k][0]+'</b>'}${b<0?'':'、黑花 <b>'+POT[b][0]+'</b>'}`;$('potN').textContent=`標了 ${t}／9 盆`;$('potCopy').disabled=k<0&&b<0}
const tapP=e=>{const b=e.target.closest('[data-p]'),i=e.type==='keydown'?+b.dataset.p:near($('potPic'),e,PP,34);if(i<0)return;const v=now().g[i]===brush?'-':brush;save(s=>{if(v==='k'||v==='b')s.g=s.g.replace(v,'-');s.g=put(s.g,i,v)})};
$('potPic').onclick=tapP;keyTap($('potPic'),tapP);$('brush').onclick=e=>{const b=e.target.closest('button');if(b){brush=b.dataset.b;garden()}};
$('potZero').onclick=e=>again(e.currentTarget,()=>save(s=>{s.g=ZERO.g}));$('potCopy').onclick=()=>{const G=now().g,k=G.indexOf('k'),b=G.indexOf('b');copy([k<0?'':'王盆 '+POT[k][0],b<0?'':'黑花 '+POT[b][0]].filter(Boolean).join('，'),'已複製，貼到隊伍頻道。')};

/* ---------- 攻略／工具切換：同一頁，停在原本那一關 ---------- */
// 工具的順序照經驗團：入口、CD、400、散步路，其他房間，最後王關。攻略照碎片 1～6
const ORD={g:['cloud','walk','store','cd','seal','hall','up','statue','boss'],t:['cloud','cd','seal','walk','store','hall','up','statue','boss']};
function order(t){const J=document.querySelector('.jump'),end=$('reward'),je=J.querySelector('[href="#reward"]');ORD[t?'t':'g'].forEach(i=>{end.before($(i));je.before(J.querySelector(`[href="#${i}"]`))})}
function mode(t,keep){if(document.body.classList.contains('qjo'))qj(false);const S=[...document.querySelectorAll('main section[id]')],vis=e=>e.offsetParent!==null;let a=null,y=0;
  if(keep){a=S.find(e=>vis(e)&&e.getBoundingClientRect().bottom>130);y=a?a.getBoundingClientRect().top:0}
  const nx=a&&S.slice(S.indexOf(a));document.body.classList.toggle('tl',t);order(t);document.querySelectorAll('#mode button').forEach(b=>on(b,(b.dataset.m==='t')===t));try{sessionStorage.setItem('godmode',t?'t':'g')}catch(e){}
  if(a){const e=nx.find(vis)||S.filter(vis).pop();scrollBy({top:e.getBoundingClientRect().top-(e===a?Math.max(y,70):70),behavior:'instant'})}}
$('mode').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.m==='t';if(t&&document.body.classList.contains('tl'))$('room').scrollIntoView();else mode(t,true)};

/* ---------- 總表左右滑：右邊還有才顯示箭頭 ---------- */
const ovs=()=>{const e=$('ovs'),w=$('ovw').classList;w.toggle('on',e.scrollLeft>2);w.toggle('more',e.scrollWidth-e.clientWidth-e.scrollLeft>4)};
$('ovs').addEventListener('scroll',ovs,{passive:true});new ResizeObserver(ovs).observe($('ovs'));

/* ---------- 右下角快速跳關 ---------- */
const QI={all:'M5 6h14M5 12h14M5 18h9',before:'M6 21V4h11l-2.500 4L17 12H6',cloud:'M7 18a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 9a4.500 4.500 0 0 1 0 9z',walk:'M4 20h5v-5h5v-5h5V5',store:'M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8',cd:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',seal:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 15v2',hall:'M6 21V9a6 6 0 0 1 12 0v12M4 21h16M14.500 14h.01',up:'M12 20V5M6 11l6-6 6 6',statue:'M5 9h4a2 2 0 1 1 4 0h5v4a2 2 0 1 0 0 4v3H5z',boss:'M12 21v-8M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 18c-3 0-5-1-6-3M12 18c3 0 5-1 6-3M12 9h.01',reward:'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',room:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 11a3 3 0 1 0 0-6M17 14c2.500.5 4 2.500 4 6'},
  QN={all:'總表',before:'進場前',cloud:'入口',walk:'散步路',store:'倉庫',cd:'CD',seal:'400',hall:'大廳',up:'向上',statue:'拼神像',boss:'王關',reward:'獎勵',room:'房間'};
function qjFill(){const ids=['room',...[...document.querySelectorAll('.jump a')].filter(a=>a.offsetParent).map(a=>a.hash.slice(1))],B=$('qj').getBoundingClientRect();
  // 畫面上半部正在看的那一關
  let cur='';ids.forEach(i=>{const t=$(i).getBoundingClientRect();if(t.top<innerHeight*.4&&t.bottom>100)cur=i});
  $('qjList').innerHTML=ids.map((i,n)=>`<a href="#${i}" class="${['cloud','cd','seal','walk'].includes(i)?'xpl':''}${i===cur?' cur':''}"${i===cur?' aria-current="true"':''} style="--i:${n}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${QI[i]}"/></svg></i>${QN[i]}</a>`).join('');
  // 每一格都從按鈕的位置飛出來
  const P=$('qjPanel'),W=P.offsetWidth,H=P.offsetHeight;[...$('qjList').children].forEach(a=>{a.style.setProperty('--dx',W-41-(a.offsetLeft+a.offsetWidth/2)+'px');a.style.setProperty('--dy',H+40-(a.offsetTop+a.offsetHeight/2)+'px')})}
function qj(o,back){if(o)qjFill();document.body.classList.toggle('qjo',o);$('qj').setAttribute('aria-expanded',o);$('qj').setAttribute('aria-label',o?'關閉快速跳關':'快速跳關');$('qjPanel').inert=!o;if(!o&&back)$('qj').focus({preventScroll:true})}
$('qj').onclick=()=>qj(!document.body.classList.contains('qjo'));$('qjBack').onclick=()=>qj(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('qjo'))qj(false,true)});
$('qjList').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const s=$(a.hash.slice(1));qj(false);s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});s.classList.remove('hi');void s.offsetWidth;s.classList.add('hi');setTimeout(()=>s.classList.remove('hi'),1400)};

/* ---------- 隊伍房間（做法和 101 分工房間一樣） ---------- */
const SEATS=['p1','p2','p3','p4','p5','p6'],SLOTS=MAPGOD.ids,ROOMS=['301','302','303','304'],COL=[['#ffd5d0','#7d1a10'],['#cfe0ff','#123c86'],['#ffe58a','#5a4300'],['#c9f0c4','#1d5a18'],['#e3d2f7','#4b1d7d'],['#c8eef0','#0f5257']];
const tidy=s=>[...String(s||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').trim()].slice(0,10).join(''),okCode=c=>/^[0-9]{6}$/.test(c),newCode=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%1e6).padStart(6,'0');
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!new URLSearchParams(location.search).has('live');
// 伺服器來的資料也檢查過才畫
function clean(d){if(!d||typeof d!=='object')return null;const m={},c={};SEATS.forEach(k=>{const n=d.m&&typeof d.m[k]==='string'?tidy(d.m[k]):'';if(n)m[k]=n});[...SLOTS,...ROOMS].forEach(k=>{const v=d.c&&d.c[k];if(m[v])c[k]=v});return {v:1,m,c,...prog(d)}}
const blank=()=>({v:1,m:{},c:{},...prog(mine)});
let db;
async function connect(){if(db)return db;
  if(LOCAL){const K='roomgod:',L={},rd=c=>{try{return clean(JSON.parse(localStorage.getItem(K+c)))}catch(e){return null}};
    addEventListener('storage',e=>{if(e.key&&e.key.startsWith(K)&&L[e.key.slice(K.length)])L[e.key.slice(K.length)](rd(e.key.slice(K.length)))});
    return db={tx:async(c,fn,make)=>{const o=rd(c);if(!make&&!o)throw Error('none');if(make&&o)throw Error('used');const n=fn(o||blank());localStorage.setItem(K+c,JSON.stringify(n));L[c]&&L[c](rd(c));return n},sub:(c,cb)=>{L[c]=cb;cb(rd(c));return()=>delete L[c]}}}
  const v='https://www.gstatic.com/firebasejs/10.12.0/',A=await import(v+'firebase-app.js'),F=await import(v+'firebase-firestore.js'),f=F.getFirestore(A.initializeApp(CFG)),ref=c=>F.doc(f,'pqgoddess',c);
  return db={tx:(c,fn,make)=>F.runTransaction(f,async t=>{const s=await t.get(ref(c));if(!make&&!s.exists())throw Error('none');const d=s.exists()?s.data():null;if(make&&d&&Date.now()-(d.at?d.at.toMillis():0)<864e5)throw Error('used');const n=fn(d&&!make?clean(d):blank());t.set(ref(c),{...n,at:F.serverTimestamp()});return n}),
    sub:(c,cb,bad)=>F.onSnapshot(ref(c),{includeMetadataChanges:true},s=>cb(s.exists()?clean(s.data()):null,s.metadata.fromCache),bad)}}
class Say extends Error{}
const why=e=>e instanceof Say?e.message:e.message==='none'?'找不到這個房間，請再確認房號。':e.code==='permission-denied'?'房間服務還沒開通。':'連線不順，請再試一次。';
let off=null,NX=null;
// 本機測試時每個分頁當成不同人
const box=()=>LOCAL?sessionStorage:localStorage,mem={get:c=>{try{return JSON.parse(box().getItem('roomgodme:'+c))||{}}catch(e){return {}}},set:(c,v)=>{try{v?box().setItem('roomgodme:'+c,JSON.stringify(v)):box().removeItem('roomgodme:'+c)}catch(e){}}};
const leader=s=>SEATS.find(k=>s.m[k]),find=(s,n)=>n?SEATS.find(k=>s.m[k]===n)||'':'',myName=()=>mem.get(code).name,isL=()=>st&&seat&&leader(st)===seat;
// 一次送一個，連點也不會互相蓋掉；失敗就回到房間裡真正的資料
let line=Promise.resolve(),srv=null,wait=[];
// 先改自己的畫面、背後再送雲端，點了馬上有反應；還沒送完的先疊在雲端資料上，失敗就自動退回。疊上去的動作重做一次結果也要一樣
function merge(){st=structuredClone(srv);wait.forEach(f=>{try{const s=structuredClone(st);st=f(s)||s}catch(e){}})}
function change(fn,fast){const c=code,live=()=>fast&&srv&&c===code;if(live()){wait.push(fn);merge();draw()}
  return line=line.then(async()=>{let ok=false;try{const n=await (await connect()).tx(c,fn);ok=true;if(live())srv=clean(n)}catch(e){toast(why(e))}
    if(live()){wait=wait.filter(f=>f!==fn);merge();draw()}return ok})}
function swap(s,a,b){if(a===b)return s;const x=s.m[a],y=s.m[b];delete s.m[a];delete s.m[b];if(y)s.m[a]=y;if(x)s.m[b]=x;Object.keys(s.c).forEach(i=>{s.c[i]=s.c[i]===a?b:s.c[i]===b?a:s.c[i]});return s}
// 隊長一定在 p1，之後新加入的人才不會誤當隊長
const fix=s=>{const l=leader(s);return l?swap(s,'p1',l):s};
const boss=s=>{if(s.m[leader(s)]!==myName())throw new Say('你已經不是隊長了。');return s},still=(s,n)=>{const k=find(s,n);if(!k)throw new Say(`「${n}」已經離開了。`);return k};
function sit(s,name){fix(s);if(Object.values(s.m).includes(name))throw new Say('這個名字已經有人用了，請換一個。');const k=SEATS.find(x=>!s.m[x]);if(!k)throw new Say('房間已經滿 6 人了。');s.m[k]=name;return k}
const link=c=>{const u=new URL(location.href);u.hash='';c?u.searchParams.set('room',c):u.searchParams.delete('room');return u.href};
async function enter(make){const name=tidy($('name').value);$('nerr').hidden=!!name;$('name').classList.toggle('bad',!name);if(!name){$('name').focus();return}
  let c=make?newCode():$('code').value.trim();if(!okCode(c)){$('code').focus();return toast('房號是 6 位數字。')}
  $('create').disabled=$('join').disabled=true;let k='';
  try{const d=await connect();for(let i=0;;i++){try{await d.tx(c,s=>{k=sit(s,name);return s},make);break}catch(e){if(e.message!=='used'||i>7)throw e;c=newCode()}}mem.set(c,{seat:k,name});try{localStorage.setItem('room101name',name)}catch(e){}await open(c)}catch(e){toast(why(e))}
  $('create').disabled=$('join').disabled=false}
async function open(c){code=c;const me=mem.get(c);seat=me.seat||'';pick=seat;history.replaceState(null,'',link(c));$('rc').textContent=c;$('rOut').hidden=true;$('rIn').hidden=false;document.body.classList.add('inroom');st=srv=null;wait=[];$('toast').classList.remove('on');live('連線中',1);
  try{const d=await connect();off&&off();off=d.sub(c,(s,cache)=>{if(!s){close('找不到這個房間，請再確認房號。');return}
    const n=mem.get(c).name,k=find(s,n);if(!k){mem.set(c,null);close('你已被移出房間，需要的話可以重新加入。',c);return}
    const was=st&&!isL(),pn=st&&st.m[pick];if(k!==seat)mem.set(c,{seat:k,name:n});seat=k;srv=s;merge();pick=isL()&&find(s,pn)||seat;if(was&&isL())toast('你現在是隊長了。');live(cache?'重新連線中':'即時同步中',cache);draw()},e=>{live('連線中斷',1);toast(why(e))})}catch(e){live('連線中斷',1);toast(why(e))}}
function close(msg,c){off&&off();off=null;if(st){mine=prog(st);try{sessionStorage.setItem('godprog',JSON.stringify(mine))}catch(e){}}st=srv=null;wait=[];seat='';$('rIn').hidden=true;$('rOut').hidden=false;document.body.classList.remove('inroom');$('mk').hidden=!!c;if(c)$('code').value=c;else history.replaceState(null,'',link());draw();if(msg)toast(msg)}
function live(t,bad){$('live').textContent=t;$('live').classList.toggle('off',!!bad)}
function tools(){seal();hall();up();lever();garden()}
let arm='',at2;const key=i=>i+':'+(i==='clear'||i==='fresh'?'':st.m[pick]),btn=(i,t,t2)=>{const o=arm===key(i);$(i).textContent=o?t2:t;$(i).classList.toggle('sure',o)};
function twice(i){clearTimeout(at2);if(arm===key(i)){arm='';return true}arm=key(i);at2=setTimeout(()=>{arm='';st&&draw()},4000);draw();return false}
function draw(){tools();const inr=!!st;if(NX)NX.seen(inr?Object.keys(st.c).length+Object.keys(ZERO).reduce((n,k)=>n+(st[k]!==ZERO[k]?1:0),0):0);$('ldr').hidden=!inr;if(inr)$('ldr').textContent='現在隊長：'+st.m[leader(st)]+(isL()?'（你）。你出關卡前，先換隊長':'');
  if(!inr){pic('cloudMap').h=MAPGOD.clouds();$('cloudPick').innerHTML='';$('cloudN').textContent='';$('roomTag').textContent='（開房）';return}
  const L=leader(st),b=isL(),pi=SEATS.indexOf(pick),got=SLOTS.filter(x=>st.c[x]===pick),cnt=SLOTS.filter(x=>st.c[x]).length;
  $('seats').innerHTML=SEATS.map((k,i)=>st.m[k]?`<button type="button" class="seat" data-k="${k}" style="background:${COL[i][0]};color:${COL[i][1]}" aria-pressed="${pick===k}"${b||k===seat?'':' disabled'}>${esc(st.m[k])}<small>${[k===L?'隊長':'',k===seat?'你':''].filter(Boolean).join('・')||'隊友'}</small></button>`:`<div class="seat empty">空位<small>${i+1} 號</small></div>`).join('');
  $('tip').textContent=b?'遊戲裡換了隊長，這裡也要換：點隊友的名字，按「換他當隊長」。':'往下滑就能認領雲、記號碼，全隊一起更新。';
  $('tools').hidden=!b;$('add').hidden=SEATS.every(k=>st.m[k]);$('who').hidden=!b||pick===seat;$('wn').textContent='正在幫「'+st.m[pick]+'」選';btn('clear','只清認領','再按一次就清空');btn('fresh','只清號碼','再按一次就清掉');btn('give','換他當隊長','再按一次就換');btn('kick','請他離開','再按一次就移出');
  $('roomTag').textContent='（房間中）';$('myCloud').textContent=(pick===seat?'我的雲：':'幫「'+st.m[pick]+'」選：')+(got.map(Number).join('、')||'直接點圖上的雲，再點一次取消');
  $('cloudN').textContent=cnt===20?'✓ 20 片都有人':'還有 '+(20-cnt)+' 片沒人';
  const f=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.slot:null,slot=id=>{const k=st.c[id];if(!k)return null;const i=SEATS.indexOf(k);return {name:st.m[k],bg:COL[i][0],fg:COL[i][1],me:k===pick}};
  pic('cloudMap').h=MAPGOD.clouds({slot});
  $('cloudPick').innerHTML=SEATS.map((k,i)=>{const g=SLOTS.filter(x=>st.c[x]===k);return st.m[k]&&g.length?`<span style="background:${COL[i][0]};color:${COL[i][1]}"><b>${esc(st.m[k])}</b> ${g.map(Number).join('、')}</span>`:''}).join('');
  if(f){const e=document.querySelector(`#cloudMap [data-slot="${f}"]`);e&&e.focus({preventScroll:true})}}
const claim=id=>{if(st)tap(id);else{toast('先開房間，就能認領。');$('room').scrollIntoView()}};
function tap(id){const n=st.m[pick],own=pick===seat,drop=st.c[id]===pick;change(s=>{if(!own)boss(s);const who=still(s,n),v=s.c[id];
  if(drop){if(v===who)delete s.c[id];return s}
  if(v===who)return s;
  if(v&&s.m[leader(s)]!==myName())throw new Say(`「${s.m[v]}」已經認領了，請隊長調整。`);
  s.c[id]=who;return s},true)}
const cloudTap=e=>{const g=e.target.closest('[data-slot]'),i=e.type==='keydown'?SLOTS.indexOf(g&&g.dataset.slot):near($('cloudMap'),e,MAPGOD.pts,34);if(i>=0||!st)claim(SLOTS[i])};$('cloudMap').onclick=cloudTap;keyTap($('cloudMap'),cloudTap);
$('seats').onclick=e=>{const b=e.target.closest('button');if(b&&(isL()||b.dataset.k===seat)){pick=b.dataset.k;draw()}};
$('name').oninput=()=>{if(tidy($('name').value)){$('nerr').hidden=true;$('name').classList.remove('bad')}};
$('create').onclick=()=>enter(true);$('join').onclick=()=>enter(false);$('code').onkeydown=e=>{if(e.key==='Enter')enter(false)};
$('name').onkeydown=e=>{if(e.key==='Enter'&&okCode($('code').value.trim()))enter(false)};
$('add').onclick=()=>{const n=tidy(prompt('隊友的名字')||'');if(n)change(s=>{sit(boss(s),n);return s})};
const drop=(s,k)=>{delete s.m[k];Object.keys(s.c).forEach(x=>{if(s.c[x]===k)delete s.c[x]});return fix(s)};
$('clear').onclick=()=>{if(twice('clear'))change(s=>{boss(s).c={};return s},true).then(()=>st&&draw())};
$('fresh').onclick=()=>{if(twice('fresh')){seg=0;sn=1;store();change(s=>Object.assign(boss(s),ZERO),true).then(()=>st&&draw())}};
$('kick').onclick=async()=>{const n=st.m[pick];if(twice('kick')&&await change(s=>drop(boss(s),still(s,n))))toast(`已請「${n}」離開。`);st&&draw()};
$('give').onclick=async()=>{const n=st.m[pick];if(twice('give')&&await change(s=>swap(boss(s),leader(s),still(s,n))))toast(`隊長換成「${n}」了。`);st&&draw()};
$('leave').onclick=async()=>{const c=code,n=myName();off&&off();off=null;if(await change(s=>{const k=find(s,n);return k?drop(s,k):s})){mem.set(c,null);close('已離開房間。')}else open(c)};
$('link').onclick=()=>copy(link(code),'連結已複製，貼給隊友就好。');
/* ---------- 下一場：認領、號碼、拉桿、王盆、向上數字、倉庫步驟全部清空 ---------- */
NX=nextRound({toast,room:()=>!!st,lead:isL,own:()=>{seg=0;sn=1;brush='k';store();tools()},all:()=>{if(st)return change(s=>{boss(s).c={};return Object.assign(s,ZERO)},true);save(s=>Object.assign(s,ZERO))}});
/* ---------- 開頁 ---------- */
if(LOCAL){$('warn').hidden=false;$('warn').textContent='本機測試版：只有這台電腦的瀏覽器會同步。'}
$('walkMap').innerHTML=MAPGOD.walk();draw();
try{$('name').value=localStorage.getItem('room101name')||''}catch(e){}
{const c=new URLSearchParams(location.search).get('room')||'';let m='';try{m=sessionStorage.getItem('godmode')}catch(e){}
  // 從隊友連結進來，直接給工具
  mode(m?m==='t':okCode(c));if(okCode(c)){if(mem.get(c).seat)open(c);else close('',c)}}
