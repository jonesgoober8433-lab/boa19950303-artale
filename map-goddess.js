/* 女神之塔入口的 20 片雲：位置取自原版地圖資料，並用 Edward 2027/1/1 的直播逐片核對。攻略頁只看圖；分工房間傳 opt.slot 進來就能點 */
(function(){
  var P=[[51,459],[310,460],[228,290],[500,281],[371,71],[530,63],[547,647],[971,665],[649,447],[653,336],[805,342],[733,156],[1087,469],[1214,481],[1406,375],[981,257],[1184,206],[943,54],[1176,55],[1369,81]];
  function id(i){return ('0'+(i+1)).slice(-2)}
  window.MAPGOD={
    pts:P,
    ids:P.map(function(p,i){return id(i)}),
    zones:[['左邊',0,6],['中間',6,12],['右邊',12,20]],
    clouds:function(opt){var live=opt&&opt.slot;
      return '<svg class="gmap" viewBox="0 0 1500 754" role="img" aria-label="入口地圖，20 片雲的位置。左邊 1 到 6 號，中間 7 到 12 號，右邊 13 到 20 號，每區由下往上編號"><image href="party-img/goddess-map-cloud.jpg" width="1500" height="754"/>'+P.map(function(p,i){var v=live?opt.slot(id(i)):null;
        return '<g'+(live?' class="slot" role="button" tabindex="0" data-slot="'+id(i)+'" aria-label="'+(i+1)+' 號雲，'+(v?'已認領':'還沒有人')+'"':'')+'><circle cx="'+p[0]+'" cy="'+p[1]+'" r="54" fill="'+(v?v.bg:'#fffaf0')+'" stroke="'+(v&&v.me?'#ffd21f':'#3a2f25')+'" stroke-width="'+(v&&v.me?14:7)+'"/><text x="'+p[0]+'" y="'+(p[1]+22)+'" text-anchor="middle" font-size="62" font-weight="800" fill="'+(v?v.fg:'#3a2f25')+'">'+(i+1)+'</text></g>'}).join('')+'</svg>'},
    walk:function(){var W=[[202,120,5],[202,323,3],[202,527,7],[1290,62,5],[1290,296,5],[1290,527,5]];
      return '<svg class="gmap" viewBox="0 0 1500 696" role="img" aria-label="散步路各平台的怪物數量。左邊由上到下 5、3、7 隻；右邊由上到下 5、5、5 隻"><image href="party-img/goddess-map-walk.jpg" width="1500" height="696"/>'+W.map(function(w){return '<rect x="'+(w[0]-100)+'" y="'+(w[1]-50)+'" width="200" height="100" rx="50" fill="#fffaf0" stroke="#3a2f25" stroke-width="7"/><text x="'+w[0]+'" y="'+(w[1]+25)+'" text-anchor="middle" font-size="70" font-weight="800" fill="#3a2f25">'+w[2]+' 隻</text>'}).join('')+'</svg>'}
  };
})();
