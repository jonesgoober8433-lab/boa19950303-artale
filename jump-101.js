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
    how:{v:'<p><strong>開始站 1、3、6、2。</strong>順序是由上往下、由左往右：<strong class="num">1 → 3 → 6 → 2 → 4 → 7 → 5 → 8 → 9</strong></p><p>第四人先跳到 9，換第三人往後一格，第四人接到他的下一格。後面的人都到底，就換前一個人往後一格。</p>',
      h:'<p><strong>開始站 1、2、3、4。</strong>照數字大小跳：1234 → 1235 → 1236，一直到 6789。</p><p>最好記，但是要左右跳比較多次，會比較慢。</p>',
      d:'<p><strong>開始站 1、3、6、2。</strong>前三人和下跳一樣，只有第四人走斜線。<strong>第四人看第三人站哪裡，照表走：</strong></p><table class="ov rt num"><thead><tr><th>第三人站</th><th>第四人照順序走</th></tr></thead><tbody><tr><td>6</td><td>2→5→7→4→8→9</td></tr><tr><td>2</td><td>9→5→7→4→8</td></tr><tr><td>4</td><td>8→5→7→9</td></tr><tr><td>7</td><td>9→5→8</td></tr><tr><td>5</td><td>8→9</td></tr><tr><td>8</td><td>9</td></tr></tbody></table><p><strong>前面的人移動時，第四人先不要動，</strong>原地就能多測一組，所以每一行都從上一行的最後一格開始。</p><p>第一人或第二人移動後也一樣：先測原地，再照 5→7→4→8→9 往後走，有人站的跳過。</p><p>126 組全部跳完，第四人移動 78 次，下跳和初代跳法都要 104 次。</p>'}};
})();
