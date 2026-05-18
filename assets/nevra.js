/* Nevra theme — unified front-end JS
   Guarded so missing elements (e.g. PDP-only nodes on a home page) silently skip. */
(function(){
  'use strict';

  /* -------------------- Reveal on scroll -------------------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold:.12, rootMargin:'0px 0px -40px 0px' });
    document.querySelectorAll('.reveal-up').forEach(function(el){ io.observe(el); });
  }

  /* -------------------- Variant picker + sub toggle -------------------- */
  var picks   = document.querySelectorAll('.pick');
  var subBtns = document.querySelectorAll('.sub-btn');
  var mode = 'sub';
  var selectedQty = 3;

  function $(id){ return document.getElementById(id); }
  function selectedPick(){
    return Array.prototype.slice.call(picks).find(function(p){
      return parseInt(p.dataset.qty, 10) === selectedQty;
    }) || picks[0];
  }
  function fmt(n){ return '$' + (Math.round(n*100)/100).toFixed(2).replace(/\.00$/, ''); }
  function setText(id, t){ var n = $(id); if (n) n.textContent = t; }
  function setStyle(id, k, v){ var n = $(id); if (n) n.style[k] = v; }

  function updatePrices(){
    if (!picks.length) return;
    var perLabel = $('pricePrimary') ? ' / jar' : ' / tube';
    picks.forEach(function(p){
      var base  = parseInt(p.dataset.base, 10);
      var sub   = parseInt(p.dataset.sub,  10);
      var qty   = parseInt(p.dataset.qty,  10);
      var price = mode === 'sub' ? sub : base;
      var pn = p.querySelector('[data-price]'); if (pn) pn.textContent = '$' + price;
      var per = p.querySelector('[data-per]');
      if (per) per.textContent = fmt(price/qty) + perLabel;
    });
    var sp = selectedPick(); if (!sp) return;
    var base  = parseInt(sp.dataset.base, 10);
    var sub   = parseInt(sp.dataset.sub,  10);
    var qty   = parseInt(sp.dataset.qty,  10);
    var price = mode === 'sub' ? sub : base;
    var title = qty === 1 ? '1 Jar' : qty + ' Jars';

    // PDP-style price block
    setText('pricePrimary', '$' + price);
    setText('priceStrike',  '$' + base);
    setText('priceSave',    'SAVE $' + (base - price));
    setStyle('priceSave',   'display', mode === 'sub' ? 'inline-block' : 'none');
    setStyle('priceStrike', 'display', mode === 'sub' ? 'inline-block' : 'none');
    setText('priceMeta',    fmt(price/qty) + ' per jar · ' + title.toLowerCase() + ' ' + (mode === 'sub' ? 'subscription' : 'one-time'));

    // Generic CTAs (both pages)
    setText('ctaPrice',      '$' + price);
    setText('finalCtaPrice', '$' + price);

    // Sticky labels
    setText('stickyTitle', title + ' · ' + (mode === 'sub' ? 'Subscribe & Save' : 'One-Time'));
    setText('stickySub',   '$' + price + ' — 30-night guarantee');
  }

  picks.forEach(function(p){
    p.addEventListener('click', function(){
      picks.forEach(function(x){ x.classList.remove('active'); });
      p.classList.add('active');
      selectedQty = parseInt(p.dataset.qty, 10);
      updatePrices();
    });
  });
  subBtns.forEach(function(b){
    b.addEventListener('click', function(){
      subBtns.forEach(function(x){ x.classList.remove('active'); });
      b.classList.add('active');
      mode = b.dataset.mode;
      updatePrices();
    });
  });
  if (picks.length) updatePrices();

  /* -------------------- FAQ + PDP accordions -------------------- */
  document.querySelectorAll('.faq-q, .acc-q').forEach(function(q){
    q.addEventListener('click', function(){
      var item = q.parentElement;
      item.classList.toggle('open');
    });
  });

  /* -------------------- Sticky CTA -------------------- */
  var sticky = $('stickyCta');
  if (sticky) {
    var hero   = document.querySelector('.hero');
    var offer  = $('offer');
    var atc    = $('atcBtn');
    var footer = document.querySelector('footer');
    var lastY = 0, ticking = false;
    function onScroll(){
      var y = window.scrollY;
      var inFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 60 : false;
      var goingUp  = y < lastY - 4;
      var should   = false;
      if (atc) {
        // PDP behaviour
        var r = atc.getBoundingClientRect();
        var atcVisible = r.top < window.innerHeight && r.bottom > 0;
        should = !atcVisible && !inFooter && !goingUp && y > 320;
      } else {
        // Home behaviour
        var heroBottom = hero ? hero.getBoundingClientRect().bottom + window.scrollY : 600;
        var inOffer = false;
        if (offer) {
          var ro = offer.getBoundingClientRect();
          inOffer = ro.top < window.innerHeight && ro.bottom > 60;
        }
        should = y > heroBottom + 80 && !inOffer && !inFooter && !goingUp;
      }
      sticky.classList.toggle('show', should);
      lastY = y; ticking = false;
    }
    window.addEventListener('scroll', function(){
      if (!ticking){ requestAnimationFrame(onScroll); ticking = true; }
    }, { passive:true });
  }

  /* -------------------- PDP gallery -------------------- */
  var slides = document.querySelectorAll('.slide');
  var thumbs = document.querySelectorAll('.gthumb');
  var pagi   = document.querySelectorAll('#galleryPagi span');
  var galleryMain = $('galleryMain');
  if (slides.length && galleryMain) {
    var current = 0;
    function showSlide(i){
      current = (i + slides.length) % slides.length;
      slides.forEach(function(s, idx){ s.classList.toggle('active', idx === current); });
      thumbs.forEach(function(t, idx){ t.classList.toggle('active', idx === current); });
      pagi.forEach(function(p, idx){ p.classList.toggle('active', idx === current); });
    }
    thumbs.forEach(function(t, idx){ t.addEventListener('click', function(){ showSlide(idx); }); });
    var prev = $('prevSlide'), nxt = $('nextSlide');
    if (prev) prev.addEventListener('click', function(){ showSlide(current - 1); });
    if (nxt)  nxt.addEventListener('click',  function(){ showSlide(current + 1); });
    var touchX = 0;
    galleryMain.addEventListener('touchstart', function(e){ touchX = e.touches[0].clientX; }, { passive:true });
    galleryMain.addEventListener('touchend',   function(e){
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) showSlide(current + (dx < 0 ? 1 : -1));
    }, { passive:true });
  }

  /* -------------------- Review filter chips -------------------- */
  document.querySelectorAll('.chip').forEach(function(c){
    c.addEventListener('click', function(){
      document.querySelectorAll('.chip').forEach(function(x){ x.classList.remove('active'); });
      c.classList.add('active');
    });
  });

  /* -------------------- Smooth anchor offset -------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href');
      if (id.length > 1){
        var t = document.querySelector(id);
        if (t){
          e.preventDefault();
          var y = t.getBoundingClientRect().top + window.scrollY - 70;
          window.scrollTo({ top:y, behavior:'smooth' });
        }
      }
    });
  });
})();

/* === Nevra PDP variant pick handler (Dawn-compatible) === */
(function(){
  'use strict';
  var form = document.getElementById('product-form');
  if (!form) return;
  var idInput = form.querySelector('input[name="id"]');
  var picks   = form.querySelectorAll('.variant-pick');
  var sellSel = form.querySelector('#selling-plan-select');
  var subBtns = form.parentElement ? form.parentElement.querySelectorAll('.sub-toggle .sub-btn') : [];
  function setActive(btn){
    picks.forEach(function(p){ p.classList.remove('active'); p.setAttribute('aria-checked','false'); });
    btn.classList.add('active'); btn.setAttribute('aria-checked','true');
    var vid = btn.getAttribute('data-variant-id');
    var price = btn.getAttribute('data-variant-price');
    var compare = btn.getAttribute('data-variant-compare');
    var available = btn.getAttribute('data-variant-available') === 'true';
    if (idInput && vid) idInput.value = vid;
    var pp = document.getElementById('pricePrimary'); if (pp && price) pp.textContent = price;
    var ps = document.getElementById('priceStrike');  if (ps) ps.textContent = compare && compare !== '$0.00' ? compare : '';
    var atc = document.getElementById('atcBtn');
    if (atc) {
      atc.disabled = !available;
      atc.querySelector('.atc-default').textContent = available ? (atc.dataset.atcText || atc.querySelector('.atc-default').textContent) : 'Sold out';
    }
  }
  picks.forEach(function(b){ b.addEventListener('click', function(){ setActive(b); }); });

  // Subscription toggle (only when present)
  subBtns.forEach(function(b){
    b.addEventListener('click', function(){
      subBtns.forEach(function(x){ x.classList.remove('active'); x.setAttribute('aria-selected','false'); });
      b.classList.add('active'); b.setAttribute('aria-selected','true');
      if (!sellSel) return;
      if (b.dataset.mode === 'sub') {
        // Pick the first non-empty selling plan option
        var opt = Array.prototype.slice.call(sellSel.options).find(function(o){ return o.value !== ''; });
        sellSel.value = opt ? opt.value : '';
      } else {
        sellSel.value = '';
      }
    });
  });
})();
