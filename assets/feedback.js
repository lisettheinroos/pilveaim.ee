/* PilveAIm: kerge tagasiside vorm lehe lõpus.
   Ei küsi nime ega e-posti, ei kasuta küpsiseid ega salvesta midagi brauserisse.
   Saatmine: kui ENDPOINT on täidetud (nt Tally/Formspree aadress), saadetakse vastus sinna.
   Muidu avaneb inimese e-posti rakendus valmis kirjaga aadressile MAIL. */
(function(){
  var ENDPOINT='';                       // nt 'https://formspree.io/f/xxxx' või Tally webhook; tühi = e-kiri
  var MAIL='pilveaim@gmail.com';
  var s=document.currentScript;
  if(!s||document.getElementById('fb'))return;

  var css=document.createElement('link');css.rel='stylesheet';css.href=s.src.replace(/feedback\.js.*$/,'feedback.css?v=2');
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
        '<p class="fb-thanks" role="status" aria-live="polite" hidden>✓ Aitäh! Sinu vastus on kirjas.</p>'+
        '<button type="button" class="fb-add" aria-expanded="false" hidden>Tahan paar sõna lisada</button>'+
        '<div class="fb-more" hidden>'+
          '<label for="fb-good">Mis oli kasulik? <small>(valikuline)</small></label>'+
          '<textarea id="fb-good" rows="3" maxlength="800"></textarea>'+
          '<label for="fb-miss">Mis jäi puudu? <small>(valikuline)</small></label>'+
          '<textarea id="fb-miss" rows="3" maxlength="800"></textarea>'+
          '<p class="fb-priv">'+(ENDPOINT?'Ma ei küsi sinu nime ega e-posti.':'Tagasiside andmisel näen sinu e-posti aadressi.')+'</p>'+
          '<button type="submit" class="fb-send">Saada tagasiside</button>'+
        '</div>'+
        '<p class="fb-status" role="status" aria-live="polite"></p>'+
      '</form>'+
    '</div>';

  var foot=document.querySelector('.site-foot');
  if(foot&&foot.parentNode)foot.parentNode.insertBefore(sec,foot);else document.body.appendChild(sec);

  var form=sec.querySelector('form'),more=sec.querySelector('.fb-more'),st=sec.querySelector('.fb-status');
  var thanks=sec.querySelector('.fb-thanks'),add=sec.querySelector('.fb-add');
  add.addEventListener('click',function(){more.hidden=false;add.hidden=true;add.setAttribute('aria-expanded','true');document.getElementById('fb-good').focus();});
  var radios=[].slice.call(form.querySelectorAll('input[name=fb-v]'));
  /* anonüümne loendus: esimene valik (jah/osaliselt/ei) lehe kohta läheb GoatCounterisse, ilma küpsiste ja tekstita */
  var gcSent=false;
  function gcCount(v){
    if(gcSent)return;gcSent=true;
    try{
      var slug=location.pathname.replace(/^\/+|\/+$/g,'').replace(/\.html$/,'').replace(/(^|\/)index$/,'').replace(/\//g,'-')||'esileht';
      var a={'Jah':'jah','Osaliselt':'osaliselt','Ei':'ei'}[v]||'muu';
      new Image().src='https://pilveaim.goatcounter.com/count?p='+encodeURIComponent('kasulik-'+slug+'-'+a)+'&t='+encodeURIComponent('Kasulik: '+a+' ('+slug+')')+'&e=true&rnd='+Math.random();
    }catch(e){}
  }
  radios.forEach(function(r){r.addEventListener('change',function(){
    gcCount(r.value);
    thanks.hidden=false;if(more.hidden)add.hidden=false;st.textContent='';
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

/* Kasutusstatistika: Google Tag Manager (konteiner GTM-NSRPCNJS, sees Google Analytics).
   Kuni külastaja pole nõustunud, on analüütika küpsised keelatud (Google Consent Mode).
   Valik jääb külastaja brauserisse (localStorage: pilveaim-kupsised = jah / ei). */
(function(){
  if (window.__pilveaimGtm) return; window.__pilveaimGtm = true;
  var KEY = 'pilveaim-kupsised', v = null;
  try { v = localStorage.getItem(KEY); } catch (e) {}
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: v === 'jah' ? 'granted' : 'denied'
  });
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NSRPCNJS';
  document.head.appendChild(s);
  if (v) return;
  function banner(){
    var b = document.createElement('div');
    b.className = 'kupsiseriba';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Küpsiste nõusolek');
    b.style.cssText = 'position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:560px;margin:0 auto;background:#fff;color:#2a2440;border:1px solid var(--line,#eadfe6);border-radius:16px;box-shadow:0 8px 28px rgba(55,39,112,.18);padding:14px 16px;font:15px/1.5 "DM Sans",system-ui,sans-serif;z-index:9999';
    var btn = 'border-radius:999px;padding:9px 16px;min-height:44px;font:inherit;font-weight:600;cursor:pointer;';
    b.innerHTML = '<p style="margin:0 0 10px">Kasutan Google Analyticsit, et näha, mitu inimest lehte loeb. Küpsised lähevad kasutusse ainult sinu nõusolekul.</p>' +
      '<button type="button" data-v="jah" style="' + btn + 'background:var(--violet,#3b2f6b);color:#fff;border:0">Nõustun</button> ' +
      '<button type="button" data-v="ei" style="' + btn + 'background:none;color:var(--violet,#3b2f6b);border:1px solid var(--line,#ddd);margin-left:6px">Ei, aitäh</button>';
    b.addEventListener('click', function(e){
      var t = e.target.closest && e.target.closest('button[data-v]');
      if (!t) return;
      var jah = t.getAttribute('data-v') === 'jah';
      try { localStorage.setItem(KEY, jah ? 'jah' : 'ei'); } catch (err) {}
      if (jah) gtag('consent', 'update', { analytics_storage: 'granted' });
      b.parentNode.removeChild(b);
    });
    document.body.appendChild(b);
  }
  if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
})();

/* Anonüümne statistika GoatCounterisse, ilma küpsisteta:
   lehe külastus, Instagrami lühiaadressid (?l=...), promptide kopeerimine ja kiirkontrolli alustamine.
   Numbrid: /kiirkontroll/statistika/ ja pilveaim.goatcounter.com */
(function(){
  if (window.__pilveaimGc) return; window.__pilveaimGc = true;
  var GC = 'https://pilveaim.goatcounter.com/count';
  function send(q){
    try{
      var u = GC + '?' + Object.keys(q).map(function(k){ return k + '=' + encodeURIComponent(q[k]); }).join('&') + '&rnd=' + Math.random();
      if (window.fetch) fetch(u, { mode: 'no-cors', keepalive: true, credentials: 'omit' }).catch(function(){});
      else new Image().src = u;
    }catch(e){}
  }
  function ev(name, title){ send({ p: name, t: title || name, e: 'true' }); }
  function slug(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48); }
  function page(){ return location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '').replace(/(^|\/)index$/, '').replace(/\//g, '-') || 'esileht'; }
  if (/bot|crawl|spider|headless/i.test(navigator.userAgent)) return;

  /* 1. lehe külastus */
  send({ p: location.pathname, t: document.title, r: document.referrer, s: [screen.width, screen.height, window.devicePixelRatio || 1].join(',') });

  /* 2. Instagrami lühiaadress, nt pilveaim.ee/promptid suunab siia kujul ?l=promptid; aadressiribalt võetakse see ära */
  try{
    var m = /[?&]l=([a-z0-9-]{1,30})/.exec(location.search);
    if (m){ ev('lyhiaadress-' + m[1], 'Lühiaadress: /' + m[1]); history.replaceState(null, '', location.pathname + location.hash); }
  }catch(e){}

  /* 3. prompti kopeerimine (nupp „Kopeeri“) */
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('button.copy');
    if (!b) return;
    var box = b.closest('li.hack, .card, li, section');
    var h = box && box.querySelector('h3, h4, h2');
    var name = box && box.id ? box.id : slug(h && h.textContent);
    ev('kopeeri-' + page() + '-' + (name || 'muu'), 'Kopeeris prompti: ' + ((h && h.textContent.replace(/\s+/g, ' ').trim().slice(0, 70)) || name || 'muu'));
  }, true);

  /* 4. kiirkontrolli alustamine (esimene vastus); lõpetamist loeb kiirkontrolli leht ise (tase-...) */
  var f = document.getElementById('bm-form');
  if (f){
    var started = false;
    f.addEventListener('change', function(){ if (started) return; started = true; ev('kiirkontroll-alustas', 'Kiirkontroll: alustas'); });
  }
})();
