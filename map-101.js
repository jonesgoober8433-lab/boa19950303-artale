/* 101 玩具城第二、四、五關示意圖。攻略頁只看圖；分工房間傳 opt.slot 進來，就會變成可以點的格子 */
(function(){
  var M='#6a2fa0',P='#b4552f',X='#7a6850',G='#2e6f8e',T='#2f3a40';
  // [格子代號（可多格）, 門上的字, 左右, y, 顏色, 第一行, 第二行]
  var S4=[[null,'✕','L',122,X,'空門','不用進'],[['41'],'1','R',250,M,'哭臉','法師洞'],[['42'],'2','L',342,M,'哭臉','法師洞'],[['43'],'3','R',434,M,'哭臉','法師洞'],[['44'],'4','L',576,P,'生氣臉','物理洞'],[['45','46'],'5','R',668,P,'生氣臉','物理洞 2 隻','物理洞 2 隻']];
  var S5=[[['51'],'1','L',62,M,'法師洞','最上面'],[['52'],'2','R',166,G,'一般','靈魂迅移、二段跳','聖魂、夜使者適合'],[['53'],'3','L',258,G,'一般',''],[['54'],'4','R',350,G,'一般',''],[['55'],'5','R',446,G,'一般','平台上'],[['56'],'6','L',736,T,'盜賊洞','最下面']];
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function cut(s){var n=0,o='';for(var c of String(s)){n+=c.charCodeAt(0)>255?2:1;if(n>12)return o+'…';o+=c}return o}
  function plat(y,w,c){return '<rect x="'+(300-w/2)+'" y="'+y+'" width="'+w+'" height="16" rx="4" fill="'+c+'"/>'}
  function pill(id,L,y,opt,n){var v=opt.slot(id),x=L?12:418;
    return '<g class="slot'+(v?' has':'')+(v&&v.me?' mine':'')+'" data-slot="'+id+'" role="button" tabindex="0" aria-label="'+esc(n)+'，'+(v?esc(v.name):'還沒有人')+'"><rect class="hit" x="'+(L?0:330)+'" y="'+(y-14)+'" width="270" height="62" fill="transparent"/><rect class="pill" x="'+x+'" y="'+(y-4)+'" width="170" height="42" rx="21" fill="'+(v?v.bg:'#fffdf7')+'" stroke="'+(v?'#3a2f25':'#a4602a')+'" stroke-width="'+(v&&v.me?4:2)+'"'+(v?'':' stroke-dasharray="7 5"')+'/><text x="'+(x+85)+'" y="'+(y+26)+'" text-anchor="middle" font-size="25" font-weight="800" fill="'+(v?v.fg:'#a4602a')+'">'+(v?esc(cut(v.name)):'點我認領')+'</text></g>'}
  function door(d,opt,stage){var L=d[2]==='L',y=d[3],x=L?238:362,tx=L?150:450,an=L?'end':'start',o='',live=opt&&opt.slot&&d[0];
    if(live){o+='<text x="'+(L?97:503)+'" y="'+(y-20)+'" text-anchor="middle" font-size="24" class="lb">'+(d[7]||(d[5]==='一般'?(d[6]||'一般'):d[5]+(d[6]?'・'+d[6]:'')))+'</text>';
      d[0].forEach(function(id,i){o+=pill(id,L,y-4+i*48,opt,stage+' '+d[1]+' 號'+(d[0].length>1?' 第 '+(i+1)+' 人':''))})}
    else{var two=d[6]&&d[6].length>5&&d[5]==='一般';
      if(two)o+='<text x="'+tx+'" y="'+(y-12)+'" text-anchor="'+an+'" font-size="28" class="la">適合</text><text x="430" y="'+(y+16)+'" font-size="23" class="lb">聖魂（靈魂迅移）</text><text x="430" y="'+(y+44)+'" font-size="23" class="lb">夜使者（二段跳）</text>';
      else o+='<text x="'+tx+'" y="'+(y+(d[6]?0:11))+'" text-anchor="'+an+'" font-size="31" class="la">'+d[5]+'</text>'+(d[6]?'<text x="'+tx+'" y="'+(y+31)+'" text-anchor="'+an+'" font-size="25" class="lb">'+d[6]+'</text>':'')}
    return '<g><rect x="'+(x-32)+'" y="'+(y-34)+'" width="64" height="68" rx="10" fill="'+d[4]+'" stroke="#fff8e6" stroke-width="4"/><text x="'+x+'" y="'+(y+15)+'" text-anchor="middle" font-size="42" font-weight="800" fill="'+(d[4]===T?'#ffd98a':'#fff')+'">'+d[1]+'</text>'+o+'</g>'}
  function wrap(h,bands,body,label,live){return '<svg class="hole" viewBox="0 0 600 '+h+'" role="'+(live?'group':'img')+'" aria-label="'+label+'"><rect width="600" height="'+h+'" fill="#fff8e6"/>'+bands+'<rect x="195" y="0" width="210" height="'+h+'" fill="#4b6b1e"/><line x1="300" y1="0" x2="300" y2="'+h+'" stroke="#c98a3a" stroke-width="5" stroke-dasharray="10 6"/>'+body+'</svg>'}
  function band(y,h,c){return '<rect y="'+y+'" width="600" height="'+h+'" fill="'+c+'"/>'}
  window.MAP101={
    s2:function(opt){var b=function(y,n,on){return '<rect x="'+(on?238:246)+'" y="'+(y-28)+'" width="'+(on?124:108)+'" height="56" rx="8" fill="'+(on?'#1d9bc9':'#6f8f98')+'" stroke="'+(on?'#ffd98a':'#fff8e6')+'" stroke-width="'+(on?7:3)+'"/><text x="300" y="'+(y+11)+'" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">'+(n<4?'箱 '+n:'…')+'</text>'};
      return wrap(330,band(94,112,'#e9ddf5'),b(48,1)+b(150,2,1)+b(238,3)+b(304,4)+'<text x="97" y="42" text-anchor="middle" font-size="25" class="la">先不要打</text><text x="97" y="122" text-anchor="middle" font-size="25" class="la">先進門打這個</text><text x="503" y="122" text-anchor="middle" font-size="25" class="la">也可以 2 人</text>'+pill('21',true,136,opt,'第二關 隱藏地圖 第 1 人')+pill('22',false,136,opt,'第二關 隱藏地圖 第 2 人')+'<text x="97" y="262" text-anchor="middle" font-size="23" class="lb">其他人看到 1</text><text x="97" y="292" text-anchor="middle" font-size="23" class="lb">再進來打</text>','第二關誰先進隱藏地圖',true)},
    s4:function(opt){var L=!!(opt&&opt.slot);return wrap(L?776:750,band(194,302,'#e9ddf5')+band(512,264,'#f7dfd0'),plat(46,230,'#3aa6c4')+'<text x="300" y="34" text-anchor="middle" font-size="27" fill="#fff" font-weight="800">起點</text>'+plat(178,230,'#3aa6c4')+plat(496,230,'#3aa6c4')+S4.map(function(d){return door(d,opt,'第四關')}).join(''),'第四關的洞，由上往下：左邊空門、1 號右、2 號左、3 號右、平台、4 號左、5 號右',L)},
    s5:function(opt){var L=!!(opt&&opt.slot);return wrap(800,band(0,118,'#e9ddf5')+band(572,228,'#dfe3e6'),S5.map(function(d){return door(d,opt,'第五關')}).join('')+plat(486,260,'#3aa6c4')+'<text x="300" y="540" text-anchor="middle" font-size="27" fill="#fff" font-weight="800">起點（綠氣球）</text>'+plat(554,300,'#c9a227')+'<text x="450" y="626" font-size="27" class="la">積木巨人</text><text x="450" y="658" font-size="25" class="lb">碰到會死</text>','第五關的洞，由上往下：1 號左是法師洞、2 號右、3 號左、4 號右、5 號在起點上方平台、起點、6 號最下面是盜賊洞',L)}
  };
})();
