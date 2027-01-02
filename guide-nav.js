/* 攻略分類選單：突襲王／組隊任務共用。寫好新攻略時，把那一格補上 href 就會變成可以點。 */
(function(){
  var GUIDE=[
    {id:'raid',name:'突襲王',items:[
      ['拉圖斯','Normal'],['殘暴炎魔','Normal'],['困難拉圖斯','Hard'],['闇黑龍王','Normal'],['艾畢奈亞','Normal'],['克雷塞爾','Normal'],['阿卡伊農','Normal'],['殘暴炎魔','Hard','boss.html']]},
    {id:'party',name:'組隊任務',items:[
      ['月妙','Lv.10 以上','party.html'],['超級綠水靈','Lv.21～30'],['101 玩具城','Lv.35～50','party-101.html'],['女神','Lv.51～70','party-goddess.html'],['金鉤海賊王',''],['羅密歐與茱麗葉','Lv.71～85']]}
  ];
  var box=document.getElementById('guide-nav');if(!box)return;
  var cur=location.pathname.split('/').pop()||'';
  var st=document.createElement('style');
  st.textContent='#guide-nav{position:relative;z-index:50;margin:0 0 18px}#guide-nav .gt{display:flex;gap:8px}'+
  '#guide-nav button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;max-width:220px;min-height:48px;padding:8px 18px;border:1px solid #a4602a;border-radius:12px;background:#fffaf0;color:#a4602a;font-family:inherit;font-weight:700;font-size:17px;line-height:1.4;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .2s,color .2s}'+
  '#guide-nav button.cur{background:#a4602a;color:#fffaf0}#guide-nav button:focus-visible,#guide-nav a:focus-visible{outline:3px solid #d9a530;outline-offset:2px}'+
  '#guide-nav button svg{flex:none;width:16px;height:16px;transition:transform .45s cubic-bezier(.3,1.5,.5,1)}#guide-nav button[aria-expanded=true]{background:#3a2f25;border-color:#3a2f25;color:#ffd98a}#guide-nav button[aria-expanded=true] svg{transform:rotate(180deg)}'+
  // 選單平常收起來，打開時從按鈕的位置往下放射
  '#guide-nav .gi{position:absolute;left:0;right:0;top:calc(100% + 10px);display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;padding:12px;border:1px solid #e8dcc3;border-radius:18px;background:#fffaf0;box-shadow:0 16px 44px rgba(58,47,37,.3);clip-path:circle(0 at var(--x,50%) -10px);visibility:hidden;transition:clip-path .22s ease-in,visibility 0s .22s}#guide-nav #gi-raid{grid-template-columns:repeat(4,minmax(0,1fr))}'+
  '#guide-nav .gi.open{clip-path:circle(150% at var(--x,50%) -10px);visibility:visible;transition:clip-path .6s cubic-bezier(.25,.7,.3,1)}#guide-nav .gi.done{clip-path:none}'+
  '#guide-nav .it{display:flex;flex-direction:column;justify-content:center;min-height:58px;padding:8px 10px;font-size:15px;border:1px solid #e8dcc3;border-radius:12px;background:#fffdf7;color:#3a2f25;font-weight:700;line-height:1.4;text-decoration:none}'+
  '#guide-nav .open .it{animation:gnray .55s cubic-bezier(.2,1.3,.4,1) backwards;animation-delay:var(--d,0ms)}@keyframes gnray{from{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(.15)}}'+
  '#guide-nav .it small{color:#7a6850;font-size:13px;font-weight:400}#guide-nav a.it{border-color:#a4602a}#guide-nav a.it:hover{background:#f4e8cf}'+
  '#guide-nav .it.on{background:#3a2f25;border-color:#3a2f25;color:#ffd98a}#guide-nav .it.on:hover{background:#3a2f25}#guide-nav .it.on small{color:#d9c7a6}'+
  '#guide-nav .it.wait{background:transparent;border-style:dashed;color:#7a6850}'+
  '@media(max-width:1000px){#guide-nav .gi,#guide-nav #gi-raid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:700px){#guide-nav button{max-width:none}}'+
  '@media(prefers-reduced-motion:reduce){#guide-nav .gi,#guide-nav .gi.open,#guide-nav button svg{transition:none}#guide-nav .open .it{animation:none}}';
  document.head.appendChild(st);
  var act=GUIDE.filter(function(g){return g.items.some(function(i){return i[2]===cur})})[0]||GUIDE[0];
  box.innerHTML='<div class="gt" role="group" aria-label="攻略大分類">'+GUIDE.map(function(g){return '<button type="button" id="gt-'+g.id+'" class="'+(g===act?'cur':'')+'" aria-controls="gi-'+g.id+'" aria-expanded="false">'+g.name+'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5.500l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'}).join('')+'</div>'+
  GUIDE.map(function(g){return '<div class="gi" role="group" id="gi-'+g.id+'" aria-labelledby="gt-'+g.id+'" inert>'+g.items.map(function(i){
    var sub=i[1]+(i[2]?'':(i[1]?'・':'')+'整理中'),t=i[0]+(sub?'<small>'+sub+'</small>':'');
    return i[2]?'<a class="it'+(i[2]===cur?' on" aria-current="page':'')+'" href="'+i[2]+'">'+t+'</a>':'<span class="it wait">'+t+'</span>'}).join('')+'</div>'}).join('');
  var bs=[].slice.call(box.querySelectorAll('button')),open=null,tm;
  // 每一格都從按鈕的位置飛出來；離按鈕越遠的越晚到，看起來就是往下放射
  function aim(b,p){var x=b.offsetLeft+b.offsetWidth/2;p.style.setProperty('--x',x+'px');[].forEach.call(p.children,function(e){var dx=x-(e.offsetLeft+e.offsetWidth/2),dy=-34-(e.offsetTop+e.offsetHeight/2);
    e.style.setProperty('--dx',dx+'px');e.style.setProperty('--dy',dy+'px');e.style.setProperty('--r',Math.max(-70,Math.min(70,dx/3))+'deg');e.style.setProperty('--d',Math.round(40+Math.sqrt(dx*dx+dy*dy)*.75)+'ms')})}
  function set(b){clearTimeout(tm);bs.forEach(function(x){var on=x===b,p=document.getElementById(x.getAttribute('aria-controls'));x.setAttribute('aria-expanded',on);p.inert=!on;if(on)aim(x,p);p.classList.remove('done');p.classList.toggle('open',on);if(on)tm=setTimeout(function(){p.classList.add('done')},1000)});open=b}
  bs.forEach(function(b){b.onclick=function(){set(open===b?null:b)}});
  document.addEventListener('click',function(e){if(open&&!box.contains(e.target))set(null)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&open){var b=open;set(null);b.focus()}});
})();
