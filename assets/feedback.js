/* PilveAIm: kerge tagasiside vorm lehe lõpus.
   Ei küsi nime ega e-posti, ei kasuta küpsiseid ega salvesta midagi brauserisse.
   Saatmine: kui ENDPOINT on täidetud (nt Tally/Formspree aadress), saadetakse vastus sinna.
   Muidu avaneb inimese e-posti rakendus valmis kirjaga aadressile MAIL. */
(function(){
  var ENDPOINT='';                       // nt 'https://formspree.io/f/xxxx' või Tally webhook; tühi = e-kiri
  var MAIL='pilveaim@gmail.com';
  var s=document.currentScript;
  if(!s||document.getElementById('fb'))return;

  var css=document.createElement('link');css.rel='stylesheet';css.href=s.src.replace(/feedback\.js.*$/,'feedback.css?v=1');
  document.head.appendChild(css);

  var sec=document.createElement('section');sec.id='fb';sec.className='fb';sec.setAttribute('aria-labelledby','fb-h');
  sec.innerHTML=
    '<div class="fb-in">'+
      '<p class="fb-tag">kas oli abi?</p>'+
      '<h2 id="fb-h">Kas see leht oli sulle kasulik?</h2>'+
      '<form class="fb-form" novalidate>'+
        '<fieldset class="fb-opts"><legend class="fb-sr">Kas leht oli kasulik?</legend>'+
          '<label><input type="radio" name="fb-v" value="Jah"><span>Jah</span></label>'+
          '<label><input type="radio" name="fb-v" value="Osaliselt"><span>Osaliselt</span></label>'+
          '<label><input type="radio" name="fb-v" value="Ei"><span>Ei</span></label>'+
        '</fieldset>'+
        '<div class="fb-more" hidden>'+
          '<label for="fb-good">Mis oli kasulik? <small>(valikuline)</small></label>'+
          '<textarea id="fb-good" rows="3" maxlength="800"></textarea>'+
          '<label for="fb-miss">Mis jäi puudu? <small>(valikuline)</small></label>'+
          '<textarea id="fb-miss" rows="3" maxlength="800"></textarea>'+
          '<p class="fb-priv">Ma ei küsi sinu nime ega e-posti.'+(ENDPOINT?'':' Kiri saadetakse sinu e-posti rakendusest, seega näen ka sinu aadressi.')+'</p>'+
          '<button type="submit" class="fb-send">Saada tagasiside</button>'+
        '</div>'+
        '<p class="fb-status" role="status" aria-live="polite"></p>'+
      '</form>'+
    '</div>';

  var foot=document.querySelector('.site-foot');
  if(foot&&foot.parentNode)foot.parentNode.insertBefore(sec,foot);else document.body.appendChild(sec);

  var form=sec.querySelector('form'),more=sec.querySelector('.fb-more'),st=sec.querySelector('.fb-status');
  var radios=[].slice.call(form.querySelectorAll('input[name=fb-v]'));
  radios.forEach(function(r){r.addEventListener('change',function(){
    more.hidden=false;st.textContent='';
    var g=document.getElementById('fb-good'),m=document.getElementById('fb-miss');
    if(r.value==='Ei'&&!m.value)m.placeholder='Mida sa otsisid, aga ei leidnud?';
    if(r.value==='Jah'&&!g.value)g.placeholder='Mis aitas kõige rohkem?';
  });});

  form.addEventListener('submit',function(e){
    e.preventDefault();
    var v=(form.querySelector('input[name=fb-v]:checked')||{}).value;
    if(!v){st.textContent='Vali kõigepealt, kas leht oli kasulik.';return;}
    var good=document.getElementById('fb-good').value.trim(),miss=document.getElementById('fb-miss').value.trim();
    var page=document.title.replace(/\s*·\s*PilveAIm$/,'');
    var body='Leht: '+page+'\n'+location.href.split('#')[0]+'\n\nKas oli kasulik: '+v+
      '\n\nMis oli kasulik:\n'+(good||'-')+'\n\nMis jäi puudu:\n'+(miss||'-')+'\n';
    var btn=form.querySelector('.fb-send');
    if(ENDPOINT){
      btn.disabled=true;
      fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({leht:page,url:location.href.split('#')[0],kasulik:v,kasulik_tekst:good,puudu_tekst:miss})})
        .then(function(r){if(!r.ok)throw 0;more.hidden=true;form.querySelector('.fb-opts').hidden=true;st.textContent='Aitäh! Sain tagasiside kätte.';})
        .catch(function(){btn.disabled=false;st.textContent='Saatmine ei õnnestunud. Proovi hiljem uuesti või kirjuta aadressile '+MAIL+'.';});
      return;
    }
    var url='mailto:'+MAIL+'?subject='+encodeURIComponent('PilveAIm tagasiside: '+page)+'&body='+encodeURIComponent(body);
    st.innerHTML='Avasin sinu e-posti rakenduse. Vajuta seal „Saada“. Kui midagi ei avanenud, kirjuta aadressile <a href="mailto:'+MAIL+'">'+MAIL+'</a>. Aitäh!';
    location.href=url;
  });
})();
