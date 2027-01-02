// 101 玩具城：攻略和小工具同一頁。第二、四、五關在頁內認領；其他小工具（號碼、跳箱、時間）在 party-101.html 裡
import {$,esc,shell,room,toast} from './pq.js?v=4';
import {nextRound} from './next-round.js?v=1';
const SLOTS=['21','22','41','42','43','44','45','46','51','52','53','54','55','56'];
const short=v=>{if(!v)return null;const n=[...v.name];return {...v,name:n.length>6&&/[^\x00-\x7f]/.test(v.name)?n.slice(0,5).join('')+'…':v.name}};
const no=x=>x[0]==='2'?'先進門':(x==='46'?5:x[1])+' 號';
let S=null,N=null;
function paint(){if(!S)return;const {st,slot,mine,label}=S,live=!!st||document.body.classList.contains('tl'),f=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.slot:'',cut=id=>short(slot(id));
  $('g2').innerHTML=['21','22'].map((id,i)=>{const v=slot(id);return `<button type="button" class="slot pick${v?' has':''}${v&&v.me?' mine':''}" data-slot="${id}"${v?` style="background:${v.bg};color:${v.fg}"`:''}><small>${i?'第 2 人（可不選）':'第 1 人'}</small>${v?esc(v.name):'點我認領'}</button>`}).join('');
  $('m4').innerHTML=MAP101.s4(live?{slot:cut}:undefined);$('m5').innerHTML=MAP101.s5(live?{slot:cut}:undefined);
  ['2','4','5'].forEach(n=>{const all=SLOTS.filter(x=>x[0]===n),c=all.filter(x=>slot(x)).length,g=all.filter(mine).map(no).join('、'),e=$('n'+n);
    e.hidden=!live;e.innerHTML=st?`<b>${esc(label)}：${g||'還沒選'}</b><span>${n==='2'?'1～2 人，已選 '+c:c===6?'✓ 選滿了':'已選 '+c+'／6'}</span>`:'<b>點格子就能認領</b><a href="#room">先開房間</a>'});
  if(f){const e=document.querySelector(`[data-slot="${f}"]`);e&&e.focus({preventScroll:true})}}
const R=room({col:'pq101',key:'room101',slots:SLOTS,twin:{21:'22',22:'21',45:'46',46:'45'},draw:s=>{S=s;paint();N&&N.seen(s.st?Object.keys(s.st.c).length:0)}});
// 下一場：認領全清，跳箱回到第一組（跳法和「我是第幾人」留著，下一場還是同一個人）
N=nextRound({toast,room:()=>!!S.st,lead:R.lead,own:()=>window.jumpZero(),all:()=>S.st?R.clear():true});
document.querySelector('main').addEventListener('click',e=>{const g=e.target.closest('.slot');if(g)R.claim(g.dataset.slot)});
document.querySelector('main').addEventListener('keydown',e=>{const g=e.target.closest('g.slot');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();R.claim(g.dataset.slot)}});
shell({key:'ludi',onMode:paint,
  names:{room:'房間',all:'總表',before:'進場前',s1:'一～三關',s2:'第二關',s4:'第四關',s5:'第五關',s6:'第六關',s7:'第七關',s8:'跳箱',s9:'打王',time:'算時間',reward:'獎勵'},
  icons:{room:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 11a3 3 0 1 0 0-6M17 14c2.500.5 4 2.500 4 6',all:'M5 6h14M5 12h14M5 18h9',before:'M6 21V4h11l-2.500 4L17 12H6',
    s1:'M4 8h16v8H4zM9 8v8M12.500 12h4',s2:'M6 21V5h9v16M15 21h4M4 21h2M12 13h.01M18 4v6M15 7h6',s4:'M12 3a7 7 0 0 0-7 7v10l2.300-2 2.300 2 2.400-2 2.400 2 2.300-2 2.300 2V10a7 7 0 0 0-7-7zM9.500 10h.01M14.500 10h.01',s5:'M4 20V9l8-5 8 5v11M9 20v-6h6v6',s6:'M9 4L7 20M17 4l-2 16M4 9h16M4 15h16',
    s7:'M5 9h14v11H5zM8 9V5h3v4M13 9V5h3v4',s8:'M4 13h7v7H4zM13 13h7v7h-7zM8.500 4h7v7h-7z',s9:'M12 3l2.500 6 6.500.5-5 4 1.700 6.500L12 16.500 6.300 20 8 13.500l-5-4L9.500 9z',time:'M12 4a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 8v5l3 2M9 2h6',reward:'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0'}});
