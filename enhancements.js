/* UMBRELLA.CO enhancements: opening slide-up, collection order, gallery transition, front/back toggle. No 360 view. */
(function () {
  'use strict';
  if (window.__umbrellaEnhancements) return;
  window.__umbrellaEnhancements = true;
  var style = document.createElement('style');
  style.textContent = [
    '@keyframes umbrellaSlideUp{from{opacity:.25;transform:translateY(9%) scale(1.06)}to{opacity:1;transform:translateY(0) scale(1)}}',
    '.umbrella-hero-slide-up{animation:umbrellaSlideUp 1.15s cubic-bezier(.22,1,.36,1) both;will-change:transform,opacity}',
    '.umbrella-front-back{position:absolute;top:14px;right:14px;z-index:30;display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(250,249,246,.92);box-shadow:0 4px 18px rgba(0,0,0,.14);backdrop-filter:blur(8px)}',
    '.umbrella-front-back button{border:0;border-radius:999px;padding:7px 14px;background:transparent;color:#55534c;font:600 11px/1 Inter,system-ui,sans-serif;letter-spacing:.12em;cursor:pointer;transition:background .3s,color .3s}',
    '.umbrella-front-back button[aria-pressed="true"]{background:#1c1b18;color:#faf9f6}',
    '.umbrella-front-back button:disabled{opacity:.35;cursor:not-allowed}',
    '@media (prefers-reduced-motion:reduce){.umbrella-hero-slide-up{animation:none}}'
  ].join('\n');
  document.head.appendChild(style);
  var renames = {'NEW ARRIVALS':'NEW COLLECTION','New Arrivals':'New Collection','CORE COLLECTION':'PLAIN','THE CORE COLLECTION':'PLAIN','UNWEARABLE SERIES':'UNWEARABLE','VIEW ALL CORE PIECES':'VIEW ALL PLAIN PIECES'};
  function renameLabels() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var text = node.nodeValue.trim();
      if (renames[text]) node.nodeValue = node.nodeValue.replace(text, renames[text]);
      else if (text.indexOf('THE CORE COLLECTION') === 0) node.nodeValue = node.nodeValue.replace('THE CORE COLLECTION', 'PLAIN');
    });
  }
  function remove360() {
    document.querySelectorAll('button,a,span,div').forEach(function (el) {
      var text = (el.textContent || '').trim();
      if (text.length <= 24 && /\b360\s*°?\b/.test(text) && el.children.length === 0) el.remove();
    });
  }
  function heroSlideUp() {
    if (location.pathname !== '/') return;
    var video = document.querySelector('main video');
    if (!video || video.dataset.umbrellaSlideUp) return;
    video.dataset.umbrellaSlideUp = '1';
    video.muted = true; video.loop = true; video.playsInline = true;
    video.setAttribute('autoplay', ''); video.setAttribute('playsinline', '');
    video.classList.add('umbrella-hero-slide-up');
    var play = video.play(); if (play && play.catch) play.catch(function () {});
  }
  function sectionByHeading(text) {
    var headings = document.querySelectorAll('main h2');
    for (var i = 0; i < headings.length; i++) if (headings[i].textContent.trim() === text) return headings[i].closest('section');
    return null;
  }
  function homeOrder() {
    if (location.pathname !== '/') return;
    var plain = sectionByHeading('Everyday essentials, elevated.');
    var unwearable = sectionByHeading('Art you can wear.');
    if (!plain || !unwearable) return;
    if (!document.getElementById('new-collection')) {
      var cards = Array.prototype.slice.call(unwearable.querySelectorAll('a[href^="/product/"]')).slice(0, 3);
      if (!cards.length) return;
      var section = document.createElement('section');
      section.id = 'new-collection'; section.setAttribute('aria-label', 'New Collection');
      section.style.cssText = 'padding:72px 24px 24px;max-width:1280px;margin:0 auto';
      section.innerHTML = '<p style="font:600 11px Inter,system-ui,sans-serif;letter-spacing:.28em;color:#8a877d;margin:0 0 12px">NEW COLLECTION</p><h2 style="font:400 clamp(34px,5vw,56px)/1.05 Georgia,serif;margin:0 0 36px;color:#1c1b18">Just landed.</h2>';
      var grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px';
      cards.forEach(function (card) { grid.appendChild(card.cloneNode(true)); });
      section.appendChild(grid);
      plain.parentNode.insertBefore(section, plain);
    }
    if (plain.nextElementSibling !== unwearable) plain.parentNode.insertBefore(unwearable, plain.nextSibling);
  }
  function gallery() {
    if (location.pathname.indexOf('/product/') !== 0) return;
    var label = Array.prototype.slice.call(document.querySelectorAll('main *')).filter(function (el) {
      return el.children.length === 0 && /^(FRONT|BACK) VIEW$/.test(el.textContent.trim());
    })[0];
    if (!label) return;
    var frame = label.parentElement;
    var img = frame && frame.querySelector('img');
    if (!frame || !img) return;
    function thumbs() {
      return Array.prototype.slice.call(document.querySelectorAll('main button')).filter(function (b) { return b.querySelector('img') && !frame.contains(b); });
    }
    function syncToggle() {
      var toggle = frame.querySelector('.umbrella-front-back'); if (!toggle) return;
      var isBack = label.textContent.trim() === 'BACK VIEW';
      toggle.children[0].setAttribute('aria-pressed', String(!isBack));
      toggle.children[1].setAttribute('aria-pressed', String(isBack));
      toggle.children[1].disabled = thumbs().length < 2;
    }
    if (!img.dataset.umbrellaTransition) {
      img.dataset.umbrellaTransition = '1';
      new MutationObserver(function () {
        if (img.animate) img.animate([{opacity:.2,transform:'translateX(26px) scale(1.015)'},{opacity:1,transform:'translateX(0) scale(1)'}], {duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
        syncToggle();
      }).observe(img, {attributes:true,attributeFilter:['src']});
    }
    if (!frame.querySelector('.umbrella-front-back')) {
      var toggle = document.createElement('div');
      toggle.className = 'umbrella-front-back'; toggle.setAttribute('role','group'); toggle.setAttribute('aria-label','Front or back view');
      ['FRONT','BACK'].forEach(function (name, index) {
        var button = document.createElement('button');
        button.type = 'button'; button.textContent = name; button.setAttribute('aria-pressed', String(index === 0));
        button.addEventListener('click', function () { var list = thumbs(); if (list[index]) list[index].click(); });
        toggle.appendChild(button);
      });
      frame.appendChild(toggle);
    }
    syncToggle();
  }
  var scheduled = false;
  function apply() { if (location.pathname.indexOf('/admin') === 0) return; renameLabels(); remove360(); heroSlideUp(); homeOrder(); gallery(); }
  function schedule() { if (scheduled) return; scheduled = true; requestAnimationFrame(function () { scheduled = false; apply(); }); }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true});
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();

(function () {
  'use strict';
  var pairs = [['New Arrivals','New Collection'],['Core Collection','Plain'],['The Core Collection','Plain'],['Unwearable Series','Unwearable'],['View All Core Pieces','View All Plain Pieces'],['Enter Unwearable Series','Enter Unwearable']];
  function sectionByHeading(text) { var h = document.querySelectorAll('main h2'); for (var i = 0; i < h.length; i++) if (h[i].textContent.trim() === text) return h[i].closest('section'); return null; }
  function apply() {
    if (location.pathname.indexOf('/admin') === 0) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) { pairs.forEach(function (pair) { if (node.nodeValue.indexOf(pair[0]) !== -1) node.nodeValue = node.nodeValue.split(pair[0]).join(pair[1]); }); });
    if (location.pathname !== '/') return;
    var hero = document.querySelector('main video') || document.querySelector('main img');
    if (hero && !hero.dataset.umbrellaSlideUp) { hero.dataset.umbrellaSlideUp = '1'; hero.classList.add('umbrella-hero-slide-up'); }
    var plain = sectionByHeading('The pieces you come back to.');
    var unwearable = sectionByHeading('For the ones who see it differently.');
    if (!plain || !unwearable) return;
    if (!document.getElementById('new-collection')) {
      var cards = Array.prototype.slice.call(unwearable.querySelectorAll('a[href^="/product/"]')).slice(0, 3);
      if (!cards.length) return;
      var section = document.createElement('section');
      section.id = 'new-collection'; section.setAttribute('aria-label', 'New Collection');
      section.style.cssText = 'padding:72px 24px 24px;max-width:1280px;margin:0 auto';
      section.innerHTML = '<p style="font:600 11px Inter,system-ui,sans-serif;letter-spacing:.28em;color:#8a877d;margin:0 0 12px">NEW COLLECTION</p><h2 style="font:400 clamp(34px,5vw,56px)/1.05 Georgia,serif;margin:0 0 36px;color:#1c1b18">Just landed.</h2>';
      var grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px';
      cards.forEach(function (card) { grid.appendChild(card.cloneNode(true)); });
      section.appendChild(grid); plain.parentNode.insertBefore(section, plain);
    }
    if (plain.nextElementSibling !== unwearable) plain.parentNode.insertBefore(unwearable, plain.nextSibling);
  }
  var scheduled = false;
  function schedule() { if (scheduled) return; scheduled = true; requestAnimationFrame(function () { scheduled = false; apply(); }); }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true});
  apply();
})();

(function () {
  'use strict';
  function sectionByHeading(text) { var h = document.querySelectorAll('main h2'); for (var i = 0; i < h.length; i++) if (h[i].textContent.trim() === text) return h[i].closest('section'); return null; }
  function apply() {
    if (location.pathname !== '/') return;
    var plain = sectionByHeading('The pieces you come back to.');
    var unwearable = sectionByHeading('For the ones who see it differently.');
    if (!plain || !unwearable) return;
    if (!document.getElementById('new-collection')) {
      var section = document.createElement('section');
      section.id = 'new-collection'; section.setAttribute('aria-label', 'New Collection');
      section.style.cssText = 'padding:72px 24px 8px;max-width:1280px;margin:0 auto';
      section.innerHTML = '<p style="font:600 11px Inter,system-ui,sans-serif;letter-spacing:.28em;color:#8a877d;margin:0 0 12px">NEW COLLECTION</p>' +
        '<h2 style="font:400 clamp(34px,5vw,56px)/1.05 Georgia,serif;margin:0 0 28px;color:#1c1b18">Just landed.</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">' +
        '<a href="/product/jatayu-tee" style="display:block;padding:28px;border:1px solid #e5e1d8;border-radius:18px;color:#1c1b18;text-decoration:none;font:500 18px Inter,system-ui,sans-serif">Jatayu Tee<br><span style="color:#8a877d;font-size:14px">₹1,399 · Shop now →</span></a>' +
        '<a href="/product/sneakerhead" style="display:block;padding:28px;border:1px solid #e5e1d8;border-radius:18px;color:#1c1b18;text-decoration:none;font:500 18px Inter,system-ui,sans-serif">Sneakerhead<br><span style="color:#8a877d;font-size:14px">₹1,699 · Shop now →</span></a>' +
        '<a href="/product/winning-is-my-protocol-unisex-graphic-tee" style="display:block;padding:28px;border:1px solid #e5e1d8;border-radius:18px;color:#1c1b18;text-decoration:none;font:500 18px Inter,system-ui,sans-serif">Winning Is My Protocol<br><span style="color:#8a877d;font-size:14px">₹1,399 · Shop now →</span></a></div>';
      plain.parentNode.insertBefore(section, plain);
    }
    if (plain.nextElementSibling !== unwearable) plain.parentNode.insertBefore(unwearable, plain.nextSibling);
  }
  var scheduled = false;
  function schedule() { if (scheduled) return; scheduled = true; requestAnimationFrame(function () { scheduled = false; apply(); }); }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true});
  apply();
})();

(function () {
  'use strict';
  function apply() {
    if (location.pathname.indexOf('/product/') !== 0) return;
    var label = Array.prototype.slice.call(document.querySelectorAll('main *')).filter(function (el) { return el.children.length === 0 && /^(front|back) view$/i.test(el.textContent.trim()); })[0];
    if (!label) return;
    var frame = label.parentElement; var img = frame && frame.querySelector('img');
    if (!frame || !img) return;
    function thumbs() { return Array.prototype.slice.call(document.querySelectorAll('main button')).filter(function (b) { return b.querySelector('img') && !frame.contains(b) && !b.closest('a'); }); }
    function sync() { var t = frame.querySelector('.umbrella-front-back'); if (!t) return; var back = /back/i.test(label.textContent); t.children[0].setAttribute('aria-pressed', String(!back)); t.children[1].setAttribute('aria-pressed', String(back)); t.children[1].disabled = thumbs().length < 2; }
    if (!img.dataset.umbrellaTransition2) { img.dataset.umbrellaTransition2 = '1'; new MutationObserver(function () { if (img.animate) img.animate([{opacity:.2,transform:'translateX(26px) scale(1.015)'},{opacity:1,transform:'translateX(0) scale(1)'}], {duration:480,easing:'cubic-bezier(.22,1,.36,1)'}); sync(); }).observe(img, {attributes:true,attributeFilter:['src']}); }
    if (!frame.querySelector('.umbrella-front-back')) {
      var toggle = document.createElement('div'); toggle.className = 'umbrella-front-back'; toggle.setAttribute('role','group'); toggle.setAttribute('aria-label','Front or back view');
      ['FRONT','BACK'].forEach(function (name, index) { var b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', String(index === 0)); b.addEventListener('click', function () { var list = thumbs(); if (list[index]) list[index].click(); }); toggle.appendChild(b); });
      frame.appendChild(toggle);
    }
    sync();
  }
  var scheduled = false;
  function schedule() { if (scheduled) return; scheduled = true; requestAnimationFrame(function () { scheduled = false; apply(); }); }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true});
  apply();
})();

/* Ginfluencer, Winning, Audaciously: back first, then front. */
(function () {
  'use strict';
  var slugs = ['im-a-ginfluencer-unisex-graphic-tee','winning-is-my-protocol-unisex-graphic-tee','audaciously-sophisticated-unisex-hoodie'];
  window.__umbrellaBackFirst = window.__umbrellaBackFirst || {};
  function apply() {
    var slug = location.pathname.replace('/product/','');
    if (slugs.indexOf(slug) === -1) return;
    var label = Array.prototype.slice.call(document.querySelectorAll('main *')).filter(function (el) { return el.children.length === 0 && /^(front|back) view$/i.test(el.textContent.trim()); })[0];
    if (!label) return;
    var frame = label.parentElement;
    var toggle = frame && frame.querySelector('.umbrella-front-back');
    if (!frame || !toggle) return;
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('main button')).filter(function (b) { return b.querySelector('img') && !frame.contains(b) && !b.closest('a'); });
    if (thumbs.length < 2) return;
    if (!toggle.dataset.backFirst) {
      toggle.dataset.backFirst = '1';
      var frontThumb = thumbs[0], backThumb = thumbs[1];
      if (frontThumb.parentElement === backThumb.parentElement) frontThumb.parentElement.insertBefore(backThumb, frontThumb);
      Array.prototype.slice.call(toggle.children).forEach(function (btn) {
        var clone = btn.cloneNode(true);
        clone.addEventListener('click', function () { (clone.textContent.trim() === 'BACK' ? backThumb : frontThumb).click(); });
        toggle.replaceChild(clone, btn);
      });
      var backBtn = Array.prototype.slice.call(toggle.children).filter(function (b) { return b.textContent.trim() === 'BACK'; })[0];
      if (backBtn) toggle.insertBefore(backBtn, toggle.firstChild);
      toggle.setAttribute('aria-label', 'Back or front view');
    }
    var isBack = /back/i.test(label.textContent);
    Array.prototype.slice.call(toggle.children).forEach(function (btn) {
      btn.setAttribute('aria-pressed', String((btn.textContent.trim() === 'BACK') === isBack));
    });
    if (!window.__umbrellaBackFirst[slug]) {
      window.__umbrellaBackFirst[slug] = true;
      if (!isBack) {
        var backButton = Array.prototype.slice.call(toggle.children).filter(function (b) { return b.textContent.trim() === 'BACK'; })[0];
        if (backButton) backButton.click();
      }
    }
  }
  var scheduled = false;
  function schedule() { if (scheduled) return; scheduled = true; requestAnimationFrame(function () { scheduled = false; apply(); }); }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true});
  apply();
})();

setInterval(function () {
  var slugs = ['im-a-ginfluencer-unisex-graphic-tee','winning-is-my-protocol-unisex-graphic-tee','audaciously-sophisticated-unisex-hoodie'];
  if (slugs.indexOf(location.pathname.replace('/product/','')) === -1) return;
  var label = Array.prototype.slice.call(document.querySelectorAll('main *')).filter(function (el) { return el.children.length === 0 && /^(front|back) view$/i.test(el.textContent.trim()); })[0];
  var toggle = document.querySelector('.umbrella-front-back');
  if (!label || !toggle) return;
  var isBack = /back/i.test(label.textContent);
  Array.prototype.slice.call(toggle.children).forEach(function (btn) {
    var want = String((btn.textContent.trim() === 'BACK') === isBack);
    if (btn.getAttribute('aria-pressed') !== want) btn.setAttribute('aria-pressed', want);
  });
}, 300);

/* Cards also back first for Ginfluencer, Winning, Audaciously (front on hover). */
(function () {
  'use strict';
  var base = 'https://dhqkizvffqbuatqkdoyt.supabase.co/storage/v1/object/public/product-images/';
  var backs = {
    'im-a-ginfluencer-unisex-graphic-tee': base + 'UMB-CORE-409/1797964525419-853C62FF-2580-4330-8DAB-037A010F0A5D-photo-AA6E9C10-27E7-49AA-BFD2-AD6859568E2F.jpg',
    'winning-is-my-protocol-unisex-graphic-tee': base + 'UMB-CORE-170/1797964795642-5C24AFC5-C90A-40AE-B390-B465C459DE82-photo-8EB80BBE-DD4F-4907-A1A2-F460648ECE50.jpg',
    'audaciously-sophisticated-unisex-hoodie': base + 'UMB-CORE-471/1797965018388-640130F8-3311-41C6-BF07-0381E965CBB5-photo-8C2F1C70-A753-413A-B376-E605539CEF54.jpg'    
  };
  var altToSlug = [[/GINFLUENCER/i,'im-a-ginfluencer-unisex-graphic-tee'],[/WINNING IS MY PROTOCOL/i,'winning-is-my-protocol-unisex-graphic-tee'],[/AUDACIOUSLY SOPHISTICATED/i,'audaciously-sophisticated-unisex-hoodie']];
  function slugFor(img) {
    var a = img.closest('a[href*="/product/"]');
    if (a) { var m = a.getAttribute('href').match(/\/product\/([^/?#]+)/); if (m && backs[m[1]]) return m[1]; }
    for (var i = 0; i < altToSlug.length; i++) if (altToSlug[i][0].test(img.alt || '')) return altToSlug[i][1];
    return null;
  }
  function apply() {
    document.querySelectorAll('main img').forEach(function (img) {
      var slug = slugFor(img);
      if (!slug) return;
      if (location.pathname === '/product/' + slug) return;
      var card = img.closest('a') || img.parentElement;
      if (!img.dataset.umbrellaFrontSrc && img.src && img.src !== backs[slug]) img.dataset.umbrellaFrontSrc = img.src;
      var hovered = card && card.matches && card.matches(':hover');
      var want = hovered && img.dataset.umbrellaFrontSrc ? img.dataset.umbrellaFrontSrc : backs[slug];
      if (img.src !== want) { img.removeAttribute('srcset'); img.src = want; }
      img.dataset.umbrellaBackFirstCard = slug;
    });
  }
  var scheduled = false;
  function schedule() { if (scheduled) return; scheduled = true; requestAnimationFrame(function () { scheduled = false; apply(); }); }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true,attributes:true,attributeFilter:['src']});
  document.addEventListener('mouseover', schedule, true);
  document.addEventListener('mouseout', schedule, true);
  setInterval(apply, 600);
  apply();
})();
