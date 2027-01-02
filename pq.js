// 組隊任務頁共用：底部「攻略／小工具」切換、右下角快速跳關、總表左右滑、隊伍房間。101 玩具城先用，之後的組隊任務也用這份。
import CFG from './artale-db.js?v=1';
export const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const on=(b,v)=>b.setAttribute('aria-pressed',v),body=document.body.classList;
let tm;export function toast(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tm);tm=setTimeout(()=>$('toast').classList.remove('on'),2600)}
export function copy(t,ok){const old=()=>{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();let r=false;try{r=document.execCommand('copy')}catch(e){}x.remove();toast(r?ok:'沒有複製成功，請再按一次。')};navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast(ok),old):old()}

/* ---------- 頁面外殼 ---------- */
// o：{key:'ludi', icons:{段落:svg 路徑}, names:{段落:短名}, red:[段落], onMode(是不是小工具)}
export function shell(o){const vis=e=>e.offsetParent!==null;
  function mode(t,keep){if(body.contains('qjo'))qj(false);const S=[...document.querySelectorAll('main section[id]')];let a=null,y=0;
    if(keep){a=S.find(e=>vis(e)&&e.getBoundingClientRect().bottom>130);y=a?a.getBoundingClientRect().top:0}
    const nx=a&&S.slice(S.indexOf(a));body.toggle('tl',t);document.querySelectorAll('#pqMode button').forEach(b=>on(b,(b.dataset.m==='t')===t));try{sessionStorage.setItem(o.key+'mode',t?'t':'g')}catch(e){}o.onMode&&o.onMode(t);
    if(a){const e=nx.find(vis)||S.filter(vis).pop();scrollBy({top:e.getBoundingClientRect().top-(e===a?Math.max(y,70):70),behavior:'instant'})}}
  $('pqMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.m==='t';if(t&&body.contains('tl'))$('room').scrollIntoView();else mode(t,true)};
  // 總表：右邊還有才顯示箭頭
  if($('ovs')){const f=()=>{const e=$('ovs'),w=$('ovw').classList;w.toggle('on',e.scrollLeft>2);w.toggle('more',e.scrollWidth-e.clientWidth-e.scrollLeft>4)};$('ovs').addEventListener('scroll',f,{passive:true});new ResizeObserver(f).observe($('ovs'))}
  // 快速跳關
  function fill(){const ids=['room',...[...document.querySelectorAll('.jump a')].filter(vis).map(a=>a.hash.slice(1))];let cur='';
    ids.forEach(i=>{const t=$(i).getBoundingClientRect();if(t.top<innerHeight*.4&&t.bottom>100)cur=i});
    $('qjList').innerHTML=ids.map((i,n)=>`<a href="#${i}" class="${(o.red||[]).includes(i)?'xpl':''}${i===cur?' cur':''}"${i===cur?' aria-current="true"':''} style="--i:${n}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${o.icons[i]}"/></svg></i>${o.names[i]}</a>`).join('');
    const P=$('qjPanel'),W=P.offsetWidth,H=P.offsetHeight;[...$('qjList').children].forEach(a=>{a.style.setProperty('--dx',W-41-(a.offsetLeft+a.offsetWidth/2)+'px');a.style.setProperty('--dy',H+40-(a.offsetTop+a.offsetHeight/2)+'px')})}
  function qj(v,back){if(v)fill();body.toggle('qjo',v);$('qj').setAttribute('aria-expanded',v);$('qj').setAttribute('aria-label',v?'關閉快速跳關':'快速跳關');$('qjPanel').inert=!v;if(!v&&back)$('qj').focus({preventScroll:true})}
  $('qj').onclick=()=>qj(!body.contains('qjo'));$('qjBack').onclick=()=>qj(false);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&body.contains('qjo'))qj(false,true)});
  $('qjList').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const s=$(a.hash.slice(1));qj(false);s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});s.classList.remove('hi');void s.offsetWidth;s.classList.add('hi');setTimeout(()=>s.classList.remove('hi'),1400)};
  let m='';try{m=sessionStorage.getItem(o.key+'mode')}catch(e){}
  // 從隊友連結進來，直接給小工具
  mode(m?m==='t':/^[0-9]{6}$/.test(new URLSearchParams(location.search).get('room')||''));return {mode}}

/* ---------- 隊伍房間 ---------- */
// 房間資料：{v:1, at:時間, m:{p1:'名字',…p6}, c:{格子:'p2'}}。p1 就是隊長；換隊長＝兩人換位置，隊長離開就由下一位補到 p1。每個人用名字認自己的位置。
// o：{col:集合, key:本機儲存前綴, slots:[格子], twin:{同一人不能同時佔的格子}, tip／clear:隊長看到的字, draw(房間狀態)}
const SEATS=['p1','p2','p3','p4','p5','p6'],COL=[['#ffd5d0','#7d1a10'],['#cfe0ff','#123c86'],['#ffe58a','#5a4300'],['#c9f0c4','#1d5a18'],['#e3d2f7','#4b1d7d'],['#c8eef0','#0f5257']];
const tidy=s=>[...String(s||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').trim()].slice(0,10).join(''),okCode=c=>/^[0-9]{6}$/.test(c),newCode=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%1e6).padStart(6,'0');
class Say extends Error{}
const why=e=>e instanceof Say?e.message:e.message==='none'?'找不到這個房間，請再確認房號。':e.code==='permission-denied'?'房間服務還沒開通。':'連線不順，請再試一次。';
export function room(o){
  const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!new URLSearchParams(location.search).has('live'),K=o.key+':',ME=o.key+'me:';
  let st=null,srv=null,wait=[],seat='',pick='',code='',off=null,db,line=Promise.resolve();
  // 伺服器來的資料也檢查過才畫
  function clean(d){if(!d||typeof d!=='object')return null;const m={},c={};SEATS.forEach(k=>{const n=d.m&&typeof d.m[k]==='string'?tidy(d.m[k]):'';if(n)m[k]=n});o.slots.forEach(k=>{const v=d.c&&d.c[k];if(m[v])c[k]=v});return {v:1,m,c}}
  async function connect(){if(db)return db;
    if(LOCAL){const L={},rd=c=>{try{return clean(JSON.parse(localStorage.getItem(K+c)))}catch(e){return null}};
      addEventListener('storage',e=>{if(e.key&&e.key.startsWith(K)&&L[e.key.slice(K.length)])L[e.key.slice(K.length)](rd(e.key.slice(K.length)))});
      return db={tx:async(c,fn,make)=>{const x=rd(c);if(!make&&!x)throw Error('none');if(make&&x)throw Error('used');const n=fn(x||{v:1,m:{},c:{}});localStorage.setItem(K+c,JSON.stringify(n));L[c]&&L[c](rd(c));return n},sub:(c,cb)=>{L[c]=cb;cb(rd(c));return()=>delete L[c]}}}
    const v='https://www.gstatic.com/firebasejs/10.12.0/',A=await import(v+'firebase-app.js'),F=await import(v+'firebase-firestore.js'),f=F.getFirestore(A.initializeApp(CFG)),ref=c=>F.doc(f,o.col,c);
    return db={tx:(c,fn,make)=>F.runTransaction(f,async t=>{const s=await t.get(ref(c));if(!make&&!s.exists())throw Error('none');const d=s.exists()?s.data():null;if(make&&d&&Date.now()-(d.at?d.at.toMillis():0)<864e5)throw Error('used');const n=fn(d&&!make?clean(d):{v:1,m:{},c:{}});t.set(ref(c),{...n,at:F.serverTimestamp()});return n}),
      sub:(c,cb,bad)=>F.onSnapshot(ref(c),{includeMetadataChanges:true},s=>cb(s.exists()?clean(s.data()):null,s.metadata.fromCache),bad)}}
  // 本機測試時每個分頁當成不同人
  const box=()=>LOCAL?sessionStorage:localStorage,mem={get:c=>{try{return JSON.parse(box().getItem(ME+c))||{}}catch(e){return {}}},set:(c,v)=>{try{v?box().setItem(ME+c,JSON.stringify(v)):box().removeItem(ME+c)}catch(e){}}};
  const leader=s=>SEATS.find(k=>s.m[k]),find=(s,n)=>n?SEATS.find(k=>s.m[k]===n)||'':'',myName=()=>mem.get(code).name,isL=()=>st&&seat&&leader(st)===seat;
  // 一次送一個，連點也不會互相蓋掉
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
  async function open(c){code=c;const me=mem.get(c);seat=me.seat||'';pick=seat;history.replaceState(null,'',link(c));$('rc').textContent=c;$('rOut').hidden=true;$('rIn').hidden=false;body.add('inroom');st=srv=null;wait=[];$('toast').classList.remove('on');live('連線中',1);
    try{const d=await connect();off&&off();off=d.sub(c,(s,cache)=>{if(!s){close('找不到這個房間，請再確認房號。');return}
      const n=mem.get(c).name,k=find(s,n);if(!k){mem.set(c,null);close('你已被移出房間，需要的話可以重新加入。',c);return}
      const was=st&&!isL(),pn=st&&st.m[pick];if(k!==seat)mem.set(c,{seat:k,name:n});seat=k;srv=s;merge();pick=isL()&&find(s,pn)||seat;if(was&&isL())toast('你現在是隊長了。');live(cache?'重新連線中':'即時同步中',cache);draw()},e=>{live('連線中斷',1);toast(why(e))})}catch(e){live('連線中斷',1);toast(why(e))}}
  function close(msg,c){off&&off();off=null;st=srv=null;wait=[];seat='';$('rIn').hidden=true;$('rOut').hidden=false;body.remove('inroom');$('mk').hidden=!!c;if(c)$('code').value=c;else history.replaceState(null,'',link());draw();if(msg)toast(msg)}
  function live(t,bad){$('live').textContent=t;$('live').classList.toggle('off',!!bad)}
  // 要按兩次才生效；換了對象或過 4 秒就重新算
  let arm='',at;const key=i=>i+':'+(i==='clear'?'':st.m[pick]),btn=(i,t,t2)=>{const v=arm===key(i);$(i).textContent=v?t2:t;$(i).classList.toggle('sure',v)};
  function twice(i){clearTimeout(at);if(arm===key(i)){arm='';return true}arm=key(i);at=setTimeout(()=>{arm='';st&&draw()},4000);draw();return false}
  const slot=id=>{const k=st&&st.c[id];if(!k)return null;const i=SEATS.indexOf(k);return {name:st.m[k],bg:COL[i][0],fg:COL[i][1],me:k===pick}};
  function draw(){$('roomTag').textContent=st?'（房間中）':'（開房）';
    if(st){const L=leader(st),b=isL();
      $('seats').innerHTML=SEATS.map((k,i)=>st.m[k]?`<button type="button" class="seat" data-k="${k}" style="background:${COL[i][0]};color:${COL[i][1]}" aria-pressed="${pick===k}"${b||k===seat?'':' disabled'}>${esc(st.m[k])}<small>${[k===L?'隊長':'',k===seat?'你':''].filter(Boolean).join('・')||'隊友'}</small></button>`:`<div class="seat empty">空位<small>${i+1} 號</small></div>`).join('');
      $('tip').textContent=b?(o.tip||'點隊友的名字，可以幫他選、換他當隊長，或請他離開。'):'往下滑就能認領，全隊一起更新。';
      $('tools').hidden=!b;$('add').hidden=SEATS.every(k=>st.m[k]);$('who').hidden=!b||pick===seat;$('wn').textContent='正在幫「'+st.m[pick]+'」選';btn('clear',...(o.clear||['清空全部認領','再按一次就清空']));btn('give','換他當隊長','再按一次就換');btn('kick','請他離開','再按一次就移出')}
    o.draw({st,slot,mine:id=>!!st&&st.c[id]===pick,label:st?(pick===seat?'我':'幫「'+st.m[pick]+'」選'):''})}
  function claim(id){if(!st){toast(o.first||'先開房間，就能認領。');$('room').scrollIntoView();return}
    const n=st.m[pick],own=pick===seat,drop=st.c[id]===pick;change(s=>{if(!own)boss(s);const who=still(s,n),v=s.c[id];
      if(drop){if(v===who)delete s.c[id];return s}
      if(v===who)return s;
      if(v&&s.m[leader(s)]!==myName())throw new Say(o.taken?o.taken(s.m[v]):`「${s.m[v]}」已經認領了，請隊長調整。`);
      const t=(o.twin||{})[id];if(t&&s.c[t]===who)delete s.c[t];s.c[id]=who;return s},true)}
  const drop=(s,k)=>{delete s.m[k];Object.keys(s.c).forEach(x=>{if(s.c[x]===k)delete s.c[x]});return fix(s)};
  $('seats').onclick=e=>{const b=e.target.closest('button');if(b&&(isL()||b.dataset.k===seat)){pick=b.dataset.k;draw()}};
  $('name').oninput=()=>{if(tidy($('name').value)){$('nerr').hidden=true;$('name').classList.remove('bad')}};
  $('create').onclick=()=>enter(true);$('join').onclick=()=>enter(false);$('code').onkeydown=e=>{if(e.key==='Enter')enter(false)};
  $('name').onkeydown=e=>{if(e.key==='Enter'&&okCode($('code').value.trim()))enter(false)};
  $('add').onclick=()=>{const n=tidy(prompt('隊友的名字')||'');if(n)change(s=>{sit(boss(s),n);return s})};
  $('clear').onclick=()=>{if(twice('clear'))change(s=>{boss(s).c={};return s},true).then(()=>st&&draw())};
  $('kick').onclick=async()=>{const n=st.m[pick];if(twice('kick')&&await change(s=>drop(boss(s),still(s,n))))toast(`已請「${n}」離開。`);st&&draw()};
  $('give').onclick=async()=>{const n=st.m[pick];if(twice('give')&&await change(s=>swap(boss(s),leader(s),still(s,n))))toast(`隊長換成「${n}」了。`);st&&draw()};
  $('leave').onclick=async()=>{const c=code,n=myName();off&&off();off=null;if(await change(s=>{const k=find(s,n);return k?drop(s,k):s})){mem.set(c,null);close('已離開房間。')}else open(c)};
  $('link').onclick=()=>copy(link(code),'連結已複製，貼給隊友就好。');
  if(LOCAL){$('warn').hidden=false;$('warn').textContent='本機測試版：只有這台電腦的瀏覽器會同步。'}
  try{$('name').value=localStorage.getItem('room101name')||''}catch(e){}
  draw();const c=new URLSearchParams(location.search).get('room')||'';if(okCode(c)){if(mem.get(c).seat)open(c);else close('',c)}
  return {claim,draw}}
