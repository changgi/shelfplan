/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 서가": "01 — Stacks",
"02 — 판정": "02 — Verdict",
"03 — 단면도": "03 — Section",
"04 — 포화": "04 — Horizon",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"10년": "10 years",
"20서가 · 서고 3": "20 stacks · 3 rooms",
"3년": "3 years",
"5년": "5 years",
"80% 넘으면 빠듯": "Tight above 80%",
"85% 넘으면 빠듯": "Tight above 85%",
"8년": "8 years",
"90% 넘으면 빠듯": "Tight above 90%",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Shelfplan 홈": "Shelfplan home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"— 용량은 단수 × 선반길이입니다. 연간증가가 없으면 포화 시점을 계산하지 못하고, 그 사실과 함께 성장 근거 신호에서 감점합니다.": "— Capacity is levels times shelf length. Without annual growth the time to full cannot be counted, and the growth signal says so and loses points.",
"공간과 무게를 가른다": "Space and weight, apart",
"규칙": "Rules",
"기준 연도": "Base year",
"기준값은 이 도구의 것": "These limits are the tool's own",
"꽉 찬 서가 4": "4 stacks full",
"낮음": "Low",
"내 목록 넣기": "Try my own list",
"년 예측": "year horizon",
"높음": "High",
"단면도": "Section",
"단수": "Levels",
"막대 하나가 서가 하나이고, 옅은 선은 용량, 붉은 구간은 85%를 넘은 부분입니다. 100%를 넘은 서가는 막대가 끝까지 차고 숫자가 100을 넘습니다. 서고를 골라 볼 수 있습니다.": "One bar is one stack; the thin line is capacity, and the hatched part is what passes 85%. A stack over 100% fills the bar and its number goes past 100. You can narrow the view to one room.",
"만든 사람": "Made by",
"머리글": "Header",
"몇 년 뒤 차는가, 어디로 옮길 수 있나": "Which year it fills, and where it can move",
"목록 파일 고르기": "Choose a list file",
"목록은 남지 않는다": "The list does not stay",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(서가 수·예측 기간·기준 연도·여유 기준·규칙 버전)을 함께 적습니다. 이 보고서는 기록물의 내용을 판정하지 않고, 서가에서 확인할 자리만 남깁니다.": "Every sentence carries the conditions it came from — stack count, horizon, base year, tight limit and rule version. This report does not judge the content of the records; it leaves the places to check in the stacks.",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"받을 서가": "Receiving stack",
"받을 여유": "Free there",
"발견한 것": "What was found",
"배치 제안": "Placement proposal",
"버전": "version",
"버티는가": "hold?",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 목록은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 서가입니다.": "A pasted list is read inside the browser only, and nothing is stored when the verdict is done. The report and CSV are made only when the visitor saves them. Every sample is a fictional stack of a fictional institution.",
"비우기": "Clear",
"빠듯 85%": "Tight 85%",
"빠듯 85%, 초과 100%, 적재 하중 85%, 서고 안 사용률 흩어짐 0.12, 서가 번호 건너뜀, 선반 1단 0.5~1.5m는 법령이 아니라 이 도구가 정한 실무 기준입니다. 여유 기준은 화면에서 바꿀 수 있지만 85%가 기본입니다.": "Tight at 85%, over at 100%, load at 85%, a spread of 0.12 in stack rates within a room, a skipped stack number, and a shelf of 0.5–1.5 m are working rules of this tool, not statute. The tight limit can be changed on the page; 85% is the default.",
"사용": "Used",
"사용 안내": "Guide",
"사용률": "Rate",
"상태": "Status",
"서가": "Stacks",
"서가 목록": "Stack list",
"서가 목록 넣기로 바로 가기": "Skip to the stack list input",
"서가 목록에서 여유율·포화 시점·적재 균형·하중을 여덟 신호로 판정하고 5년 뒤 포화 서고와 배치 제안을 만드는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.": "A static page that judges headroom, time to full, balance and load from a stack list, and draws the room that fills within five years with a placement proposal. It neither stores nor sends the list.",
"서가 목록을 그대로 넣으면 서가마다 여덟 신호 — 여유율, 포화 시점, 서고 안 적재 균형, 하중, 번호와 위치, 값 품질, 성장 근거, 재배치 여지 — 를 견주어 어느 서가가 먼저 차는지, 어디로 옮길 수 있는지 가려냅니다. 5년 뒤 포화 연도를 계산하고, 목록은 저장되지도 전송되지도 않습니다.": "Paste the stack list as it is and Shelfplan weighs every stack against eight signals — headroom, time to full, balance within the room, load, numbering and place, value quality, the basis of growth, and room to move — then names which stack fills first and where its records can go. It calculates the year a room fills within five years, and the list is neither stored nor sent.",
"서가 목록을 그대로 넣으세요": "Paste the stack list as it is",
"서가 사용률": "Stack use",
"서가 수용 판정": "Shelf capacity verdict",
"서가가": "Will the shelves",
"서가가 버티는가": "Will the shelves<br>hold?",
"서고": "Room",
"서고 필터": "Room filter",
"서고, 서가, 단수, 선반길이(m), 사용(m), 연간증가(m), 적재중량(kg), 적재한도(kg)": "Room, Stack, Levels, Shelf length (m), Used (m), Annual growth (m), Load (kg), Load limit (kg)",
"서고마다 어디까지 찼나": "How far each room has filled",
"서고마다 지금 사용에서 연간 증가를 더해 그린 선과 용량입니다. 선이 위의 용량선을 넘는 해가 포화 연도이고, 아래 표는 꽉 찬 서가의 초과분을 같은 서고의 빈 서가가 받을 수 있는지 계산합니다.": "For each room the line adds annual growth to today's use, against the capacity line. The year the line passes capacity is the year it fills, and the table below tests whether a free stack in the same room can take the overflow.",
"서고별 사용과 용량": "Use and capacity by room",
"수용 정합 점수": "Capacity fit score",
"숫자에 조건을 붙여": "A number with its conditions",
"심각도 필터": "Severity filter",
"어느 서가부터 손댈까": "Which stack to work on first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"여유": "Free",
"여유 기준": "Tight limit",
"여유율": "Headroom",
"연간 증가가 없거나 0이면 포화 시점을 계산하지 못하고, 그 사실을 보고서에 적습니다. 포화 연도는 지금의 증가율이 그대로 이어진다고 가정한 값이며, 이관·폐기로 공간이 비면 달라집니다. 서고 사이 이동은 같은 서고 안에서만 계산합니다.": "Without annual growth, or with growth at zero, the time to full cannot be counted, and the report says so. The year it fills assumes today's growth continues, and changes when transfer or destruction frees space. Moves are calculated within one room only.",
"연간증가": "Growth",
"예측 기간": "Horizon",
"옮기는 서가": "Stack to relieve",
"용량": "Capacity",
"용량은 단수 × 선반 길이(선형 미터)이고, 사용률은 그 용량에 대한 지금 사용입니다. 적재 중량은 서가 전체 무게로 한도와 견줍니다. 선반 위 무게 배분, 서고 바닥의 하중 한도, 서가 자체의 노후는 이 도구가 보지 못하며 그 사실을 보고서에 적습니다.": "Capacity is levels times shelf length in linear metres, and the rate is the use against that capacity. Load compares the whole stack's weight with its limit. How weight is spread on a shelf, the floor loading of the room and the age of the shelving are not seen here, and the report says so.",
"이 도구는 브라우저에서 서가를 셉니다. JavaScript를 켜 주세요.": "This tool counts the stacks in your browser. Please turn on JavaScript.",
"이번 분기에 할 세 가지": "Three things to do this quarter",
"인쇄 · PDF": "Print · PDF",
"적재 균형": "Balance",
"적재율": "Load rate",
"전송": "sent",
"전체": "All",
"전체 서고": "All rooms",
"점 만점": "points",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 목록만으로는 알 수 없는 것(선반 위 기록물의 실제 무게 배분, 서고 바닥 하중 한도, 서가 자체의 노후)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the tool always states what this list cannot tell: how weight is spread on a shelf, the floor loading of the room, and the age of the shelving itself.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 목록을 다시 넣어 포화 연도가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same list back in and record how the year it fills moved.",
"주요 섹션": "Main sections",
"주의 80%": "Watch 80%",
"초과 100%": "Over 100%",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "signals",
"판정하기": "Judge",
"포화": "Horizon",
"포화 시점": "Time to full",
"포화까지": "To full",
"표본 · 한빛기록원 성남서고 2026": "Sample · Hanbit Archives, Seongnam store, 2026",
"표본 — 꽉 차 가는 서고": "Sample — a store filling up",
"표본 — 여유 있는 서고": "Sample — a store with room",
"표본 서가 판정 요약": "Sample stack verdict summary",
"필요한 공간": "Space needed",
"하중": "Load",
"한 행이 서가 하나입니다. 단수 × 선반 길이가 용량이고, 사용과 연간 증가로 여유와 포화 연도를 셉니다. 머리글 이름으로 열을 찾으므로 순서는 상관없습니다. 목록은 저장되지도 전송되지도 않습니다.": "One row is one stack. Levels times shelf length is the capacity, and use and annual growth give the free space and the year it fills. Columns are found by header name, so the order does not matter. The list is neither stored nor sent.",
"할 일": "To do",
"확인 목록": "Check list"
};
  var RULES = [];
  var TITLE_EN = "Shelfplan — Will the shelves hold?";
  var META_EN = {"og:locale": "en_US", "og:title": "Will the shelves hold?", "og:description": "Paste a stack list and Shelfplan judges eight signals — headroom, time to full, balance, load, numbering, values, growth basis, room to move — and names the room that fills first. The list never leaves the browser.", "twitter:title": "Shelfplan — Will the shelves hold?", "twitter:description": "Which stack fills first, and where the records can move. In the browser only.", "description": "Paste a stack list (levels, shelf length, use, annual growth, load) and Shelfplan judges eight signals and calculates which room fills first within five years. The list never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
