/* 101 玩具城第八關跳箱：三種跳法共用的資料（party-101.html、plan-101.html 都會用） */
(function(){
  var V=[1,3,6,2,4,7,5,8,9],H=[1,2,3,4,5,6,7,8,9];
  // d 斜跳（Edward 指定的走法）：前三人和下跳一樣；第四人先留原地測，再照 2→5→7→4→8→9 往後走，
  // 有人站的和前面測過的跳過。第三人站 6、2、4、7、5 時，就是 257489、95748、8579、958、89。
  var Z=[2,5,7,4,8,9];
  function seq(m){var o=m==='h'?H:V,r=[],cur=0,i,j,k;
    for(i=0;i<9;i++)for(j=i+1;j<9;j++)for(k=j+1;k<9;k++){var rest=o.slice(k+1);
      if(m==='d'){rest=Z.filter(function(x){return rest.indexOf(x)>=0});var at=rest.indexOf(cur);if(at>0){rest.splice(at,1);rest.unshift(cur)}}
      rest.forEach(function(x){r.push([o[i],o[j],o[k],x]);cur=x})}
    return r}
  window.JUMP101={seq:seq,who:['第一人','第二人','第三人','第四人'],name:{d:'斜跳',v:'下跳',h:'初代跳法'},start:{v:[1,3,6,2],h:[1,2,3,4],d:[1,3,6,2]},
    pos:{1:[1,1],2:[2,1],3:[1,2],4:[2,2],5:[3,2],6:[1,3],7:[2,3],8:[3,3],9:[4,3]},
    how:{d:'<ul class="duty"><li><span class="p3">第四人<small>先站 2</small></span><div><strong>每錯一次就動。</strong>往右下斜著走，走完一條斜線再換下一條。</div></li><li><span class="p2">第三人<small>先站 6</small></span><div><strong>第四人繞完一輪才動。</strong>往下一格，到底就換右邊那排的最上面。</div></li><li><span class="p1">第二人<small>先站 3</small></span><div><strong>很少動。</strong>後面兩人站到 8、9 還是錯，才往下一格。</div></li><li><span class="p0">第一人<small>先站 1</small></span><div><strong>幾乎不用動。</strong>後面三人站到 5、8、9 還是錯，才往下一格。</div></li></ul><p><strong>前面有人動時，第四人先留在原地</strong>，隊長按過氣球再走。第二、第三人要接到前一個人的下一格。</p>',
      v:'<ul class="duty"><li><span class="p3">第四人<small>先站 2</small></span><div><strong>每錯一次就動。</strong>往下一格，到底就換右邊那排的最上面。</div></li><li><span class="p2">第三人<small>先站 6</small></span><div><strong>第四人到 9 還是錯，才動。</strong>往下一格，到底就換右邊那排的最上面。</div></li><li><span class="p1">第二人<small>先站 3</small></span><div><strong>很少動。</strong>後面兩人站到 8、9 還是錯，才往下一格。</div></li><li><span class="p0">第一人<small>先站 1</small></span><div><strong>幾乎不用動。</strong>後面三人站到 5、8、9 還是錯，才往下一格。</div></li></ul><p><strong>前面的人動了，後面的人馬上接到下一格。</strong></p>',
      h:'<ul class="duty"><li><span class="p3">第四人<small>先站 4</small></span><div><strong>每錯一次就動。</strong>照數字順序，一次加 1。</div></li><li><span class="p2">第三人<small>先站 3</small></span><div><strong>第四人到 9 還是錯，才動。</strong>往下一個數字。</div></li><li><span class="p1">第二人<small>先站 2</small></span><div><strong>很少動。</strong>後面兩人站到 8、9 還是錯，才加 1。</div></li><li><span class="p0">第一人<small>先站 1</small></span><div><strong>幾乎不用動。</strong>後面三人站到 7、8、9 還是錯，才加 1。</div></li></ul><p><strong>前面的人動了，後面的人馬上接到下一個數字。</strong></p>'}};
})();
