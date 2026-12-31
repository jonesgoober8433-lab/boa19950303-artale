/* Edward 工具導覽列：最左邊的圖示列，選擇這次要看哪個工具。
   單檔下載版（file://）或內嵌圖片版不顯示。新增工具：在 TOOLS 加一列即可。 */
(function(){
  if(location.protocol==='file:'||window.__IMG||window.__SNAPSHOT_SEARCH)return;
  var TOOLS=[
    {id:'sim',name:'技能模擬器',href:'index.html',match:['','index.html','simulator.html','official-index.html','official-simulator.html','v1124-index.html','v1124-simulator.html'],icon:'<img src="ui/title-icon.svg" alt="">'},
    ,{id:'sanyao',name:'三曜淬鍊',href:'sanyao.html',match:['sanyao.html'],icon:''}
    ,{id:'acc',name:'練功・組隊',href:'acc.html',match:['acc.html','exp.html'],icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>'}
    ,{id:'mule',name:'祝福機',href:'mule.html',match:['mule.html'],icon:''}
    ,{id:'map',name:'地圖指引',href:'map.html',match:['map.html'],icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6.5v14L9 18l6 2.5 6-2.5v-14L15 6.5z"/><path d="M9 4v14M15 6.5v14"/></svg>'},
    ,{id:'magic',name:'法師裝備模擬器',href:'magic.html',match:['magic.html'],icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 15 9"/><path d="M15 9l2-2"/><path d="M16 3l.8 2.2L19 6l-2.2.8L16 9l-.8-2.2L13 6l2.2-.8z"/><path d="M6 5l.5 1.3L8 7l-1.5.7L6 9l-.5-1.3L4 7l1.5-.7z"/></svg>'}
    ,{id:'cmd',name:'小工具',href:'cmd.html',match:['cmd.html','fx.html'],icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10l3 2-3 2M12 15h5"/></svg>'}
    ,{id:'boss',name:'王・組隊攻略',href:'boss.html',match:['boss.html','party.html','party-101.html'],icon:''}
    ,{id:'news',name:'改版公告',href:'news.html',match:['news.html'],icon:''}
    ,{id:'start',name:'小號必去',href:'starter.html',match:['starter.html'],icon:''}
    ,{id:'exp',name:'升級時間・組隊任務',href:'exp.html',match:['exp.html'],hide:1,g:'acc',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2"/><path d="M9 2h6"/></svg>'}
    ,{id:'temple',name:'時間神殿',href:'temple.html',match:['temple.html'],hide:1,icon:''}
    ,{id:'archive',name:'舊版存檔',href:'archive.html',match:['archive.html'],hide:1,icon:''}
    ,{id:'iphone',name:'放到手機桌面',href:'iphone.html',match:['iphone.html'],hide:1,g:'cmd',icon:''}
    ,{id:'fx',name:'匯率換算',href:'fx.html',match:['fx.html'],hide:1,g:'cmd',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 10h8l-2-2M16 14H8l2 2"/></svg>'}
  ];
  // ---- 圖示（彩色方章：每個工具一個顏色）
  var G={
   archive:[['m','M18 28Q34 22 50 30Q66 22 82 28V72Q66 66 50 74Q34 66 18 72Z'],['d','M50 30V74M26 40q10-3 18 1M26 50q10-3 18 1M26 60q10-3 18 1M56 41q8-4 18-1M56 51q8-4 18-1M56 61q8-4 18-1']],
   sim:[['m','M50 16l5 13 9-6-2 15 15-3-7 12 13 5-14 9 4 9-17-3-1 17h-6l-1-17-17 3 4-9-14-9 13-5-7-12 15 3-2-15 9 6z'],['d','M50 30v44M50 56l-12-8M50 56l12-8']],
   map:[['m','M18 30l22-8 20 8 22-8v48l-22 8-20-8-22 8z'],['d','M40 22v48M60 30v48'],['d','M26 58q8-12 14-4t12-12']],
   acc:[['m','M50 22a28 28 0 1 0 .01 0z'],['d','M50 33a17 17 0 1 0 .01 0z'],['dot','M50 45a5 5 0 1 0 .01 0z'],['l','M50 12v12M50 76v12M12 50h12M76 50h12']],
   magic:[['m','M22 72L60 34l7 7-38 38z'],['d','M58 36l6 6'],['m','M74 18l3.5 8.5 8.5 3.5-8.5 3.5L74 42l-3.5-8.5L62 30l8.5-3.5z'],['m','M34 22l2.2 5.3 5.3 2.2-5.3 2.2L34 37l-2.2-5.3-5.3-2.2 5.3-2.2z']],
   exp:[['m','M50 12a19 19 0 1 0 .01 0z'],['d','M50 21v11l8 5'],['m','M50 56a10 10 0 1 0 .01 0z'],['m','M32 88c0-12 8-19 18-19s18 7 18 19z'],['m','M22 58a8 8 0 1 0 .01 0z'],['m','M9 85c0-10 6-15 13-15q5 0 8 3q-5 5-6 12z'],['m','M78 58a8 8 0 1 0 .01 0z'],['m','M91 85c0-10-6-15-13-15q-5 0-8 3q5 5 6 12z']],
   cmd:[['m','M18 26h64a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V34a8 8 0 0 1 8-8z'],['d','M26 42l12 9-12 9M46 62h18']],
   mule:[['m','M50 14L60 38L86 40L66 57L72 83L50 69L28 83L34 57L14 40L40 38Z'],['dot','M50 45a7 7 0 1 0 .01 0z']],
   temple:[['m','M28 18h44v8H28z'],['m','M28 74h44v8H28z'],['m','M34 26c0 14 10 18 16 24c-6 6-16 10-16 24h32c0-14-10-18-16-24c6-6 16-10 16-24z'],['d','M42 34h16M44 70h12']],
   sanyao:[['m','M50 11L55 23L67 28L55 33L50 45L45 33L33 28L45 23Z'],['m','M28 49L33 61L45 66L33 71L28 83L23 71L11 66L23 61Z'],['m','M72 49L77 61L89 66L77 71L72 83L67 71L55 66L67 61Z'],['d','M50 60v0']],
   iphone:[['m','M36 14h28a7 7 0 0 1 7 7v58a7 7 0 0 1-7 7H36a7 7 0 0 1-7-7V21a7 7 0 0 1 7-7z'],['d','M44 22h12M50 38v24M38 50h24']],
   fx:[['m','M50 22a28 28 0 1 0 .01 0z'],['d','M35 43h27l-6-6M65 57H38l6 6']],
   news:[['m','M20 40H36L70 22V74L36 58H20Z'],['m','M28 60H40L45 82H34Z'],['l','M78 38Q86 48 78 58']],
   boss:[['m','M26 40L18 16L38 28H62L82 16L74 40V62L62 82H38L26 62Z'],['dot','M39 44a5 5 0 1 0 .01 0z'],['dot','M61 44a5 5 0 1 0 .01 0z'],['d','M38 66l6-5 6 5 6-5 6 5']],
   start:[['m','M50 56C32 58 22 46 22 30c18 0 28 8 28 26z'],['m','M50 48C50 30 62 18 80 18c0 20-12 32-30 30z'],['d','M50 82V46'],['l','M28 82h44']]
  };
  var PAL={iphone:['#8fc3d8','#2f5f8a'],archive:['#c9a27a','#7a4a2a'],mule:['#f0b9a0','#b4552f'],sim:['#e6c48e','#a4602a'],map:['#9bbf7a','#4d7a36'],acc:['#e59a6b','#a8392b'],magic:['#b99ae0','#6b3f86'],exp:['#8fc3d8','#2f5f8a'],cmd:['#a8a39a','#4f4a43'],temple:['#7fc2b4','#2f6f68'],fx:['#e6c860','#9a7a1c'],sanyao:['#8fb0ea','#3f4fa0'],start:['#b8d98a','#4f7f2a'],boss:['#e8896b','#8e2a1c'],news:['#7fa3cf','#2f4a6d']};
  function ICON(id){
    var c=PAL[id],gid='ni_'+id;
    var g=G[id].map(function(x){var r=x[0],d=x[1];
      if(r==='m')return '<path d="'+d+'" fill="#fffaf0"/>';
      if(r==='dot')return '<path d="'+d+'" fill="'+c[1]+'"/>';
      if(r==='d')return '<path d="'+d+'" fill="none" stroke="'+c[1]+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
      return '<path d="'+d+'" fill="none" stroke="#fffaf0" stroke-width="3.2" stroke-linecap="round"/>'}).join('');
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient></defs><rect x="3" y="3" width="94" height="94" rx="24" fill="url(#'+gid+')"/><rect x="9" y="9" width="82" height="82" rx="19" fill="none" stroke="#fffaf0" stroke-opacity=".5" stroke-width="2"/>'+g+'</svg>';
  }
  TOOLS.forEach(function(t){t.icon=ICON(t.id)});window.__EDWARD_TOOLS={};TOOLS.forEach(function(t){window.__EDWARD_TOOLS[t.id]=t.icon});
  var cur=location.pathname.split('/').pop();
  // 全站搜尋
  if(!window.__edSearch){window.__edSearch=1;var sj=document.createElement('script');sj.src='edward-search.js?v=13';document.head.appendChild(sj)}
  // 側邊欄（2026-12-29 Edward）：圖示固定大小、名稱完整顯示；放不下就往下滑，底部有箭頭提示。螢幕夠高時才平均撐開
  var css='#edward-rail{box-sizing:content-box;position:fixed;left:0;top:0;bottom:0;width:76px;z-index:9999;background:#f4e8cf;border-right:1px solid #e8dcc3;display:flex;flex-direction:column;align-items:stretch;gap:2px;padding:8px 5px;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-y;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif}'+
  '#edward-rail::-webkit-scrollbar{display:none}#edward-rail.more::after{content:"";position:sticky;bottom:-8px;flex:none;height:44px;margin-top:-46px;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23a4602a\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6 9l6 6 6-6\'/%3E%3C/svg%3E") center bottom 4px/20px no-repeat,linear-gradient(#f4e8cf00,#f4e8cf 60%)}'+
  '#edward-rail a{flex:1 0 auto;min-height:68px;max-height:84px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-decoration:none;color:#86745f;font-size:11px;font-weight:700;line-height:1.2;text-align:center;border:1px solid transparent;padding:4px 1px}'+
  '#edward-rail a:hover{background:#fffaf0}#edward-rail a.on{background:#fffaf0;color:#a4602a;border-color:#a4602a}'+
  '#edward-rail .ic{flex:none;width:40px;height:40px;display:flex;align-items:center;justify-content:center}#edward-rail .ic img,#edward-rail .ic svg{width:100%;height:100%;object-fit:contain;display:block}'+
  '#edward-rail .tx{display:block;max-width:100%;text-wrap:balance}'+
  'body{padding-left:76px!important;box-sizing:border-box}'+
  'html{overflow-x:hidden;overscroll-behavior-x:none;max-width:100%}body{overflow-x:clip;overscroll-behavior-x:none;max-width:100%}html,body{touch-action:pan-y pinch-zoom}.tw,.list,.table-wrap,table,pre,[style*="overflow"]{touch-action:pan-x pan-y pinch-zoom}'+
  /* 統一版面寬度（2026-11-18 Edward：有的頁面寬、有的窄、沒對齊）：所有頁面的內容欄一律最寬 1200px、置中 */
    /* 置頂按鈕：箭頭用 SVG 置中，右邊對齊內容欄（Edward 2026-11-19） */
  '#backToTopBtn{font-size:0!important;width:52px!important;height:52px!important;bottom:28px!important}#backToTopBtn::before{content:"";width:22px;height:22px;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23fffaf0\' stroke-width=\'2.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M12 19V6M6 12l6-6 6 6\'/%3E%3C/svg%3E")}'+
  '@media(min-width:701px){#backToTopBtn,.fab{right:calc(max(76px,(100vw - 1200px)/2) + 16px)!important}}'+
'@media(min-width:701px){body{box-sizing:border-box!important;padding-left:76px!important;padding-right:76px!important}header.ed-host,header.tt-header,body>header,body>main,main.tt-main,.bar-in,#ed-sub,.ig-footer,#edward-updates,#edward-board,#edward-refs,.page-container,#buildNotes,body>.container,#buildTableCard{width:100%;max-width:1200px!important;margin-left:auto!important;margin-right:auto!important;box-sizing:border-box}header.tt-header{max-width:none!important;width:auto}}'+
  /* 小號必去等沒有自己留白的頁面：補 16px，內容才不會被側邊欄蓋住 */
  '@media(min-width:701px){body>.wrap{box-sizing:border-box;padding-left:16px;padding-right:16px}}'+
  '@media(max-width:700px){input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px!important}}'+
  '@media(max-width:700px){#edward-rail{display:none}body{padding-left:0!important;padding-top:60px!important}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  // 手機版：導覽列不佔左邊空間，但頁面自己的左右留白要一樣（之前左邊被清成 0，內容會偏一邊）
  var mq=window.matchMedia('(max-width:700px)');
  /* 置頂按鈕：技能模擬器頁有「點數總結」時，讓按鈕水平置中在總結卡片正下方（對齊），其他頁維持靠內容欄右緣 */
  function alignTop(){var b=document.getElementById('backToTopBtn'),sm=document.querySelector('.summary');if(!b)return;
    if(!sm||innerWidth<1000){b.style.removeProperty('right');return}
    var r=sm.getBoundingClientRect();if(!r.width)return;
    b.style.setProperty('right',Math.max(8,Math.round(document.documentElement.clientWidth-r.right+r.width/2-b.offsetWidth/2))+'px','important')}
  window.addEventListener('resize',alignTop);window.addEventListener('load',function(){alignTop();setTimeout(alignTop,600)});document.addEventListener('DOMContentLoaded',function(){setTimeout(alignTop,300)});
  function fixPad(){document.body.style.removeProperty('padding-left')}   /* 左右留白改由 CSS 統一處理（桌機 76／76，不再互相蓋掉） */
  fixPad();if(mq.addEventListener)mq.addEventListener('change',fixPad);
  var nav=document.createElement('nav');nav.id='edward-rail';nav.setAttribute('aria-label','選擇工具');
  nav.innerHTML=TOOLS.filter(function(t){return !t.hide}).map(function(t){return '<a href="'+t.href+'" title="'+t.name+'" class="'+(t.match.indexOf(cur)>=0?'on':'')+'"><span class="ic">'+t.icon+'</span><span class="tx">'+t.name+'</span></a>'}).join('');

  // 選單還能往下滑時顯示箭頭；進頁面時把目前的工具捲到看得見的位置（只捲選單，不動頁面）
  function railMore(){nav.classList.toggle('more',nav.scrollHeight-nav.clientHeight-nav.scrollTop>4)}
  function railShow(){var on=nav.querySelector('a.on');if(on)nav.scrollTop=on.offsetTop-(nav.clientHeight-on.offsetHeight)/2;railMore()}
  nav.addEventListener('scroll',railMore,{passive:true});window.addEventListener('resize',railMore);window.addEventListener('load',function(){setTimeout(railShow,60)});

  // 每個頁面最下面都放「聰明理財」介紹與 IG（頁面本身已經有就不重複放）
  function addPromo(){
    if(document.querySelector('.ig-footer'))return;
    var st2=document.createElement('style');st2.textContent='.ig-footer{max-width:960px;margin:36px auto 60px;padding:34px 16px 28px;text-align:center;border-top:1px solid #e8dcc3;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#86745f}.ig-footer .intro-title{font-family:"Noto Serif TC","Songti TC",serif;font-size:1.35rem;font-weight:700;color:#3a2f25;letter-spacing:.08em;margin:0 0 10px}.ig-footer .intro{max-width:640px;margin:0 auto 22px;font-size:1rem}.ig-footer .intro p{margin:0 0 16px}.ig-footer .intro p+p{padding-top:16px;border-top:1px dashed #e8dcc3}.ig-footer .intro .ln{display:block;line-height:2;text-wrap:balance}.ig-footer .intro p:first-child .ln:first-child{color:#3a2f25;font-weight:700}.ig-pill{display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:999px;border:1px solid #a4602a;color:#a4602a!important;background:#fffaf0;font-weight:700;font-size:1.05rem;text-decoration:none!important;transition:background .15s}.ig-pill:hover{background:#f4e8cf}.ig-pill svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';document.head.appendChild(st2);
    var f=document.createElement('footer');f.className='page-footer ig-footer';f.innerHTML='<p class="intro-title">聰明理財，輕鬆生活</p><div class="intro"><p><span class="ln">我是 Edward，本業是財務顧問。</span><span class="ln">每天做的事，就是打個阿泰爾以及幫人把關資產成長把錢算清楚、排整齊</span></p><p><span class="ln">這個模擬器是我遊戲之餘做的，免費給大家用</span><span class="ln">如果你也想把自己的財務理清楚，歡迎來找我聊</span></p></div><a class="ig-pill" href="https://jonesgoober8433-lab.github.io/edward-blog/index.html" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/></svg><span class="lb">Blog</span></a> <a class="ig-pill dc" href="https://discord.com/channels/1400350726051467285/1540052273743532122" target="_blank" rel="noopener noreferrer" aria-label="Discord"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6c2.6-.8 5.400-.8 8 0l2 2c1.500 2.800 2.200 5.500 2 9-1.500 1.200-3 1.800-4.500 2l-1-2c-1.600.4-3.400.4-5 0l-1 2c-1.500-.2-3-.8-4.500-2-.2-3.500.5-6.200 2-9z"/><path d="M9.500 12.500h.01M14.500 12.500h.01"/></svg><span class="lb">Discord</span></a>';
    document.body.insertBefore(f,nav);
  }

  // ---- 最下面的「參考資訊」：用過的網站，用圖示集中，點了就開該網站
  var REFS=[["楓情報 Artale 資料站", "https://kafuffu20.com/artale/", "kafuffu20.com.png", "命中計算（新葉城與 6 隻缺命中的怪物）、時間神殿裝備合成"], ["楓之谷圖鑑", "https://www.artalemaplestory.com/zh/monsters", "www.artalemaplestory.com.jpg", "命中計算：怪物命中需求、血量、經驗"], ["楓之谷掉落物查詢", "https://a2983456456.github.io/artale-drop/", "", "命中計算：怪物圖片與命中需求"], ["Maple-ACC-calculator", "https://a2983456456.github.io/Maple-ACC-calculator/", "", "命中率計算方式"], ["jamox80 技能模擬器", "https://jamox80.github.io/maplestory-skill-simulator/", "", "技能模擬器的原始版本"], ["阿泰爾 artale.live", "https://artale.live/tw/balance-patch", "artale.live.png", "魔改存檔（各職業調整第一、二版，官方已下架）、組隊任務教學"], ["冒險島世界 mapleartale", "https://mapleartale.com/exp-table/", "mapleartale.com.png", "升級時間：1～200 級經驗表"], ["Artale 經驗計算機", "https://artale-tools.archie-design.app/tools/exp-calculator", "", "升級時間：核對 1～12 級經驗"], ["MapleStory Wiki", "https://maplestorywiki.net/w/Ellin_Forest", "maplestorywiki.net.png", "地圖指引：艾靈森林、鯨魚號、瑪迦提亞城的名稱對照"]];

  // ---- 留言板（只有 Edward 看得到）：訪客留言送到 Edward 自己的 Google 表單回覆，頁面上不顯示任何人的留言。
  // 設定：BOARD.form＝Google 表單的 formResponse 網址，BOARD.entry＝留言欄位代號（entry.數字）。兩者都有填才會顯示留言板。
  var BOARD={form:'https://docs.google.com/forms/d/e/1FAIpQLSeFwQM2pY0lXhuirRuxnwsNovmVlfXw3zQN_pBJP2PGaZ455g/formResponse',entry:'entry.1549621807'};
  function addBoard(){
    if(!BOARD.form||!BOARD.entry||document.getElementById('edward-board'))return;
    var st=document.createElement('style');st.textContent='#edward-board{width:100%;min-width:0;box-sizing:border-box;max-width:1080px;margin:0 auto 24px;padding:18px 16px 0;border-top:1px solid #e8dcc3;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#3a2f25}#edward-board h3{margin:0 0 4px;font:700 20px "Noto Serif TC","Songti TC",serif}#edward-board .sub{margin:0 0 10px;color:#86745f;font-size:13px}#edward-board textarea{width:100%;min-height:96px;box-sizing:border-box;font:inherit;font-size:15px;background:#fdf6e6;border:1px solid #e8dcc3;border-radius:10px;padding:10px 12px;color:#3a2f25;resize:vertical}#edward-board .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}#edward-board button{border:1px solid #a4602a;background:#a4602a;color:#fffaf0;border-radius:999px;padding:8px 24px;font:700 15px inherit;cursor:pointer}#edward-board button[disabled]{opacity:.5;cursor:default}#edward-board .cnt{margin-left:auto;color:#86745f;font-size:12.5px}#edward-board .msg{margin-top:8px;font-weight:700;font-size:14.5px;color:#4d7a36}#edward-board .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}';document.head.appendChild(st);
    var sec=document.createElement('section');sec.id='edward-board';
    sec.innerHTML='<h3>留言板</h3><p class="sub">發現 Bug、數字不對、或有想要的功能，都可以留言給我。只有我看得到，不會公開顯示。</p><textarea id="eb-t" maxlength="500" placeholder="請寫下遇到的問題（例如：哪個頁面、做了什麼、看到什麼）…"></textarea><input class="hp" id="eb-h" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="row"><button type="button" id="eb-s">送出留言</button><span class="cnt"><span id="eb-n">0</span> / 500</span></div><div class="msg" id="eb-m" role="status"></div>';
    document.body.insertBefore(sec,nav);
    var t=sec.querySelector('#eb-t'),b=sec.querySelector('#eb-s'),m=sec.querySelector('#eb-m'),n=sec.querySelector('#eb-n'),last=0;
    t.addEventListener('input',function(){n.textContent=t.value.length;m.textContent=''});
    b.addEventListener('click',function(){
      var v=t.value.trim();if(!v){m.style.color='#a4602a';m.textContent='請先寫下留言內容';return}
      if(sec.querySelector('#eb-h').value)return;   // 機器人欄位被填就丟掉
      if(Date.now()-last<30000){m.style.color='#a4602a';m.textContent='請稍等一下再送出下一則';return}
      b.disabled=true;last=Date.now();
      var ua=navigator.userAgent,dev=/iPhone/.test(ua)?'iPhone 手機':/iPad/.test(ua)?'iPad 平板':/Android/.test(ua)?'Android '+(/Mobile/.test(ua)?'手機':'平板'):/Windows/.test(ua)?'Windows 電腦':/Macintosh/.test(ua)?'Mac 電腦（或 iPad）':/Linux/.test(ua)?'Linux 電腦':'未知裝置';
      var info='\n\n———\n留言頁面：'+document.title.split('｜')[0]+'｜螢幕大小：'+innerWidth+'×'+innerHeight+'｜裝置：'+dev;
      var fd=new FormData();fd.append(BOARD.entry,v+info);
      fetch(BOARD.form,{method:'POST',mode:'no-cors',body:fd}).then(function(){
        t.value='';n.textContent='0';m.style.color='#4d7a36';m.textContent='謝謝你幫我抓 Bug！我收到了，會盡快處理 🙏';
      }).catch(function(){m.style.color='#a4602a';m.textContent='送出失敗，請稍後再試一次';last=0}).then(function(){b.disabled=false});
    });
  }


  // ---- 公開修改紀錄（純文字 updates.txt）：一排工具圖示，按下去看該工具「用戶回報了什麼」＋「這次修了什麼」。找不到 updates.txt 就不顯示。
  function addUpdates(){
    if(document.getElementById('edward-updates'))return;
    var xhr=new XMLHttpRequest();xhr.open('GET','updates.txt?v=r179&t='+Math.floor(Date.now()/600000));
    xhr.onload=function(){if(xhr.status!==200||!/^##\s/m.test(xhr.responseText))return;build(xhr.responseText)};xhr.send();
    function build(txt){
      var list=[],cur2=null;
      txt.split(/\r?\n/).forEach(function(l){
        var m=l.match(/^##\s*(\d{4}-\d{1,2}-\d{1,2})\s*\|\s*(.+)$/);
        if(m){cur2={date:m[1],tools:m[2].split(/[,，、\s]+/).filter(Boolean),ask:'',fix:'',st:'done',t1:'',t2:''};list.push(cur2);return}
        if(!cur2)return;
        var a=l.match(/^(回報時間|修改時間|回報|修正|狀態)\s*[：:]\s*(.*)$/);if(!a)return;
        if(a[1]==='回報')cur2.ask=a[2];else if(a[1]==='修正')cur2.fix=a[2];else if(a[1]==='回報時間')cur2.t1=a[2].trim();else if(a[1]==='修改時間')cur2.t2=a[2].trim();else cur2.st=/處理|進行|待/.test(a[2])?'doing':'done'});
      list=list.filter(function(x){return x.ask||x.fix}).sort(function(a,b){var ka=(a.t2||a.t1||a.date),kb=(b.t2||b.t1||b.date);return ka<kb?1:ka>kb?-1:0});
      if(!list.length)return;
      var IDS=['sim','map','acc','exp','magic','mule','cmd','fx','temple'];
      var NAMES={sim:'技能模擬器',map:'地圖指引',acc:'命中計算',exp:'升級時間・組隊任務',mule:'祝福機',magic:'法師裝備模擬器',cmd:'快捷指令',fx:'匯率換算',temple:'時間神殿'};
      var curId=null;TOOLS.forEach(function(t){if(t.match.indexOf(cur)>=0)curId=t.id});if(!curId||IDS.indexOf(curId)<0)curId='sim';
      var sel=curId,showAll=false;
      var tl={};IDS.forEach(function(id){tl[id]=TOOLS.filter(function(t){return t.id===id})[0]});
      var st=document.createElement('style');st.textContent='#edward-updates{width:100%;min-width:0;box-sizing:border-box;max-width:1080px;margin:0 auto 24px;padding:18px 16px 0;border-top:1px solid #e8dcc3;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#3a2f25}#edward-updates .uh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}#edward-updates .tg{flex:none;border:1px solid #a4602a;background:#fffaf0;color:#a4602a;border-radius:999px;padding:4px 14px;font:700 13px "Noto Sans TC",sans-serif;cursor:pointer;white-space:nowrap}#edward-updates .tg:hover{background:#f4e8cf}#edward-updates h3{margin:0 0 4px;font:700 20px "Noto Serif TC","Songti TC",serif}#edward-updates .sub{margin:0 0 12px;color:#86745f;font-size:13px}'+
        '#edward-updates .ic{display:flex;gap:10px;overflow-x:auto;padding:6px 2px 10px;scrollbar-width:thin;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}#edward-updates .it{flex:none;position:relative;width:62px;height:62px;border-radius:18px;border:2px solid transparent;background:#fffaf0;cursor:pointer;padding:6px;box-shadow:0 4px 10px -6px rgba(120,88,48,.6);transition:transform .12s,border-color .12s}#edward-updates .it:hover{transform:translateY(-2px)}#edward-updates .it.on{border-color:#a4602a;background:#f4e8cf;box-shadow:0 8px 16px -8px rgba(164,96,42,.8)}#edward-updates .it .svg{display:block;width:100%;height:100%}#edward-updates .it .svg svg,#edward-updates .it .svg img{width:100%;height:100%;display:block}#edward-updates .it .n{position:absolute;right:-6px;top:-6px;min-width:20px;height:20px;border-radius:10px;background:#a4602a;color:#fffaf0;font:800 11.5px/20px "Noto Sans TC",sans-serif;text-align:center;padding:0 5px}#edward-updates .it.z{opacity:.55}'+
        '#edward-updates .cur{display:flex;align-items:center;gap:10px;margin:6px 0 10px;font:800 18px "Noto Serif TC",serif}#edward-updates .cur .svg{width:34px;height:34px;display:inline-flex}#edward-updates .cur .svg svg,#edward-updates .cur .svg img{width:100%;height:100%}#edward-updates .cur small{font:500 13px "Noto Sans TC",sans-serif;color:#86745f}'+
        '#edward-updates .card{background:#fffaf0;border:1px solid #e8dcc3;border-radius:14px;padding:12px 16px;margin:0 0 10px}#edward-updates .card .hd{display:flex;gap:8px;align-items:center;margin-bottom:6px;font-size:13px;color:#86745f}#edward-updates .tm{font-weight:700;color:#6b5636}#edward-updates .badge{border-radius:999px;padding:0 10px;font-size:12px;font-weight:800;line-height:1.8}#edward-updates .b-done{background:#e3efd8;color:#4d7a36}#edward-updates .b-doing{background:#fde9d2;color:#b3541a}#edward-updates .tag{background:#f4e8cf;border-radius:999px;padding:0 9px;font-size:12px;color:#6b5636}'+
        '#edward-updates .row span{min-width:0;overflow-wrap:anywhere}#edward-updates .row{display:grid;grid-template-columns:62px minmax(0,1fr);gap:4px 10px;font-size:14.5px;line-height:1.7;margin-top:2px}#edward-updates .row b{color:#a4602a}#edward-updates .empty{padding:18px;text-align:center;color:#86745f;background:#fffaf0;border:1px dashed #e0cfa8;border-radius:14px}#edward-updates .more{border:1px solid #a4602a;background:#fffaf0;color:#a4602a;border-radius:999px;padding:6px 20px;font:700 14px inherit;cursor:pointer}@media(max-width:700px){#edward-updates .row{grid-template-columns:minmax(0,1fr)}}';
      document.head.appendChild(st);
      var sec=document.createElement('section');sec.id='edward-updates';document.body.insertBefore(sec,document.getElementById('edward-board')||document.getElementById('edward-refs')||nav);
      function icon(id,k){var t=tl[id];return t?t.icon.split('ni_'+id).join('nu'+k+'_'+id):''}
      function cnt(id){return list.filter(function(x){return x.tools.indexOf(id)>=0||x.tools.indexOf('all')>=0}).length}
      function fmtT(s){var m=String(s||'').match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T]+(\d{1,2}):(\d{2}))?/);if(!m)return s||'';return m[2]+'/'+m[3]+(m[4]?' '+('0'+m[4]).slice(-2)+':'+m[5]:'')}
      function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
      function render(){
        var items=list.filter(function(x){return x.tools.indexOf(sel)>=0||x.tools.indexOf('all')>=0});var shown=showAll?items:items.slice(0,4);
        sec.innerHTML='<div class="uh"><h3>📢 公開回覆：回報了什麼、這次修了什麼</h3>'+(items.length>4?'<button type="button" class="tg" data-tg="1" aria-expanded="'+(showAll?'true':'false')+'">'+(showAll?'收合 ▲':'展開全部 '+items.length+' 則 ▼')+'</button>':'')+'</div><p class="sub">這裡公開整理大家回報的問題和我的修正（只寫問題摘要，不放名字或 Email）。點上面的圖示，看那個工具的紀錄。</p>'+
          '<div class="ic">'+IDS.map(function(id){var n=cnt(id);return '<button type="button" class="it '+(id===sel?'on':'')+(n?'':' z')+'" data-id="'+id+'" title="'+NAMES[id]+'"><span class="svg">'+icon(id,'a')+'</span>'+(n?'<span class="n">'+n+'</span>':'')+'</button>'}).join('')+'</div>'+
          '<div class="cur"><span class="svg">'+icon(sel,'b')+'</span>'+NAMES[sel]+'<small>共 '+items.length+' 則</small></div>'+
          (shown.length?shown.map(function(x){var d=x.date.split('-');return '<div class="card"><div class="hd"><span class="tm">🕒 回報 '+fmtT(x.t1||x.date)+(x.st==='doing'?'':' → 修正 '+fmtT(x.t2||x.date))+'</span><span class="badge '+(x.st==='doing'?'b-doing':'b-done')+'">'+(x.st==='doing'?'處理中':'已修正 ✓')+'</span>'+(x.tools.indexOf('all')>=0?'<span class="tag">全站</span>':x.tools.length>1?x.tools.filter(function(t){return t!==sel&&NAMES[t]}).map(function(t){return '<span class="tag">'+NAMES[t]+'</span>'}).join(''):'')+'</div>'+(x.ask?'<div class="row"><b>回報</b><span>'+esc(x.ask)+'</span></div>':'')+(x.fix?'<div class="row"><b>這次修了</b><span>'+esc(x.fix)+'</span></div>':'')+'</div>'}).join(''):'<div class="empty">這個工具目前還沒有公開紀錄。</div>')+
          (items.length>4?'<div style="text-align:center;margin-top:6px"><button type="button" class="more" data-more="1">'+(showAll?'收合 ▲':'還有 '+(items.length-4)+' 則，展開 ▼')+'</button></div>':'')}
      sec.addEventListener('click',function(e){var b=e.target.closest('.it');if(b){sel=b.dataset.id;showAll=false;render();return}if(e.target.closest('.more')||e.target.closest('.tg')){showAll=!showAll;render();if(!showAll){var top=sec.getBoundingClientRect().top;if(top<0)sec.scrollIntoView({block:'start'})}}});
      render()}
  }

  function addRefs(){
    if(document.getElementById('edward-refs'))return;
    var st3=document.createElement('style');st3.textContent='#edward-refs{width:100%;min-width:0;box-sizing:border-box;max-width:1080px;margin:0 auto 70px;padding:18px 16px 0;border-top:1px solid #e8dcc3;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#86745f;font-size:13px;line-height:1.6}#edward-refs h3{margin:0 0 4px;font:700 17px "Noto Serif TC","Songti TC",serif;color:#3a2f25;letter-spacing:.06em}#edward-refs .sub{margin:0 0 12px;font-size:12.5px}#edward-refs .g{display:flex;flex-direction:column;gap:10px;align-items:center}#edward-refs .rw{display:flex;justify-content:center;gap:10px}#edward-refs a.r{display:flex;flex-direction:column;align-items:center;gap:6px;width:104px;padding:10px 6px 8px;border:1px solid #e8dcc3;border-radius:14px;background:#fffaf0;color:#3a2f25;text-decoration:none;text-align:center;font-size:12px;font-weight:700;line-height:1.3}#edward-refs a.r:hover{border-color:#a4602a;box-shadow:0 3px 10px rgba(58,47,37,.15)}#edward-refs a.r .ico{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:#f4e8cf;overflow:hidden;font:700 18px "Noto Serif TC",serif;color:#a4602a}#edward-refs a.r .ico img{width:30px;height:30px;object-fit:contain}';document.head.appendChild(st3);
    var s=document.createElement('section');s.id='edward-refs';
    s.innerHTML='<h3>參考資訊</h3><p class="sub">這個網站用到的資料與參考來源，點圖示可以開啟該網站（滑過可看用在哪裡）。非官方整理，數字可能與遊戲內不同，請自行核對。</p><div class="g">'+REFS.map(function(x){return '<a class="r" href="'+x[1]+'" target="_blank" rel="noopener noreferrer" title="'+x[3]+'"><span class="ico">'+(x[2]?'<img src="ref-icons/'+x[2]+'" alt="">':x[0].charAt(0))+'</span>'+x[0]+'</a>'}).join('')+'</div>';
    document.body.insertBefore(s,nav);
    // 對稱排列：依寬度算出行數，每行數量平均分配（各行最多差 1 個），置中
    var g=s.querySelector('.g'),tiles=[].slice.call(g.children);
    function layoutRefs(){
      var W=g.clientWidth||s.clientWidth-32,per=Math.max(1,Math.floor((W+10)/(104+10))),n=tiles.length,rows=Math.ceil(n/per),base=Math.floor(n/rows),extra=n%rows,i=0;
      g.innerHTML='';
      for(var r=0;r<rows;r++){var cnt=base+(r<extra?1:0),row=document.createElement('div');row.className='rw';for(var k=0;k<cnt;k++)row.appendChild(tiles[i++]);g.appendChild(row)}
    }
    layoutRefs();var lastW=window.innerWidth;window.addEventListener('resize',function(){if(window.innerWidth!==lastW){lastW=window.innerWidth;layoutRefs()}});
  }

  // ---- 每頁統一：標題前放工具圖示、右上角放 Instagram、字型與標題大小統一
  function addChrome(){
    if(document.getElementById('edward-chrome'))return;
    var st=document.createElement('style');st.id='edward-chrome';
    st.textContent='h1,h2,h3,h4,label,summary,button,.tab,.res small,.sub,.answer,#ed-sub a{text-wrap:balance}p,li,.muted,div,td{text-wrap:pretty}body{line-break:strict}'+
    'body{font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif}button,input,select,textarea{font-family:inherit}'+
    'body h1{font:700 28px/1.25 "Noto Serif TC","Songti TC",serif;letter-spacing:.04em;color:#3a2f25;margin:0 0 6px}'+
    'body h2{font:700 20px/1.35 "Noto Serif TC","Songti TC",serif;color:#3a2f25}'+
    'body h3{font-weight:700}'+
    'body h1.has-ic{display:flex;align-items:center;gap:12px}.hic{flex:0 0 auto;width:44px;height:44px;display:inline-flex}.hic svg{width:100%;height:100%;display:block}'+
    '.ed-ig{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;border:1px solid #a4602a;color:#a4602a;background:#fffaf0;font:700 15px "Noto Sans TC","PingFang TC",system-ui,sans-serif;text-decoration:none;white-space:nowrap}.ed-ig:hover{background:#f4e8cf}.ed-ig svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
    '@media(min-width:701px) and (max-width:1340px){header.topbar{padding-top:66px!important}}.ed-links{display:flex;gap:8px}.ed-host{position:relative}@media(min-width:701px){.ed-host{padding-right:240px!important}.ed-host>.ed-links{position:absolute;right:16px;top:20px}}'+
    '.ed-sim>.ed-links{display:flex;width:fit-content;align-self:flex-end;margin:0 0 10px auto}@media(min-width:1000px){.ed-sim{position:static!important}.ed-sim>.ed-links{position:absolute;right:20px;top:20px;margin:0}}'+
    'body>.ed-links{position:absolute!important;right:28px!important;top:16px!important;margin:0!important;z-index:50}@media(max-width:700px){body h1{font-size:24px}.hic{width:36px;height:36px}.ed-host>.ed-links{display:flex;width:fit-content;margin:0 0 10px auto;padding:6px 12px;font-size:13px}}';
    document.head.appendChild(st);
    var h=document.querySelector('h1');if(!h)return;
    var id=null;TOOLS.forEach(function(t){if(t.match.indexOf(cur)>=0)id=t.id});
    if(id&&id!=='sim'&&!h.querySelector('img,svg')){h.classList.add('has-ic');var s=document.createElement('span');s.className='hic';s.innerHTML=ICON(id);h.insertBefore(s,h.firstChild)}
    var host=h.parentElement;
    var own=document.querySelectorAll('header .ig-pill,.toolbar .ig-pill');for(var oi=0;oi<own.length;oi++)own[oi].style.display='none'; // 頁面自己的改用統一位置
    host.classList.add(id==='sim'?'ed-sim':'ed-host');
    var a=document.createElement('div');a.className='ed-links';
    a.innerHTML='<a class="ed-ig" href="https://jonesgoober8433-lab.github.io/edward-blog/index.html" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/></svg><span class="lb">Blog</span></a> <a class="ed-ig dc" href="https://discord.com/channels/1400350726051467285/1540052273743532122" target="_blank" rel="noopener noreferrer" aria-label="Discord"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6c2.6-.8 5.400-.8 8 0l2 2c1.500 2.800 2.200 5.500 2 9-1.500 1.200-3 1.800-4.500 2l-1-2c-1.600.4-3.400.4-5 0l-1 2c-1.500-.2-3-.8-4.500-2-.2-3.500.5-6.200 2-9z"/><path d="M9.500 12.500h.01M14.500 12.500h.01"/></svg><span class="lb">Discord</span></a>';
    document.body.appendChild(a);
    if(id==='sim'){var fit=function(){a.classList.remove('stack');var x=a.getBoundingClientRect(),y=h.getBoundingClientRect();if(x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top)a.classList.add('stack')};fit();window.addEventListener('resize',fit);setTimeout(fit,400)}
  }



  // ---- 合併的工具：頁內分頁（練功計算＝命中計算＋升級時間；小工具＝快捷指令＋匯率換算）
  var SUBTABS={'acc.html':'acc','exp.html':'acc','cmd.html':'cmd','fx.html':'cmd','iphone.html':'cmd'};
  var SUBGROUPS={acc:[['命中計算','acc.html','acc'],['升級・組隊','exp.html','exp']],cmd:[['快捷指令','cmd.html','cmd'],['匯率換算','fx.html','fx'],['放到桌面','iphone.html','iphone']]};
  function addSubTabs(){
    var g=SUBTABS[cur];if(!g||document.getElementById('ed-sub'))return;
    var h=document.querySelector('h1');if(!h)return;var anchor=h.closest('header')||h;
    var st=document.createElement('style');st.textContent='@media(min-width:701px) and (max-width:1180px){body #ed-sub{margin-top:66px}}#ed-sub{max-width:1050px;margin:12px auto 0;padding:0 16px;display:flex;gap:12px;flex-wrap:wrap;font-family:"Noto Sans TC","PingFang TC",system-ui,sans-serif}#ed-sub a{display:flex;align-items:center;gap:10px;flex:1 1 220px;max-width:340px;border:2px solid #a4602a;background:#fffaf0;color:#a4602a;border-radius:16px;padding:10px 18px;font-weight:800;font-size:19px;text-decoration:none;box-shadow:0 3px 10px -4px rgba(120,88,48,.45);transition:transform .15s}#ed-sub a:hover{transform:translateY(-2px)}#ed-sub a.on{background:#a4602a;color:#fffaf0;box-shadow:0 6px 14px -6px rgba(120,88,48,.7)}#ed-sub .sl{white-space:nowrap}#ed-sub .si{width:34px;height:34px;flex:none;display:inline-flex}#ed-sub .si svg,#ed-sub .si img{width:100%;height:100%;display:block}#ed-sub a.on .si{background:#fffaf0;border-radius:9px;padding:2px}@media(max-width:700px){#ed-sub{padding:0 12px;margin-top:10px;gap:8px}#ed-sub a{flex:1 1 0;min-width:0;padding:8px 10px;font-size:16px;gap:8px;max-width:none}#ed-sub .si{width:28px;height:28px}#ed-sub.n3 a{flex-direction:column;justify-content:center;gap:4px;padding:8px 4px;font-size:15px;text-align:center}}@media(min-width:701px){#ed-sub.n3 a{flex-basis:170px}}';document.head.appendChild(st);
    var d=document.createElement('div');d.id='ed-sub';if(SUBGROUPS[g].length>2)d.className='n3';
    d.innerHTML=SUBGROUPS[g].map(function(t){var tl=TOOLS.filter(function(x){return x.id===t[2]})[0];var ic=tl?tl.icon.split('ni_'+t[2]).join('nt_'+t[2]):'';return '<a href="'+t[1]+'" class="'+(t[1]===cur?'on':'')+'"><span class="si">'+ic+'</span><span class="st">'+t[0].split('・').map(function(s,i,a){return '<span class="sl">'+s+(i<a.length-1?'・':'')+'</span>'}).join('')+'</span></a>'}).join('');
    anchor.parentNode.insertBefore(d,anchor);
  }

  // ---- 技能模擬器三個版本：最初版／Tespia v2 測試版／2026.11.24 正式版（皇家騎士團改版）
  function addVersion(){
    var isSim=['','index.html','official-index.html','official-simulator.html','v1124-index.html','v1124-simulator.html'].indexOf(cur)>=0;
    if(!isSim||document.getElementById('ed-ver'))return;
    var here=/^official-/.test(cur)?'official':'v1124';
    var q=location.search,onSim=/simulator\.html$/.test(cur);
    var prof=(new URLSearchParams(q)).get('prof')||'';
    var royal=/^(soulmaster|flamewizard|windbreaker|nightwalker|striker)/i.test(prof);
    function hrefOf(v){
      if(v==='official') return (onSim&&q&&!royal)?'official-simulator.html'+q:'official-index.html';
      return (onSim&&q)?'v1124-simulator.html'+q:'v1124-index.html';
    }
    var IC={
      official:'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 5.5V21.5"/><path d="M9 8h6M9 12h6"/></svg>',
      v1124:'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16.5 12 4l8 12.5H4z"/><path d="M8 16.5 12 10l4 6.5"/><path d="M3 20h18"/></svg>'
    };
    var LABELS={official:['最初版','正式版（最初版）'],v1124:['11/24 正式版','2026.11.24 正式版']};
    var BLURB={
      official:'目前是<b>正式版（最初版）</b>：最早公開的冒險家技能資料。',
      v1124:'目前是<b>2026.11.24 正式版</b>：皇家騎士團用<a href="https://artale.live/tw/patch-notes/cygnus-knights/soulmaster">這天的改版說明</a>。沒寫到的技能沿用最初版。'
    };
    var st=document.createElement('style');
    st.textContent='#ed-ver{max-width:960px;margin:0 auto;padding:12px 16px 0;text-align:center;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#3a2f25}'+
     '#ed-ver .icons{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}'+
     '#ed-ver .icons a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:108px;min-height:84px;padding:8px 6px 7px;box-sizing:border-box;border:1px solid #e2d3bc;border-radius:14px;background:#fff;color:#6b5846;text-decoration:none;font:700 12px/1.25 "Noto Sans TC","PingFang TC",sans-serif}'+
     '#ed-ver .icons a .ic{width:28px;height:28px;display:flex}#ed-ver .icons a svg{width:28px;height:28px;stroke:#a4602a}'+
     '#ed-ver .icons a .now{display:none;font-size:10px;letter-spacing:.12em}'+
     '#ed-ver .icons a.on{background:#a4602a;color:#fffaf0;border-color:#8a4e1e;box-shadow:0 0 0 3px #e7c9a4}'+
     '#ed-ver .icons a.on svg{stroke:#fffaf0}#ed-ver .icons a.on .now{display:block}'+
     '#ed-ver p{margin:8px auto 0;max-width:640px;font-size:13.5px;line-height:1.55;color:#86745f}#ed-ver p a{color:#a4602a;font-weight:700}'+
     '@media(max-width:700px){#ed-ver{padding:8px 10px 0}#ed-ver .icons{gap:6px}#ed-ver .icons a{width:104px;min-height:76px;font-size:11px}}';
    document.head.appendChild(st);
    var d=document.createElement('div');d.id='ed-ver';
    d.innerHTML='<div class="icons" role="tablist">'+['official','v1124'].map(function(v){
      var on=v===here;
      return '<a role="tab" href="'+hrefOf(v)+'" title="'+LABELS[v][1]+'" aria-current="'+(on?'page':'false')+'" class="'+(on?'on':'')+'"><span class="ic">'+IC[v]+'</span><span class="lb">'+LABELS[v][0]+'</span><span class="now">目前</span></a>';
    }).join('')+'</div><p>'+BLURB[here]+'</p>';
    document.body.insertBefore(d,document.body.firstChild);
    var answered=false;
    function picked(){return answered}
    function setPick(v){answered=true}
    if(!onSim)return;
    var ms=document.createElement('style');
    ms.textContent='#ed-vp{position:fixed;inset:0;z-index:20000;background:rgba(58,47,37,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif}'+
      '#ed-vp .box{background:#fffaf0;border:1px solid #e8dcc3;border-radius:16px;max-width:440px;width:100%;padding:22px 20px;color:#3a2f25;box-shadow:0 12px 40px rgba(0,0,0,.3)}'+
      '#ed-vp h3{margin:0 0 6px;font:700 20px "Noto Serif TC","Songti TC",serif}#ed-vp p.s{margin:0 0 14px;color:#86745f;font-size:14px;line-height:1.55}'+
      '#ed-vp button{display:block;width:100%;text-align:left;margin:8px 0 0;padding:12px 14px;border-radius:12px;border:1px solid #a4602a;background:#fffaf0;color:#3a2f25;cursor:pointer;font:inherit}'+
      '#ed-vp button b{display:block;color:#a4602a;font-size:16px}#ed-vp button span{font-size:13px;color:#86745f;line-height:1.5}'+
      '#ed-vp button.cur{background:#f4e8cf}#ed-vp button:hover{background:#f4e8cf}';
    document.head.appendChild(ms);
    var replaying=false;
    function isRoyalNow(){var sel=document.getElementById('professionSelect'),t=sel&&sel.selectedOptions[0]?sel.selectedOptions[0].text:'';return /聖魂劍士|烈焰巫師|破風使者|暗夜行者|閃雷悍將|SoulMaster|FlameWizard|WindBreaker|NightWalker|Striker/i.test(t)||(!sel&&royal)}
    var CHOICES=[
      ['official','正式版（最初版）','最早公開的冒險家技能資料。皇家騎士團還沒有這一版。'],
      ['v1124','2026.11.24 正式版','皇家騎士團用這天的改版說明，沒寫到的技能沿用最初版。']
    ];
    function ask(resume){
      if(document.getElementById('ed-vp'))return;
      var m=document.createElement('div');m.id='ed-vp';
      m.innerHTML='<div class="box" role="dialog" aria-modal="true"><h3>要使用哪一個版本？</h3><p class="s">每次打開技能模擬器，第一次點配點都會先問一次。隨時可以用最上方的圖示換版本。</p>'+
        CHOICES.map(function(c){return '<button type="button" data-v="'+c[0]+'" class="'+(c[0]===here?'cur':'')+'"><b>'+c[1]+'</b><span>'+c[2]+(c[0]===here?'（你現在在這一版）':'')+'</span></button>'}).join('')+'</div>';
      document.body.appendChild(m);
      m.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;var v=b.dataset.v;setPick(v);
        if(v===here){m.remove();resume()}
        else location.href=hrefOf(v)});
    }
    document.addEventListener('click',function(e){
      if(replaying||picked()||isRoyalNow())return;var b=e.target.closest&&e.target.closest('button[onclick]');if(!b)return;
      if(!/^(increaseSkill|maxSkill)\(/.test(b.getAttribute('onclick')||''))return;
      e.preventDefault();e.stopImmediatePropagation();
      ask(function(){replaying=true;try{b.click()}finally{replaying=false}});
    },true);
    document.addEventListener('focusin',function(e){var i=e.target;if(i&&i.classList&&i.classList.contains('skill-level-input'))i.dataset.prev=i.value});
    document.addEventListener('change',function(e){
      var i=e.target;if(replaying||picked()||isRoyalNow()||!i||!i.classList||!i.classList.contains('skill-level-input'))return;
      var prev=+(i.dataset.prev||0),now=+i.value;if(!(now>prev))return;
      e.stopImmediatePropagation();i.value=prev;
      ask(function(){replaying=true;try{i.value=now;i.dispatchEvent(new Event('change',{bubbles:true}))}finally{replaying=false}});
    },true);
  }

  // ---- 手機版：左上角下拉選單（取代底部工具欄）＋右上角 Instagram
  function addTopbar(){
    if(document.getElementById('ed-top'))return;
    var id=null,name='選擇工具';TOOLS.forEach(function(x){if(x.match.indexOf(cur)>=0){var gt=x.g?TOOLS.filter(function(y){return y.id===x.g})[0]:x;id=gt.id;name=gt.name}});
    var s=document.createElement('style');
    s.textContent='#ed-top,#ed-menu-list{display:none}@media(max-width:700px){'+
     '#ed-top{position:fixed;left:0;right:0;top:0;height:52px;z-index:10000;background:#f5ecdb;border-bottom:1px solid #e8dcc3;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px;font-family:"Noto Sans TC","PingFang TC",system-ui,sans-serif}'+
     '#ed-menu{display:inline-flex;align-items:center;gap:6px;flex:0 1 auto;min-width:0;max-width:none;padding:5px 12px 5px 6px;border-radius:999px;border:1px solid #a4602a;background:#fffaf0;color:#3a2f25;font:700 14px "Noto Sans TC",system-ui,sans-serif;cursor:pointer}'+
     '#ed-menu .mi{width:28px;height:28px;display:inline-flex;flex:0 0 auto}#ed-menu .mi svg,#ed-menu .mi img{width:100%;height:100%;display:block}#ed-menu .mt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ed-menu .ch{width:14px;height:14px;fill:none;stroke:#a4602a;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .15s}#ed-menu[aria-expanded=true] .ch{transform:rotate(180deg)}'+
     '#ed-top .edig{align-self:center;margin:0;display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;border:1px solid #a4602a;background:#fffaf0;color:#a4602a;font:700 12.5px "Noto Sans TC",system-ui,sans-serif;text-decoration:none;white-space:nowrap}#ed-top .edig svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
     '#ed-menu-list{position:fixed;left:10px;top:58px;z-index:10001;width:min(300px,calc(100vw - 20px));max-height:calc(100vh - 70px);overflow:auto;background:#fffaf0;border:1px solid #e8dcc3;border-radius:16px;padding:6px;box-shadow:0 12px 30px rgba(58,47,37,.28)}#ed-menu-list.open{display:block}'+
     '#ed-menu-list a{display:flex;align-items:center;gap:12px;padding:9px 10px;border-radius:12px;text-decoration:none;color:#3a2f25;font:700 15px "Noto Sans TC",system-ui,sans-serif}#ed-menu-list a.on{background:#f4e8cf;color:#a4602a}#ed-menu-list .mi{width:32px;height:32px;display:inline-flex;flex:0 0 auto}#ed-menu-list .mi svg,#ed-menu-list .mi img{width:100%;height:100%;display:block}'+
     '.ed-links,.ed-ig,header .ig-pill,.toolbar .ig-pill{display:none!important}.bar{top:52px!important}}'+
     '@media(max-width:379px){#ed-top .edig.dc .lb{display:none}}';
    document.head.appendChild(s);
    var SHORTN={'法師裝備模擬器':'法師裝備','技能模擬器':'技能模擬'};
    var cur2=TOOLS.filter(function(x){return x.id===id})[0];
    var bar=document.createElement('div');bar.id='ed-top';
    bar.innerHTML='<button type="button" id="ed-menu" aria-expanded="false" aria-haspopup="true" aria-controls="ed-menu-list"><span class="mi">'+(cur2?cur2.icon.split('ni_'+cur2.id).join('nt_'+cur2.id):'')+'</span><span class="mt">'+(SHORTN[name]||name)+'</span><svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'+
     '<a class="edig" href="https://jonesgoober8433-lab.github.io/edward-blog/index.html" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/></svg><span class="lb">Blog</span></a> <a class="edig dc" href="https://discord.com/channels/1400350726051467285/1540052273743532122" target="_blank" rel="noopener noreferrer" aria-label="Discord"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6c2.6-.8 5.400-.8 8 0l2 2c1.500 2.800 2.200 5.500 2 9-1.500 1.200-3 1.800-4.500 2l-1-2c-1.600.4-3.400.4-5 0l-1 2c-1.500-.2-3-.8-4.500-2-.2-3.500.5-6.200 2-9z"/><path d="M9.500 12.500h.01M14.500 12.500h.01"/></svg><span class="lb">Discord</span></a>';
    var list=document.createElement('div');list.id='ed-menu-list';list.setAttribute('role','menu');
    list.innerHTML=TOOLS.filter(function(x){return !x.hide}).map(function(x){return '<a role="menuitem" href="'+x.href+'" class="'+(x.id===id?'on':'')+'"><span class="mi">'+x.icon.split('ni_'+x.id).join('nm_'+x.id)+'</span>'+x.name+'</a>'}).join('');
    document.body.appendChild(bar);document.body.appendChild(list);
    var btn=bar.querySelector('#ed-menu');
    function tog(o){list.classList.toggle('open',o);btn.setAttribute('aria-expanded',String(o))}
    btn.addEventListener('click',function(e){e.stopPropagation();tog(!list.classList.contains('open'))});
    document.addEventListener('click',function(e){if(!list.contains(e.target))tog(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')tog(false)});
  }
  function add(){document.body.appendChild(nav);addTopbar();addChrome();addSubTabs();addVersion();addPromo();addUpdates();addBoard();addRefs()}
  if(document.body)add();else document.addEventListener('DOMContentLoaded',add);
})();

// ---- Blog 與 Discord 按鈕發亮（右上角、手機頂列、頁尾共用）
(function(){
  if(document.getElementById('ed-link-glow'))return;
  var s=document.createElement('style');s.id='ed-link-glow';
  var all='.ed-ig,.edig,.ig-pill',dc='.ed-ig.dc,.edig.dc,.ig-pill.dc';
  s.textContent='@keyframes edGlow{0%,100%{box-shadow:0 0 8px 1px rgba(224,128,58,.3)}50%{box-shadow:0 0 0 4px rgba(224,128,58,.12),0 0 18px 4px rgba(224,128,58,.5)}}'+
  '@keyframes edGlowDc{0%,100%{box-shadow:0 0 8px 1px rgba(88,101,242,.3)}50%{box-shadow:0 0 0 4px rgba(88,101,242,.12),0 0 18px 4px rgba(88,101,242,.5)}}'+
  all+'{border-color:#d9822b!important;animation:edGlow 2.6s ease-in-out infinite;transition:transform .15s}'+
  dc+'{border-color:#5865f2!important;color:#4752c4!important;animation-name:edGlowDc}'+
  '.ed-ig:hover,.edig:hover,.ig-pill:hover{transform:translateY(-1px);animation:none}'+
  '@media(prefers-reduced-motion:reduce){'+all+'{animation:none}}';
  document.head.appendChild(s);
})();
