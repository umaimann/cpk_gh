(function () {
  'use strict';

  var ROOT = 'https://www.cho-kaguyahime.com/';
  var ID = 'cho-kaguyahime-gnav-ext';
  var MIRRORS = [
    'https://cdn.jsdelivr.net/gh/umaimann/cpk_gh@main/',
    'https://fastly.jsdelivr.net/gh/umaimann/cpk_gh@main/',
    'https://raw.githubusercontent.com/umaimann/cpk_gh/refs/heads/main/',
    'https://gcore.jsdelivr.net/gh/umaimann/cpk_gh@main/'
  ];
  var JSD = MIRRORS[0];

  if (document.getElementById(ID)) return;

  var OVERLAYS = {
    movie: { path: 'site/pages/movie-page.html', title: '映像' },
    introduction: { path: 'html/introduction.html', title: 'イントロダクション' },
    story: { path: 'html/story.html', title: 'あらすじ' },
    music: { path: 'html/music.html', title: '音楽' },
    character: { path: 'html/character.html', title: '登場人物' },
    staffcast: { path: 'html/staffcast.html', title: 'スタッフ・キャスト' },
    'blu-ray': { path: 'html/bluray.html', title: 'ブルーレイ' },
    special: { path: 'html/special-list.html', title: 'スペシャル' }
  };

  function frameHelper() {
    var MIRRORS = [
      'https://cdn.jsdelivr.net/gh/umaimann/cpk_gh@main/',
      'https://fastly.jsdelivr.net/gh/umaimann/cpk_gh@main/',
      'https://raw.githubusercontent.com/umaimann/cpk_gh/refs/heads/main/',
      'https://gcore.jsdelivr.net/gh/umaimann/cpk_gh@main/'
    ];

    function split(u) {
      for (var i = 0; i < MIRRORS.length; i++) {
        if (u.indexOf(MIRRORS[i]) === 0) return { i: i, path: u.slice(MIRRORS[i].length) };
      }
      return null;
    }

    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      var id = a.getAttribute('href').slice(1);
      var t = id && document.getElementById(id);
      if (t) t.scrollIntoView();
      else if (!id) window.scrollTo(0, 0);
    }, true);

    var origFetch = window.fetch;
    if (origFetch) {
      window.fetch = function (input, init) {
        var self = this;
        var args = arguments;
        var url = typeof input === 'string' ? input : (input && input.url);
        var abs;
        try { abs = new URL(url, document.baseURI).href; } catch (x) { return origFetch.apply(self, args); }
        var s = split(abs);
        var method = (init && init.method) || (typeof input !== 'string' && input && input.method) || 'GET';
        if (!s || String(method).toUpperCase() !== 'GET') return origFetch.apply(self, args);

        var order = [s.i];
        for (var k = 0; k < MIRRORS.length; k++) {
          if (k !== s.i) order.push(k);
        }
        var opts = init;
        if (!opts && typeof input !== 'string' && input) {
          opts = { credentials: input.credentials, mode: input.mode, cache: input.cache, headers: input.headers };
        }

        function attempt(j, first) {
          var u = MIRRORS[order[j]] + s.path;
          return origFetch.call(self, u, opts).then(function (r) {
            if (r.ok) return r;
            if (j === order.length - 1) return first || r;
            return attempt(j + 1, first || r);
          }, function (err) {
            if (j === order.length - 1) {
              if (first) return first;
              throw err;
            }
            return attempt(j + 1, first);
          });
        }
        return attempt(0, null);
      };
    }

    document.addEventListener('error', function (e) {
      var t = e.target;
      if (!t || !t.tagName) return;
      var tag = t.tagName;
      if (tag !== 'LINK' && tag !== 'SCRIPT' && tag !== 'IMG') return;
      if (tag === 'LINK' && !/stylesheet/i.test(t.rel)) return;
      var attr = tag === 'LINK' ? 'href' : 'src';
      var n = +(t.getAttribute('data-cg-retry') || 0);
      if (n >= 4) return;
      var cur = t[attr];
      var next;
      var s = split(cur);
      if (s) {
        next = MIRRORS[(s.i + 1) % MIRRORS.length] + s.path;
      } else {
        var u;
        try { u = new URL(cur); } catch (x) { return; }
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
        u.searchParams.set('_r', Date.now());
        next = u.href;
      }
      setTimeout(function () {
        var parent = t.parentNode || document.head;
        if (tag === 'SCRIPT') {
          var sc = document.createElement('script');
          if (t.type) sc.type = t.type;
          sc.async = false;
          sc.setAttribute('data-cg-retry', n + 1);
          sc.src = next;
          parent.appendChild(sc);
        } else if (tag === 'LINK') {
          var l = document.createElement('link');
          l.rel = 'stylesheet';
          l.setAttribute('data-cg-retry', n + 1);
          l.href = next;
          parent.appendChild(l);
        } else {
          t.setAttribute('data-cg-retry', n + 1);
          t.src = next;
        }
      }, 400 * (n + 1));
    }, true);
  }

  var FRAME_SCRIPT = '<script>(' + frameHelper.toString() + ')();<\/script>';

  var GNAV_HTML = `
<div id="fullWrap">
  <div class="gnav">
    <div class="gnav__inner">
      <p class="gnav__logo"><a href="#top" class="gnav__logoLink js-anchor"><span class="hd">超かぐや姫！</span></a></p>
      <div class="gnav__menuBtn"><a href="javascript:;" class="gnav__menuBtnLink js-menu"><span class="gnav__menuBtnBox"><span class="gnav__menuLine gnav__menuLine--top"></span><span class="gnav__menuLine gnav__menuLine--bottom"></span><span class="gnav__menuLabel" id="js-gnavMenuLabel">MENU</span></span></a></div>
      <div class="gnav__content">
        <div class="gnav__contentInner">
          <nav class="gnav__nav">
            <ul class="gnav__lists" id="js-gnav">
              <li class="gnav__item"><a href="#news" class="gnav__itemLink gnav__itemLink--news js-anchor"><span class="gnav__itemLink--text">最新情報</span></a></li>
              <li class="gnav__item"><a href="#movie" class="gnav__itemLink gnav__itemLink--movie js-anchor"><span class="gnav__itemLink--text">映像</span></a></li>
              <li class="gnav__item"><a href="#introduction" class="gnav__itemLink gnav__itemLink--introduction js-anchor"><span class="gnav__itemLink--text">イントロダクション</span></a></li>
              <li class="gnav__item"><a href="#story" class="gnav__itemLink gnav__itemLink--story js-anchor"><span class="gnav__itemLink--text">あらすじ</span></a></li>
              <li class="gnav__item"><a href="#music" class="gnav__itemLink gnav__itemLink--music js-anchor"><span class="gnav__itemLink--text">音楽</span></a></li>
              <li class="gnav__item"><a href="#character" class="gnav__itemLink gnav__itemLink--character js-anchor"><span class="gnav__itemLink--text">登場人物</span></a></li>
              <li class="gnav__item"><a href="#staffcast" class="gnav__itemLink gnav__itemLink--staffcast js-anchor"><span class="gnav__itemLink--text">スタッフ・キャスト</span></a></li>
              <li class="gnav__item"><a href="https://www.cho-kaguyahime.com/blu-ray" class="gnav__itemLink gnav__itemLink--blu-ray"><span class="gnav__itemLink--text">ブルーレイ</span></a></li>
              <li class="gnav__item"><a href="https://www.cho-kaguyahime.com/theater" class="gnav__itemLink gnav__itemLink--theater"><span class="gnav__itemLink--text">劇場情報</span></a></li>
              <li class="gnav__item"><a href="https://www.cho-kaguyahime.com/goods" class="gnav__itemLink gnav__itemLink--goods"><span class="gnav__itemLink--text">関連商品</span></a></li>
              <li class="gnav__item"><a href="https://www.cho-kaguyahime.com/special" class="gnav__itemLink gnav__itemLink--special"><span class="gnav__itemLink--text">スペシャル</span></a></li>
            </ul>
          </nav>
          <div class="gnav__official">
            <dl class="gnav__officialLists" id="js-gsns">
              <dt class="gnav__officialTitle">OFFICIAL</dt>
              <dd class="gnav__officialItem"><a href="https://x.com/Cho_KaguyaHime" target="_blank" class="gnav__officialLink gnav__officialLink--x" rel="noopener noreferrer"><span class="hd">X</span></a></dd>
              <dd class="gnav__officialItem"><a href="https://www.tiktok.com/@cho_kaguyahime_pr" target="_blank" class="gnav__officialLink gnav__officialLink--tiktok" rel="noopener noreferrer"><span class="hd">TikTok</span></a></dd>
              <dd class="gnav__officialItem"><a href="https://www.youtube.com/@Cho-KaguyaHime-PR" target="_blank" class="gnav__officialLink gnav__officialLink--youtube" rel="noopener noreferrer"><span class="hd">YouTube</span></a></dd>
              <dd class="gnav__officialItem"><a href="https://www.instagram.com/cho_kaguyahime_pr/" target="_blank" class="gnav__officialLink gnav__officialLink--instagram" rel="noopener noreferrer"><span class="hd">Instagram</span></a></dd>
              <dd class="gnav__officialItem"><a href="https://www.nicovideo.jp/user/141907929" target="_blank" class="gnav__officialLink gnav__officialLink--niconico" rel="noopener noreferrer"><span class="hd">Niconico</span></a></dd>
              <dd class="gnav__officialItem"><a href="https://line.me/R/ti/p/@468weicp" target="_blank" class="gnav__officialLink gnav__officialLink--line" rel="noopener noreferrer"><span class="hd">Line</span></a></dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`;

  var htmlCache = {};
  var overlay = null;
  var currentKey = null;
  var reqId = 0;

  function bust(u) {
    return u + (u.indexOf('?') > -1 ? '&' : '?') + '_r=' + Date.now();
  }

  function addCSS(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var n = 0;
    (function add() {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = n ? bust(href) : href;
      l.onerror = function () {
        l.remove();
        n++;
        if (n < 3) setTimeout(add, 500 * n);
      };
      document.head.appendChild(l);
    })();
  }

  function addJS(urls) {
    var list = typeof urls === 'string' ? [urls] : urls;
    var per = list.length === 1 ? 3 : 2;
    return new Promise(function (resolve) {
      var i = 0;
      var n = 0;
      (function next() {
        if (i >= list.length) return resolve(false);
        var s = document.createElement('script');
        s.src = n ? bust(list[i]) : list[i];
        s.onload = function () { resolve(true); };
        s.onerror = function () {
          s.remove();
          n++;
          if (n >= per) { i++; n = 0; }
          setTimeout(next, 400);
        };
        document.head.appendChild(s);
      })();
    });
  }

  function addExtCSS() {
    var st = document.createElement('style');
    st.textContent =
      '#' + ID + ' .gnav__logoLink{transition:opacity .2s;}' +
      '#' + ID + ' .gnav__logoLink.is-hidden{opacity:0;}' +
      '#' + ID + '-ov{position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.75);display:none;align-items:center;justify-content:center;}' +
      '#' + ID + '-ov.is-open{display:flex;}' +
      '#' + ID + '-ov .cg-box{position:relative;width:min(1100px,94vw);height:90vh;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.5);}' +
      '#' + ID + '-ov iframe{width:100%;height:100%;border:0;display:block;background:#fff;}' +
      '#' + ID + '-ov .cg-close{position:absolute;top:8px;right:8px;z-index:2;width:40px;height:40px;border:0;border-radius:50%;background:rgba(0,0,0,.7);color:#fff;font-size:26px;line-height:40px;text-align:center;cursor:pointer;padding:0;}' +
      '#' + ID + '-ov .cg-close:hover{background:#000;}' +
      '#' + ID + '-ov .cg-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;white-space:pre-wrap;color:#666;font-size:16px;line-height:1.7;}' +
      '#' + ID + '-ov .cg-msg small{display:block;margin-top:12px;font-size:12px;color:#999;word-break:break-all;}';
    document.head.appendChild(st);
  }

  function fetchText(path) {
    var list = MIRRORS.map(function (b) { return b + path; });
    var errs = [];
    return new Promise(function (resolve, reject) {
      var i = 0;
      (function next() {
        if (i >= list.length) return reject(errs);
        var url = list[i++];
        var host = url.split('/')[2];
        var ctrl = window.AbortController ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
        fetch(url, ctrl ? { signal: ctrl.signal } : {})
          .then(function (r) {
            if (timer) clearTimeout(timer);
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.text();
          })
          .then(resolve)
          .catch(function (err) {
            if (timer) clearTimeout(timer);
            var m = (err && err.name === 'AbortError') ? 'timeout' : ((err && err.message) || 'error');
            errs.push(host + ' ' + m);
            next();
          });
      })();
    });
  }

  function prepareHTML(html, base) {
    var inject = '<base href="' + base + '">' + FRAME_SCRIPT;
    if (/<head[^>]*>/i.test(html)) {
      return html.replace(/<head[^>]*>/i, function (m) { return m + inject; });
    }
    if (/<html[^>]*>/i.test(html)) {
      return html.replace(/<html[^>]*>/i, function (m) { return m + '<head>' + inject + '</head>'; });
    }
    return '<!doctype html><html><head><meta charset="utf-8">' + inject + '</head><body>' + html + '</body></html>';
  }

  function onKey(e) {
    if (e.key === 'Escape') closeOverlay();
  }

  function closeOverlay() {
    if (!overlay) return;
    reqId++;
    currentKey = null;
    overlay.classList.remove('is-open');
    var frame = overlay.querySelector('iframe');
    if (frame) {
      frame.srcdoc = '';
      frame.style.display = 'none';
    }
    document.removeEventListener('keydown', onKey, true);
  }

  function buildOverlay() {
    overlay = document.createElement('div');
    overlay.id = ID + '-ov';
    overlay.innerHTML =
      '<div class="cg-box">' +
        '<button type="button" class="cg-close" aria-label="閉じる">×</button>' +
        '<div class="cg-msg" data-retry="0">読み込み中...</div>' +
        '<iframe style="display:none"></iframe>' +
      '</div>';
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.classList.contains('cg-close')) closeOverlay();
    });
    overlay.querySelector('.cg-msg').addEventListener('click', function () {
      if (this.dataset.retry === '1' && currentKey) openOverlay(currentKey);
    });
    document.body.appendChild(overlay);
  }

  function openOverlay(key) {
    var cfg = OVERLAYS[key];
    if (!cfg) return;
    if (!overlay) buildOverlay();

    var my = ++reqId;
    currentKey = key;
    overlay.classList.add('is-open');
    document.addEventListener('keydown', onKey, true);

    var msg = overlay.querySelector('.cg-msg');
    var frame = overlay.querySelector('iframe');
    var base = JSD + cfg.path.replace(/[^\/]*$/, '');
    frame.title = cfg.title;

    function show(html) {
      frame.srcdoc = prepareHTML(html, base);
      frame.style.display = 'block';
      msg.style.display = 'none';
    }

    if (htmlCache[key]) {
      show(htmlCache[key]);
      return;
    }

    msg.textContent = '読み込み中...';
    msg.dataset.retry = '0';
    msg.style.display = 'flex';
    frame.style.display = 'none';

    fetchText(cfg.path)
      .then(function (t) {
        if (my !== reqId) return;
        htmlCache[key] = t;
        show(t);
      })
      .catch(function (errs) {
        if (my !== reqId) return;
        msg.textContent = '読み込みに失敗しました\nタップで再試行';
        var d = document.createElement('small');
        d.textContent = (errs || []).join(' / ');
        msg.appendChild(d);
        msg.dataset.retry = '1';
      });
  }

  function hookWrap(wrap) {
    var keys = Object.keys(OVERLAYS);

    keys.forEach(function (key) {
      var a = wrap.querySelector('.gnav__itemLink--' + key);
      if (!a) return;
      a.classList.remove('js-anchor');
      a.setAttribute('href', 'javascript:;');
    });

    var logo = wrap.querySelector('.gnav__logoLink');
    if (logo) {
      logo.classList.remove('js-anchor');
      logo.setAttribute('href', 'javascript:;');
    }

    wrap.addEventListener('click', function (e) {
      if (!e.target.closest) return;

      var l = e.target.closest('.gnav__logoLink');
      if (l) {
        e.preventDefault();
        e.stopPropagation();
        l.classList.toggle('is-hidden');
        return;
      }

      var t = e.target.closest('.gnav__itemLink');
      if (!t) return;
      for (var i = 0; i < keys.length; i++) {
        if (t.classList.contains('gnav__itemLink--' + keys[i])) {
          e.preventDefault();
          e.stopPropagation();
          openOverlay(keys[i]);
          return;
        }
      }
    }, true);
  }

  function inject() {
    addCSS(ROOT + 'assets/css/common.css');
    addCSS(ROOT + 'assets/css/top.css?1202');
    addExtCSS();

    var wrap = document.createElement('div');
    wrap.id = ID;
    wrap.innerHTML = GNAV_HTML;

    if (location.hostname.indexOf('cho-kaguyahime.com') === -1) {
      wrap.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.setAttribute('href', ROOT + a.getAttribute('href'));
        a.classList.remove('js-anchor');
      });
    }

    hookWrap(wrap);

    document.body.insertBefore(wrap, document.body.firstChild);
    if (!document.body.dataset.rt) document.body.dataset.rt = ROOT;

    var chain = Promise.resolve();
    if (!window.jQuery) {
      chain = chain.then(function () {
        return addJS([
          'https://ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js',
          'https://cdn.jsdelivr.net/npm/jquery@3.6.0/dist/jquery.min.js',
          'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js'
        ]);
      });
    }
    chain
      .then(function () {
        if (typeof window.cont === 'undefined') window.cont = 'top';
        return addJS(ROOT + 'assets/js/incparts.js');
      })
      .then(function () {
        return addJS(ROOT + 'assets/js/jquery.common.js?1105');
      });
  }

  if (document.body) inject();
  else document.addEventListener('DOMContentLoaded', inject);
})();
