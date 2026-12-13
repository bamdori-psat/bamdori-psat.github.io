'use strict';
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const dialog = find('#question');
const body = find('.question-body');
const title = find('#question-title');
const submit = find('#submit');
const statusLine = find('#status');
const swap = find('#swap');
const retry = find('#retry');
const more = find('.check [data-close]');
const sets = all('.topics');
const areaButtons = all('[data-area]');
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
function selectArea(index, adjust = false) {
  find('#step-two').hidden = false;
  areaButtons.forEach((btn,i) => {
    btn.setAttribute('aria-pressed', String(index === i));
    sets[i].hidden = index !== i;
  });
  if (adjust && sets[index].getBoundingClientRect().bottom > innerHeight - 24) {
    find('.picker').scrollIntoView({block:'nearest'});
  }
}
areaButtons.forEach((btn,i) => btn.addEventListener('click', () => selectArea(i,true)));
function openItem(key) {
  active = articles.find(item => item.dataset.key === key);
  if (!active) return;
  selectArea(Number(find('[data-open="'+key+'"]').parentElement.id.split('-')[1]));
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

function followLocation(){
  const id = location.hash.slice(1);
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
}
