// 底部列的「下一場」：三個組隊任務共用。只在小工具出現；按兩次才清空
// o：{room():在房間嗎, lead():是隊長嗎, all():清空全部（回傳是否成功）, own():自己手機上的步驟回到開頭, toast}
const CSS=`.nx{display:none}.tl .dk{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 58px;gap:6px}
.dock .nx{padding:0;background:#a5632f;color:#fff}.tl .nx{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}.dock .nx{font-size:13px;line-height:1.2}.nx svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.dock .nx.sure{position:absolute;inset:6px;z-index:2;flex-direction:row;gap:10px;background:#a8281c;font-size:18px;animation:nxin .25s cubic-bezier(.2,1.3,.4,1)}.nx.sure:after{content:'';position:absolute;left:0;bottom:0;height:4px;width:100%;background:#ffd98a;transform-origin:left;animation:nxbar 4s linear forwards}
.nx.spin svg{animation:nxspin .7s cubic-bezier(.3,.1,.2,1)}.nx:focus-visible{outline:3px solid #ffe3a3;outline-offset:-4px}
@keyframes nxin{from{transform:scaleX(.2);transform-origin:right}}@keyframes nxbar{to{transform:scaleX(0)}}@keyframes nxspin{to{transform:rotate(720deg)}}
@media(max-width:700px){.tl .dk button[data-m]{font-size:15px;padding:0 2px}.tl #roomTag{display:inline-block}}@media(prefers-reduced-motion:reduce){.nx.sure,.nx.spin svg{animation:none}}`;
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5"/></svg>';
export function nextRound(o){
  const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
  const b=document.createElement('button');b.type='button';b.className='nx';b.id='nextRound';document.querySelector('.dk').append(b);
  let t,sure=false;const face=v=>{sure=v;clearTimeout(t);b.classList.toggle('sure',v);b.innerHTML=ICON+(v?'再按一次，全部清空':'<span>下一場</span>');if(v)t=setTimeout(()=>face(false),4000)};face(false);
  const spin=()=>{b.classList.remove('spin');void b.offsetWidth;b.classList.add('spin')};
  document.addEventListener('click',e=>{if(sure&&!b.contains(e.target))face(false)},true);
  b.onclick=async()=>{
    if(o.room()&&!o.lead()){face(false);if(o.own){o.own();spin()}return o.toast(o.own?'你的步驟回到開頭了。全隊的紀錄要請隊長按「下一場」。':'請隊長按「下一場」，全隊會一起清空。')}
    if(!sure)return face(true);
    face(false);spin();o.own&&o.own();if(await o.all()!==false)o.toast('全部清空了，下一場開始！')};
  // 隊長清空時，隊友手機上的步驟也跟著回到開頭。從 2 筆以上一次變 0 才算，自己取消最後一格不算
  let had=0;return {seen(n){if(!o.room()){had=0;return}const hit=had>1&&!n&&!o.lead();had=n;if(hit){o.own&&o.own();spin();o.toast('隊長開下一場了，全部清空。')}}}}
