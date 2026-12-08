/* PilveAIm esileht: näidisvestlus, sõnad kerimisel, loendi sissetulek */
(function(){
  var chat=document.querySelector('.hm-chat');if(!chat)return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D=[
    {q:'Tee viie õhtusöögi menüü neljaliikmelisele perele. Üks õhtu olgu alla 20 minuti. Lisa poenimekiri poe osakondade kaupa.',
     a:'Siin on viie õhtu menüü. Kolmapäev on kiire õhtu: köögiviljapasta 20 minutiga. Poenimekirja panin osakondade kaupa, et saaksid poes järjest liikuda.'},
    {q:'Kirjuta sellest rahulik ja konkreetne kiri [kellele]. Probleem on [kirjelda]. Soovin, et [mida soovid]. Pikkus kuni 120 sõna.',
     a:'Siin on rahulik mustand. Alguses ütlen, mis juhtus. Siis tuleb sinu soov ja lõpus selge küsimus järgmise sammu kohta. Kas teen ka lühema variandi?'},
    {q:'Seleta mulle see ülesanne nii, et saaksin seda 10-aastasele selgitada. Ära ütle vastust ette, anna suunavad küsimused.',
     a:'Alustame küsimusega: mida ülesanne sinu sõnul küsib? Siis vaatame, mis on juba teada. Vastust ma ette ei ütle, aga annan igal sammul vihje.'},
    {q:'Tee sellest koosoleku märkmest kokkuvõte: otsused, kes mida teeb ja tähtajad. Kuni 120 sõna. Kui tähtaeg puudub, märgi see küsimärgiga.',
     a:'Siin on kokkuvõte kolme osana: otsused, tegijad ja tähtajad. Kaks tähtaega märkmetes puudusid, märkisin need küsimärgiga, et saaksid osalejatelt üle küsida.'}
  ];
  var tabs=[].slice.call(chat.querySelectorAll('[role=tab]'));
  var q=chat.querySelector('[data-k=q]'),a=chat.querySelector('[data-k=a]'),ai=a.parentNode;
  var cur=0,timer=null,typeT=null,auto=!reduce,seen=false;
  function type(el,txt,done){
    clearTimeout(typeT);
    if(reduce){el.textContent=txt;done&&done();return;}
    var i=0;el.textContent='';el.classList.add('typing');
    (function step(){i+=2;el.textContent=txt.slice(0,i);if(i<txt.length)typeT=setTimeout(step,22);else{el.classList.remove('typing');done&&done();}})();
  }
  function show(n,user){
    cur=n;tabs.forEach(function(t,i){t.setAttribute('aria-selected',i===n?'true':'false');t.tabIndex=i===n?0:-1;});
    q.textContent=D[n].q;ai.style.visibility='hidden';
    setTimeout(function(){ai.style.visibility='';type(a,D[n].a,function(){if(auto)timer=setTimeout(function(){show((cur+1)%D.length);},5200);});},reduce?0:450);
    if(user){auto=false;clearTimeout(timer);}
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){show(i,true);});
    t.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!k)return;e.preventDefault();var n=(cur+k+D.length)%D.length;tabs[n].focus();show(n,true);});
  });
  chat.addEventListener('mouseenter',function(){auto=false;clearTimeout(timer);});
  var btn=chat.querySelector('.hm-copy');
  btn.addEventListener('click',function(){
    var t=D[cur].q,ok=function(){btn.textContent='Kopeeritud';btn.classList.add('done');setTimeout(function(){btn.textContent='Kopeeri prompt';btn.classList.remove('done');},1600);};
    try{navigator.clipboard.writeText(t).then(ok,function(){btn.textContent='Vali tekst ja kopeeri';});}catch(e){btn.textContent='Vali tekst ja kopeeri';}
  });
  tabs.forEach(function(t,i){t.tabIndex=i===0?0:-1;});
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){if(es[0].isIntersecting&&!seen){seen=true;show(0);io.disconnect();}},{threshold:.4});io.observe(chat);
  }
})();
(function(){
  var el=document.querySelector('.hm-words');if(!el)return;
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var txt=el.textContent.trim().split(/\s+/);el.setAttribute('aria-label',el.textContent.trim());
  el.innerHTML=txt.map(function(w){return '<span class="w" aria-hidden="true">'+w+'</span>';}).join(' ');
  var ws=[].slice.call(el.querySelectorAll('.w'));
  function upd(){
    var r=el.getBoundingClientRect(),vh=window.innerHeight;
    var p=(vh*0.85-r.top)/(vh*0.45);p=Math.max(0,Math.min(1,p));
    var n=Math.round(p*ws.length);ws.forEach(function(w,i){w.classList.toggle('on',i<n);});
  }
  window.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();
})();
(function(){
  if(!('IntersectionObserver' in window))return;
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var vh=window.innerHeight||800;
  var els=[].slice.call(document.querySelectorAll('.hm-rows li,.pg-rows li')).filter(function(e){return e.getBoundingClientRect().top>vh*0.92;});
  els.forEach(function(e,i){e.classList.add('rv');e.style.transitionDelay=(i*0.08)+'s';});
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{threshold:.1});
  els.forEach(function(e){io.observe(e);});
})();
