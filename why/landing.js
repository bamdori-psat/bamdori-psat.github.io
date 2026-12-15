'use strict';
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
// psat-answer 공지의 PSAT 패스와 동일하게 휴대폰에만 모바일 주소를 사용한다.
const ua = navigator.userAgent;
if (/iPhone|iPod|Windows Phone/i.test(ua) || (/Android/i.test(ua) && /Mobile/i.test(ua))) {
  all('a[data-mobile-href]').forEach(link => { link.href = link.dataset.mobileHref; });
}

const dialog = find('#question');
const body = find('.question-body');
const title = find('#question-title');
const submit = find('#submit');
const statusLine = find('#status');
const swap = find('#swap');
const retry = find('#retry');
const more = find('.check [data-close]');
const articles = all('[data-key]');
let active, choice, graded, examScroll, reviewScroll;
const initial = () => {
  choice = '';
  graded = false;
  examScroll = reviewScroll = 0;
  [swap, retry, more].forEach(el => el.hidden = true);
  statusLine.hidden = submit.hidden = false;
  submit.disabled = true;
  statusLine.textContent = '답을 선택하세요';
  dialog.classList.remove('comparing');
  active.querySelector('.exam').hidden = false;
  active.querySelector('.review').hidden = true;
  active.querySelectorAll('[data-answer]').forEach(btn => {
    btn.setAttribute('aria-pressed','false');
    btn.classList.remove('correct','wrong');
    btn.disabled = false;
  });
  title.textContent = active.dataset.title;
  body.scrollTop = 0;
  if (dialog.open) title.focus({preventScroll:true});
};
function openItem(key) {
  active = articles.find(item => item.dataset.key === key);
  if (!active) return;
  articles.forEach(item => item.hidden = item !== active);
  initial();
  if (!dialog.open) dialog.showModal();
  title.focus({preventScroll:true});
  body.scrollTop = 0;
}
// Display the certificate without leaving the current place on the page.
const certificate = find('#certificate');
const sheet = find('#cert-sheet');
const zoom = find('#cert-zoom');
const trigger = find('#show-certificate');
function setCertificateZoom(on) {
  sheet.classList.toggle('magnified',on);
  zoom.setAttribute('aria-pressed',String(on));
  zoom.textContent = on ? '축소' : '확대';
  sheet.scrollTo(0,0);
}
function openCertificate() {
  if (certificate.open) return;
  setCertificateZoom(false);
  certificate.showModal();
}
function closeCertificate() {
  if (!certificate.open) return;
  certificate.close();
  if (history.state?.certificate) history.back();
  else if (location.hash === '#certificate') location.replace('#voices');
}
trigger.addEventListener('click', () => {
  try {
    history.pushState({certificate:true}, '', '#certificate');
  } catch { /* A local viewer may restrict History API calls. */ }
  openCertificate();
});
zoom.addEventListener('click', () => setCertificateZoom(!sheet.classList.contains('magnified')));
find('#cert-close').addEventListener('click', closeCertificate);
certificate.addEventListener('cancel', event => {
  event.preventDefault();
  closeCertificate();
});
certificate.addEventListener('click', event => {
  if (event.target === certificate) closeCertificate();
});

// The reading links stay in their original cards when scripting is unavailable.
const courseSheet = find('#course-sheet');
const courseList = find('#sheet-resources');
const courses = new Map();
function showCourse(id) {
  const {panel, subject, heading, group} = courses.get(id);
  courseSheet.dataset.group = group;
  find('#sheet-subject').textContent = subject;
  find('#sheet-title').textContent = heading;
  for (const item of courseList.children) item.hidden = item !== panel;
  if (!courseSheet.open) courseSheet.showModal();
  courseList.scrollTop = 0;
}
function closeCourse() {
  courseSheet.close();
  if (history.state?.course === location.hash.slice(1)) history.back();
  else if (courses.has(location.hash.slice(1))) location.replace('#courses-title');
}
if (typeof courseSheet.showModal === 'function') {
  all('.course-open').forEach(button => {
    const id = button.dataset.course;
    const tile = button.closest('.product');
    const panel = tile.querySelector('.course-panel');
    courses.set(id, {panel, group:tile.dataset.group, subject:tile.querySelector('.course-name span').textContent,
      heading:tile.querySelector('h4').textContent});
    courseList.appendChild(panel);
    button.hidden = false;
    button.addEventListener('click', event => {
      if (event.defaultPrevented) return;
      try { history.pushState({course:id}, '', '#' + id); } catch { /* Local preview */ }
      showCourse(id);
      if (courseSheet.open) window.whyEvent?.('why_card_' + id.slice('course-'.length));
    });
  });
  // Keep saved links to the former argument card usable.
  courses.set('course-argument', courses.get('course-logic'));
  find('#sheet-close').addEventListener('click', closeCourse);
  courseSheet.addEventListener('cancel', e => { e.preventDefault(); closeCourse(); });
  courseSheet.addEventListener('click', e => {
    if (e.target !== courseSheet) return;
    const r = courseSheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeCourse();
  });
}

const contact = find('#contact');
const contactButton = find('#contact-open');
function openContact() {
  if (contact.open) return;
  contact.showModal();
  contact.querySelector('.contact-list').scrollTop = 0;
}
function closeContact() {
  contact.close();
  if (history.state?.contact) history.back();
  else if (location.hash === '#contact') history.replaceState(null, '', location.href.split('#')[0]);
}
contactButton.addEventListener('click', () => {
  try { history.pushState({contact:true}, '', '#contact'); } catch { /* Local preview */ }
  openContact();
  if (contact.open) window.whyEvent?.('why_header_contact');
});
const results = find('#records details');
results?.addEventListener('toggle', () => {
  if (results.open) window.whyEvent?.('why_scores_open');
});
contact.querySelector('.sheet-close').addEventListener('click', closeContact);
contact.addEventListener('cancel', event => { event.preventDefault(); closeContact(); });
contact.addEventListener('click', event => {
  if (event.target !== contact) return;
  const rect = contact.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeContact();
});

function followLocation(){
  const id = location.hash.slice(1);
  if (id === 'contact') {
    if (courseSheet.open) courseSheet.close();
    if (dialog.open) dialog.close();
    if (certificate.open) certificate.close();
    openContact();
    return;
  }
  if (contact.open) contact.close();
  if (courses.has(id)) {
    if (dialog.open) dialog.close();
    if (certificate.open) certificate.close();
    showCourse(id);
    return;
  }
  if (courseSheet.open) courseSheet.close();
  if (id === 'certificate') {
    if (dialog.open) dialog.close();
    openCertificate();
    return;
  }
  if (certificate.open) certificate.close();
  if (articles.some(article => article.dataset.key === id)) {
    openItem(id);
  } else if (dialog.open) dialog.close();
}
all('[data-open]').forEach(btn => btn.addEventListener('click', () => {
  const key = btn.dataset.open;
  try {
    history.pushState({exercise:true}, '', '#' + key);
  } catch { /* The preview can also run in a restricted local viewer. */ }
  openItem(key);
}));
function closeItem() {
  dialog.close();
  if (history.state?.exercise) history.back();
  else if (location.hash === '#' + active.dataset.key) {
    location.replace('#example');
  }
}
all('[data-close]').forEach(btn => btn.addEventListener('click', closeItem));
dialog.addEventListener('cancel', event => { event.preventDefault(); closeItem(); });
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeItem();
  }
});
window.addEventListener('popstate', followLocation);
body.addEventListener('click', event => {
  const btn = event.target.closest('[data-answer]');
  if (!btn || graded) return;
  choice = btn.dataset.answer;
  active.querySelectorAll('[data-answer]').forEach(el => el.setAttribute('aria-pressed', String(el === btn)));
  statusLine.textContent = '내 답 ' + choice;
  submit.disabled = false;
});
function toggleView() {
  const exam = active.querySelector('.exam');
  const review = active.querySelector('.review');
  const showReview = review.hidden;
  if (showReview) examScroll = body.scrollTop;
  else reviewScroll = body.scrollTop;
  dialog.classList.toggle('comparing', showReview && review.classList.contains('comparison-review'));
  review.hidden = !showReview;
  exam.hidden = showReview;
  swap.textContent = showReview ? '문제 다시 보기' : '풀이 비교 보기';
  title.textContent = active.dataset.title + (showReview ? ' · 풀이 비교' : '');
  body.scrollTop = showReview ? reviewScroll : examScroll;
  title.focus({preventScroll:true});
}
submit.addEventListener('click', () => {
  if (!choice || graded) return;
  graded = true;
  const correct = active.dataset.correct;
  const grade = active.querySelector('.grade');
  grade.classList.toggle('miss', choice !== correct);
  grade.textContent = (choice === correct ? '정답입니다' : '오답입니다') + '　내 답 ' + choice + '  ·  정답 ' + correct;
  active.querySelectorAll('[data-answer]').forEach(btn => {
    if (btn.dataset.answer === correct) btn.classList.add('correct');
    else if (btn.dataset.answer === choice) btn.classList.add('wrong');
    btn.disabled = true;
  });
  [swap, retry, more].forEach(el => el.hidden = false);
  statusLine.hidden = submit.hidden = true;
  toggleView();
});
retry.addEventListener('click',initial);
swap.addEventListener('click',toggleView);
followLocation();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.04});
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('waiting');
    observer.observe(element);
  });

  // 긴 지문은 화면 양 끝을 지날 때만 흐려지고, 읽는 동안은 선명하게 둔다.
  const paper = find('.exam-paper');
  const header = find('header');
  const fadePaper = () => {
    const {top, bottom, height} = paper.getBoundingClientRect();
    const inset = header.offsetHeight;
    const range = Math.max(1, Math.min(160, height * .18, (innerHeight - inset) * .18));
    const edge = Math.min(innerHeight - top, bottom - inset);
    const opacity = Math.min(1, Math.max(0, edge / range));
    paper.style.setProperty('--paper-opacity', opacity);
  };
  const nearby = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener('scroll', fadePaper, {passive:true});
      window.addEventListener('resize', fadePaper);
    } else {
      window.removeEventListener('scroll', fadePaper);
      window.removeEventListener('resize', fadePaper);
    }
    fadePaper();
  }, {rootMargin:'180px 0px'});
  nearby.observe(paper);
}

// Each row remains a native, touch-scrollable list even without scripting.
all('.carousel').forEach(section => {
  const rail = section.querySelector('.rail');
  const cards = [...rail.children];
  const [previous, next] = section.querySelectorAll('[data-step]');
  const jumps = [...section.querySelectorAll('[data-jump]')];
  const meter = section.querySelector('.meter i');
  const feedback = section.querySelector('[aria-live]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let stops = [], max = 0, drag, dragged = false, scheduled = false;
  const toggle = section.querySelector('.layout-toggle');
  const tools = section.querySelector('.slide-tools');
  let expanded = false, saved = 0, offsets = [];
  let animation = 0, destination = null;
  const left = () => Math.min(max,Math.max(0,rail.scrollLeft));
  // Track only the three bottom review rows. Native scrolling produces many
  // frames per gesture, and snap-back should not count as viewing another card.
  const archive = section.matches('#stories .voices-archive');
  const nearest = offset => stops.reduce((a,b) => Math.abs(b-offset)<Math.abs(a-offset)?b:a, 0);
  const reviewMove = (from, to, method) => {
    if (!archive || expanded || Math.abs(to - from) < 2) return;
    window.whyEvent?.('why_review_move', {
      why_row: rail.id.slice('stories-'.length), why_method: method,
      why_direction: to > from ? 'next' : 'previous'
    });
  };
  let gesture = null, settleTimer, touching = false, lastPosition = 0;
  const clearGesture = () => {
    clearTimeout(settleTimer);
    gesture = null;
    lastPosition = left();
  };
  if (archive) {
    const finish = () => {
      if (!gesture || touching) return;
      if (destination === null) reviewMove(gesture.from, nearest(left()), 'scroll');
      clearGesture();
    };
    const settle = () => {
      clearTimeout(settleTimer);
      if (gesture && !touching) settleTimer = setTimeout(finish, 300);
    };
    rail.addEventListener('touchstart', () => {
      finish();
      touching = true;
      if (!expanded) gesture = {from:nearest(left())};
    }, {passive:true});
    const touchEnd = e => {
      touching = e.touches.length > 0;
      settle();
    };
    rail.addEventListener('touchend', touchEnd, {passive:true});
    rail.addEventListener('touchcancel', touchEnd, {passive:true});
    rail.addEventListener('wheel', e => {
      if (expanded || (!e.deltaX && !e.shiftKey)) return;
      // In a passive wheel listener Chrome can already expose the destination.
      // Use the position committed by the preceding scroll, not this wheel delta.
      gesture ??= {from:nearest(lastPosition)};
      settle();
    }, {passive:true});
    rail.addEventListener('scroll', () => {
      if (!gesture) lastPosition = left();
      else settle();
    }, {passive:true});
    rail.addEventListener('scrollend', finish);
  }
  const update = () => {
    scheduled = false;
    if (expanded) return;
    const x = left();
    const atEnd = max - x < 2;
    // A second click during a slide should start from the requested card.
    previous.disabled = (destination ?? x) < 2;
    next.disabled = max - (destination ?? x) < 2;
    meter.style.transform = 'scaleX(' + ((x + rail.clientWidth)/rail.scrollWidth) + ')';
    const first = offsets.findIndex(center => center > x);
    const last = offsets.filter(center => center < x + rail.clientWidth).length;
    const group = (atEnd ? cards.at(-1) : cards[Math.max(0, first)]).dataset.group;
    jumps.forEach((button, i) => button.setAttribute('aria-pressed', String(i === Number(group))));
    if (feedback) {
      const count = first + 1 === last ? String(last) : (first+1) + '–' + last;
      const message = cards.length + '개 중 ' + count + '번째';
      if (feedback.textContent !== message) feedback.textContent = message;
    }
  };
  const startOf = card => card.offsetLeft - cards[0].offsetLeft;
  const stopSlide = () => {
    if (destination === null) return;
    cancelAnimationFrame(animation);
    destination = null;
    rail.classList.remove('sliding');
    update();
  };
  const measure = () => {
    clearGesture();
    if (expanded) return;
    stopSlide();
    offsets = cards.map(card => card.offsetLeft + card.offsetWidth / 2);
    max = Math.max(0,rail.scrollWidth - rail.clientWidth);
    stops = [...new Set(cards.map(card => Math.min(max,startOf(card))))];
    update();
  };
  // Native smooth scrolling may be disabled on desktop. Only animate explicit
  // moves, and suspend scroll snap until the final frame has landed.
  const go = x => {
    clearGesture();
    if (expanded) return;
    const from = left();
    const to = Math.min(max,Math.max(0,x));
    if (reduce.matches || Math.abs(to-from)<2) {
      stopSlide();
      rail.scrollLeft = to;
      update();
      return;
    }
    cancelAnimationFrame(animation);
    rail.classList.add('sliding');
    destination = to;
    update();
    const duration = Math.min(520, 320 + Math.abs(to-from)*.12);
    let start;
    const tick = now => {
      start ??= now;
      const t = Math.min(1,(now-start)/duration);
      const eased = t*t*(3-2*t);
      rail.scrollLeft = from + (to-from)*eased;
      if (t<1) animation = requestAnimationFrame(tick);
      else stopSlide();
    };
    animation = requestAnimationFrame(tick);
  };
  rail.addEventListener('wheel',stopSlide,{passive:true});
  rail.addEventListener('pointerdown',stopSlide,{passive:true});
  reduce.addEventListener('change',() => {
    if (reduce.matches && destination !== null) go(destination);
  });
  const move = (step, method = 'keyboard') => {
    const x = destination ?? left();
    const target = step > 0 ? stops.find(stop => stop > x + 2) ?? max :
      [...stops].reverse().find(stop => stop < x - 2) ?? 0;
    go(target);
    reviewMove(x, target, method);
  };
  toggle?.addEventListener('click', () => {
    clearGesture();
    stopSlide();
    if (!expanded) saved = Math.max(0, offsets.findIndex(center => center > left()));
    expanded = !expanded;
    const top = section.getBoundingClientRect().top;
    const pinned = top < find('header').offsetHeight - 2;
    section.classList.toggle('reading-all', expanded);
    tools.hidden = expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.querySelector('span').textContent = expanded ? '접기' : '모아보기';
    if (expanded) section.removeAttribute('aria-roledescription');
    else section.setAttribute('aria-roledescription','슬라이드');
    rail.tabIndex = expanded ? -1 : 0;
    measure();
    if (!expanded) {
      rail.scrollLeft = Math.min(max, cards[saved]?.offsetLeft || 0);
      update();
    }
    if (pinned) section.scrollIntoView({block:'start',behavior:'instant'});
  });
  previous.addEventListener('click', () => move(-1, 'arrow'));
  next.addEventListener('click', () => move(1, 'arrow'));
  jumps.forEach(button => button.addEventListener('click', () => {
    go(Math.min(max, startOf(cards[Number(button.dataset.jump)])));
  }));
  rail.addEventListener('keydown', e => {
    if (expanded || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const card = e.target.closest('.product,.channel');
    if (card) {
      const i = cards.indexOf(card);
      const idx = e.key === 'Home' ? 0 : e.key === 'End' ? cards.length-1 : i + (e.key === 'ArrowLeft'?-1:1);
      if (cards[idx]) {
        const links = [...cards[idx].querySelectorAll('a,.course-open')];
        const rank = [...card.querySelectorAll('a,.course-open')].indexOf(e.target.closest('a,.course-open'));
        (links[Math.min(links.length-1,rank)] || links[0])?.focus({preventScroll:true});
        go(Math.min(max,startOf(cards[idx])));
      }
    } else if (e.key === 'Home' || e.key === 'End') {
      const x = destination ?? left();
      const target = e.key === 'Home' ? 0 : max;
      go(target);
      reviewMove(x, target, 'keyboard');
    }
    else move(e.key === 'ArrowLeft' ? -1 : 1);
  });
  rail.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }, {passive:true});
  // Let the browser handle touch swipes, trackpads and tab navigation.
  rail.addEventListener('dragstart', e => e.preventDefault());
  rail.addEventListener('pointerdown', e => {
    dragged = false;
    if (expanded || e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = {x:e.clientX, start:left(), id:e.pointerId};
  });
  rail.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || !(e.buttons & 1)) return;
    const dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) < 6) return;
    if (!dragged) {
      dragged = true;
      rail.setPointerCapture(e.pointerId);
      rail.classList.add('dragging');
      getSelection()?.removeAllRanges();
    }
    rail.scrollLeft = drag.start - dx;
  });
  const release = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const {start} = drag;
    drag = null;
    if (!dragged) return;
    const x = left();
    let dest = nearest(x);
    if (dest === nearest(start) && Math.abs(x-start)>40) {
      dest = stops[stops.indexOf(dest)+Math.sign(x-start)] ?? dest;
    }
    go(dest);
    reviewMove(nearest(start), dest, 'drag');
    rail.classList.remove('dragging');
  };
  rail.addEventListener('pointerup',release);
  rail.addEventListener('pointercancel',release);
  rail.addEventListener('lostpointercapture',release);
  rail.addEventListener('click',e => {
    if (dragged && e.detail) { e.preventDefault(); dragged = false; }
  },true);
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(rail);
  else window.addEventListener('resize', measure);
});
