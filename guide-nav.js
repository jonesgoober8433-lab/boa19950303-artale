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
  st.textContent='#guide-nav{margin:0 0 18px}#guide-nav .gt{display:flex;gap:8px;margin:0 0 10px}'+
  '#guide-nav button{flex:1;max-width:220px;min-height:46px;padding:8px 18px;border:1px solid #a4602a;border-radius:12px;background:#fffaf0;color:#a4602a;font-family:inherit;font-weight:700;font-size:17px;line-height:1.4;cursor:pointer}'+
  '#guide-nav button[aria-selected=true]{background:#a4602a;color:#fffaf0}#guide-nav button:focus-visible,#guide-nav a:focus-visible{outline:3px solid #d9a530;outline-offset:2px}'+
  '#guide-nav .gi{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}#guide-nav #gi-raid{grid-template-columns:repeat(4,minmax(0,1fr))}#guide-nav .gi[hidden]{display:none}'+
  '#guide-nav .it{display:flex;flex-direction:column;justify-content:center;min-height:58px;padding:8px 10px;font-size:15px;border:1px solid #e8dcc3;border-radius:12px;background:#fffaf0;color:#3a2f25;font-weight:700;line-height:1.4;text-decoration:none}'+
  '#guide-nav .it small{color:#7a6850;font-size:13px;font-weight:400}#guide-nav a.it{border-color:#a4602a}#guide-nav a.it:hover{background:#f4e8cf}'+
  '#guide-nav .it.on{background:#3a2f25;border-color:#3a2f25;color:#ffd98a}#guide-nav .it.on:hover{background:#3a2f25}#guide-nav .it.on small{color:#d9c7a6}'+
  '#guide-nav .it.wait{background:transparent;border-style:dashed;color:#7a6850}'+
  '@media(max-width:1000px){#guide-nav .gi,#guide-nav #gi-raid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:700px){#guide-nav button{max-width:none}#guide-nav .gi,#guide-nav #gi-raid{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  document.head.appendChild(st);
  var act=GUIDE.filter(function(g){return g.items.some(function(i){return i[2]===cur})})[0]||GUIDE[0];
  box.innerHTML='<div class="gt" role="tablist" aria-label="攻略大分類">'+GUIDE.map(function(g){return '<button type="button" role="tab" id="gt-'+g.id+'" aria-controls="gi-'+g.id+'" aria-selected="'+(g===act)+'">'+g.name+'</button>'}).join('')+'</div>'+
  GUIDE.map(function(g){return '<div class="gi" role="tabpanel" id="gi-'+g.id+'" aria-labelledby="gt-'+g.id+'"'+(g===act?'':' hidden')+'>'+g.items.map(function(i){
    var sub=i[1]+(i[2]?'':(i[1]?'・':'')+'整理中'),t=i[0]+(sub?'<small>'+sub+'</small>':'');
    return i[2]?'<a class="it'+(i[2]===cur?' on" aria-current="page':'')+'" href="'+i[2]+'">'+t+'</a>':'<span class="it wait">'+t+'</span>'}).join('')+'</div>'}).join('');
  var bs=[].slice.call(box.querySelectorAll('button'));
  function pick(b){bs.forEach(function(x){var on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on})}
  bs.forEach(function(b,n){b.tabIndex=b.getAttribute('aria-selected')==='true'?0:-1;b.onclick=function(){pick(b)};
    b.onkeydown=function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var o=bs[(n+1)%bs.length];pick(o);o.focus()}}});
})();
