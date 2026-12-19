// '요즘 호스트는' 목록: data/news.json 한 곳만 고치면 홈과 /host가 같이 바뀜
(function(){
  var boxes=document.querySelectorAll('[data-news]');
  if(!boxes.length)return;
  fetch('/data/news.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(list){
    boxes.forEach(function(box){
      var n=parseInt(box.getAttribute('data-news'),10)||list.length;
      box.querySelectorAll('.news-item').forEach(function(el){el.remove()});
      list.slice(0,n).forEach(function(it){
        var row=document.createElement('div');row.className='news-item';
        var t=document.createElement('time');t.dateTime=it.ym;t.textContent=it.ym.replace('-','.');
        var s=document.createElement('span');
        if(it.href){var a=document.createElement('a');a.href=it.href;a.textContent=it.text;s.appendChild(a)}else{s.textContent=it.text}
        row.appendChild(t);row.appendChild(s);box.appendChild(row);
      });
    });
  }).catch(function(){});
})();
