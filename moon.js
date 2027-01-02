// 月妙：攻略和小工具同一頁。點平台＝這一色丟好了，打圓勾；用不到的草變灰。房間只同步這件事，不分站位（月妙打法自由，Edward 指定不編分工）
import {$,shell,room,toast} from './pq.js?v=2';
const COLORS=['藍','綠','黃','紫','褐','紫紅'],ID=c=>'0'+(COLORS.indexOf(c)+1);
const fit=s=>{let n=0,o='';for(const c of String(s)){n+=c.charCodeAt(0)>255?2:1.2;if(n>9)return o+'…';o+=c}return o};
const AT={};document.querySelectorAll('#map .pl').forEach(g=>AT[g.dataset.k]=g.querySelector('.at').textContent);
// 沒開房間時，自己打勾也能用
let S=null,solo=[];try{solo=JSON.parse(sessionStorage.getItem('moonsolo'))||[]}catch(e){}
const keep=()=>{try{sessionStorage.setItem('moonsolo',JSON.stringify(solo))}catch(e){}},tl=()=>document.body.classList.contains('tl');
const who=c=>S.st?(S.slot(ID(c))||{}).name||'':solo.includes(c)?'丟好了':'';
function paint(){if(!S)return;const {st}=S,show=!!st||tl(),done=c=>show&&!!who(c);
  document.querySelectorAll('#map .pl').forEach(g=>{const c=g.dataset.k,v=done(c),t=g.querySelector('.at');g.classList.toggle('got',v);t.textContent=v?fit(who(c)):AT[c];t.setAttribute('font-size',v?34:38)});
  // 這個位置會掉的顏色都丟好了，才整格變灰；兩色只丟好一色，就只灰那個字
  document.querySelectorAll('#map .seed,#map .num,#map .gd').forEach(e=>e.classList.toggle('off',e.dataset.k.split(' ').every(done)));
  const miss=COLORS.filter(c=>!done(c)),lead=!st||!$('tools').hidden;$('need').hidden=!show;
  $('need').innerHTML=(miss.length===6?'<b>丟好哪一色，就點那個平台</b>':miss.length?`<b>還要丟 ${miss.length} 色：${miss.join('、')}</b>`:'<b class="ok">✓ 六色都丟好了，守住月妙</b>')+(lead&&miss.length<6?'<button type="button" id="next">下一場</button>':'');
  $('zoomTip').textContent=show?'灰色的草不用再打。點錯了，再點一次取消':'點圖可以放大縮小'}
const R=room({col:'pqmoon',key:'pqmoon',slots:COLORS.map(ID),taken:n=>`「${n}」已經丟好這一色了。`,clear:['下一場：清空打勾','再按一次就清空'],tip:'點隊友的名字，可以幫他打勾、換他當隊長，或請他離開。',draw:s=>{S=s;paint()}});
// 小工具或房間中：點平台＝打勾或取消，點其他地方沒反應，絕不放大（Edward：放大會影響勾選）。只有單純看攻略才放大
$('map').addEventListener('click',e=>{if(!S.st&&!tl())return;e.stopImmediatePropagation();e.preventDefault();const g=e.target.closest('.pl');if(!g)return;const c=g.dataset.k;
  if(S.st)R.claim(ID(c));else{solo=solo.includes(c)?solo.filter(x=>x!==c):[...solo,c];keep();paint()}},true);
$('need').onclick=e=>{if(!e.target.closest('#next'))return;if(S.st){const a=$('clear').classList.contains('sure');$('clear').click();if(!a)toast('再按一次「下一場」，全隊的打勾就會清空。')}else{solo=[];keep();paint()}};
shell({key:'moon',onMode:t=>{if(t){const b=document.querySelector('#pick [aria-pressed=true]');if(b)b.click()}paint()},names:{room:'房間',all:'總表',flow:'流程',seed:'種子',time:'打快',reward:'獎勵'},
  icons:{room:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 11a3 3 0 1 0 0-6M17 14c2.500.5 4 2.500 4 6',all:'M5 6h14M5 12h14M5 18h9',flow:'M5 5h6v5H5zM13 14h6v5h-6zM8 10v6.500h5',
    seed:'M12 21V11M12 11c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3 2.500-5 6.500-5 0 3.500-2.500 5-6.500 5z',time:'M13 3L5 14h6l-1 7 8-11h-6z',reward:'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0'}});
