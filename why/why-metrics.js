// Only /why/ and a confirmed hand-off from /why/ use this file.
(() => {
  'use strict';
  const origin = 'https://bamdori-psat.github.io';
  if (location.origin !== origin || window.__whyMetrics) return;
  const path = url => url.pathname.replace(/\/index\.html$/, '/');
  const landing = path(location) === '/why/';
  const via = document.currentScript?.dataset.via;
  // Fixed captions, never text that a visitor types or selects.
  const labels = {
    "why_header_contact": "헤더 · 문의하기",
    "why_header_guide": "헤더 · 채널 이용안내",
    "why_overview_premium_guide": "콘텐츠 한눈에 보기 · 밤프콘 활용법",
    "why_overview_premium": "콘텐츠 한눈에 보기 · 밤프콘 바로가기",
    "why_overview_blog_guide": "콘텐츠 한눈에 보기 · 블로그 활용법",
    "why_overview_answers": "콘텐츠 한눈에 보기 · 기출정답해설 모음",
    "why_overview_notice": "콘텐츠 한눈에 보기 · 강의 공지",
    "why_overview_pass": "콘텐츠 한눈에 보기 · PSAT 패스",
    "why_card_logic": "언어논리 · 논리·논증 · 카드 열기",
    "why_card_reading": "언어논리 · 독해 · 카드 열기",
    "why_card_data": "자료해석 · 유형별 훈련 · 카드 열기",
    "why_card_lecture": "자료해석 · 연도별 해설 · 카드 열기",
    "why_card_math": "자료해석 · 연산·암산 연습 · 카드 열기",
    "why_card_judgment": "상황판단 · 유형별 훈련 · 카드 열기",
    "why_card_year": "상황판단 · 연도별 해설 · 카드 열기",
    "why_card_mock": "상황판단 · 수리퀴즈 모의고사 · 카드 열기",
    "why_logic_method": "언어논리 · 논리·논증 · 언어논리 공부법",
    "why_logic_theory": "언어논리 · 논리·논증 · 언어논리 이론",
    "why_logic_class": "언어논리 · 논리·논증 · 논리특강",
    "why_logic_quiz_book": "언어논리 · 논리·논증 · 논리·퀴즈 모음집",
    "why_logic_quiz_answers": "언어논리 · 논리·논증 · 논리·퀴즈 해설",
    "why_logic_argument_book": "언어논리 · 논리·논증 · 논증·실험 모음집",
    "why_logic_argument_answers": "언어논리 · 논리·논증 · 논증·실험 해설",
    "why_logic_daily_reasoning": "언어논리 · 논리·논증 · 매일추론",
    "why_logic_daily_quiz": "언어논리 · 논리·논증 · 매일 논퀴",
    "why_reading_grade5": "언어논리 · 독해 · 5급 연도별 길라잡이",
    "why_reading_grade7": "언어논리 · 독해 · 7급 연도별 길라잡이",
    "why_reading_career": "언어논리 · 독해 · 민경채 연도별 길라잡이",
    "why_reading_answers": "언어논리 · 독해 · 정답·해설 모음",
    "why_data_collection": "자료해석 · 유형별 훈련 · 유형별 기출모음",
    "why_data_classes": "자료해석 · 유형별 훈련 · 유형별 강의 목록",
    "why_lecture_career": "자료해석 · 연도별 해설 · 민경채 해설강의",
    "why_lecture_grade5": "자료해석 · 연도별 해설 · 5급 해설강의",
    "why_lecture_answers": "자료해석 · 연도별 해설 · 정답·해설 모음",
    "why_math_ratio": "자료해석 · 연산·암산 연습 · 비율",
    "why_math_change": "자료해석 · 연산·암산 연습 · 변화율",
    "why_math_weighted": "자료해석 · 연산·암산 연습 · 가중평균",
    "why_math_reverse": "자료해석 · 연산·암산 연습 · 역산",
    "why_math_percent": "자료해석 · 연산·암산 연습 · %판단",
    "why_math_fraction": "자료해석 · 연산·암산 연습 · 분수",
    "why_math_units": "자료해석 · 연산·암산 연습 · 단위변환",
    "why_judgment_notice": "상황판단 · 유형별 훈련 · 강의 공지",
    "why_judgment_pass": "상황판단 · 유형별 훈련 · PSAT 패스",
    "why_judgment_collection": "상황판단 · 유형별 훈련 · 전체 유형별 모음집",
    "why_year_answers": "상황판단 · 연도별 해설 · 정답·해설 모음",
    "why_year_career": "상황판단 · 연도별 해설 · 민경채 해설강의",
    "why_mock_intro": "상황판단 · 수리퀴즈 모의고사 · 상.수.원. 모의고사 소개",
    "why_study_guide": "공부법 · 밤도리 PSAT 이용안내",
    "why_study_premium_guide": "공부법 · 밤프콘 활용법",
    "why_scores_open": "실전 성적 · 5급·7급 실전 성적 더 보기",
    "why_review_move": "최하단 후기 · 후기 가로 넘기기"
  };
  const routes = {
    why_header_guide: '/guide/',
    why_overview_premium_guide: '/guide/premium.html',
    why_overview_blog_guide: '/guide/blog.html',
    why_overview_answers: '/psat-answer/',
    why_logic_quiz_answers: '/psat-answer/collections/logic/',
    why_logic_argument_answers: '/psat-answer/collections/argument/',
    why_reading_answers: '/psat-answer/',
    why_lecture_answers: '/psat-answer/',
    why_year_answers: '/psat-answer/',
    why_study_guide: '/guide/',
    why_study_premium_guide: '/guide/premium.html'
  };
  const source = new URL(landing ? location.href : document.referrer || origin);
  if (!landing && (source.origin !== origin || path(source) !== '/why/' ||
      routes[via] !== path(location) ||
      ['reload','back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type))) return;
  window.__whyMetrics = true;

  // This flag indicates an ad entry to this landing page. It is not an attribution decision.
  const params = source.searchParams;
  const adEntry = !!params.get('oppref') ||
    (/^(chatgpt|openai)$/i.test(params.get('utm_source')) &&
     /^(paid|cpc|ppc|paid_social|paid_search)$/i.test(params.get('utm_medium')));
  const pixelId = 'S8WDfS9Kq8MLt846bxY1ur';
  const gaId = 'G-MWXTR1HG2N';
  const optOut = 'why_conversion_opt_out';
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  let disabled = false;
  function allowed() {
    if (privacySignal) return false;
    try { disabled = localStorage.getItem(optOut) === '1'; } catch { /* No storage */ }
    return !disabled;
  }
  let started = false;
  function startPixel() {
    if (started || !allowed()) return;
    try {
      if (!window.oaiq) {
        const q = function () { q.q.push(arguments); };
        q.q = [];
        window.oaiq = q;
        const js = document.createElement('script');
        js.async = true;
        js.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
        document.head.appendChild(js);
      }
      window.oaiq('init', {pixelId});
      started = true;
    } catch { /* The site and GA4 stay usable if the Pixel is blocked. */ }
  }
  function measure(name, extra = {}) {
    if (!allowed() || !Object.prototype.hasOwnProperty.call(labels, name)) return;
    try {
      window.gtag?.('event', name, {
        send_to: gaId, why_label: labels[name], why_traffic: adEntry ? 'chatgpt_ads' : 'unmarked', ...extra
      });
    } catch { /* Analytics can be unavailable independently. */ }
    try {
      startPixel();
      window.oaiq?.('measure', 'custom', {type:'custom'}, {custom_event_name:name, opt_out:true});
    } catch { /* Never interfere with a click or a dialog. */ }
  }
  if (!landing) {
    // A background tab must actually be seen. A refresh, history restore or copied URL
    // must not replay the event. The short-lived query was stripped before GA config.
    function onReady() {
      const report = () => {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', report);
        measure(via);
      };
      document.addEventListener('visibilitychange', report);
      report();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady, {once:true});
    else onReady();
    return;
  }

  startPixel();
  window.whyEvent = measure;
  const setting = document.querySelector('#why-preference');
  if (setting) {
    setting.hidden = false;
    const check = setting.querySelector('input');
    check.checked = allowed();
    check.disabled = privacySignal;
    if (privacySignal) setting.querySelector('small').hidden = false;
    check.addEventListener('change', () => {
      disabled = !check.checked;
      try {
        if (disabled) localStorage.setItem(optOut, '1');
        else localStorage.removeItem(optOut);
      } catch { /* The choice still applies to this document. */ }
      try {
        if (!disabled) startPixel();
        window.oaiq?.('consent', !disabled);
      } catch { /* Local opt-out remains in force. */ }
    });
  }

  function activation(e) {
    if (e.defaultPrevented || e.button !== (e.type === 'auxclick' ? 1 : 0) || !allowed()) return;
    const a = e.target.closest?.('a[data-why]');
    if (!a || a.hasAttribute('download')) return;
    const name = a.dataset.why;
    const url = new URL(a.href);
    if (url.origin !== origin) {
      if (url.protocol === 'https:') measure(name);
      return;
    }
    if (routes[name] !== path(url)) return;
    // Keep native target=_blank, noopener, keyboard and middle-click behaviour.
    // Only the public action name goes to our own page, never a visitor identifier.
    const original = a.getAttribute('href');
    url.searchParams.set('why_from', name);
    a.href = url.href;
    setTimeout(() => { if (a.href === url.href) a.setAttribute('href', original); }, 0);
  }
  document.addEventListener('click', activation);
  document.addEventListener('auxclick', activation);
})();
