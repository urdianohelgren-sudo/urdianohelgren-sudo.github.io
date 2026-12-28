'use strict';

// The demo is deliberately local. No network, accounts or persistent storage.
const byId = id => document.getElementById(id);
const menu = byId('menu');
const nav = byId('nav');
const mobile = window.matchMedia('(max-width: 760px)');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

function openMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  openMenu(open);
  if (open) nav.querySelector('a').focus({preventScroll: true});
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    openMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) openMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.navigation')) openMenu(false);
});
mobile.addEventListener('change', () => openMenu(false));
document.documentElement.classList.add('interactive');

const questions = [
  { title: '下午没课，小满会去哪儿复习？', answers: ['图书馆', '自习室', '宿舍'] },
  { title: '复习告一段落，小满想怎么休息？', answers: ['去操场散步', '听一会儿音乐', '和朋友聊聊天'] },
  { title: '傍晚，小满想参加哪项校园活动？', answers: ['校园摄影', '读书分享会', '羽毛球活动'] }
];
const answers = Array(questions.length).fill(null);
const questionView = byId('question-view');
const resultView = byId('result');
const question = byId('question');
const options = byId('options');
const previous = byId('previous');
const next = byId('next');
const tracks = [...document.querySelectorAll('.step-track i')];
const total = 25;
const initial = 19;
let current = 0;
let submitted = false;

for (let i = 0; i < total; i++) {
  const seat = document.createElement('span');
  seat.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-person"/></svg>';
  byId('seats').append(seat);
}
function updateClass() {
  const count = initial + Number(submitted);
  const percentage = Math.round(count * 100 / total);
  byId('handed').textContent = count;
  byId('waiting').textContent = total - count;
  byId('rate').textContent = percentage + '%';
  byId('arc').setAttribute('stroke-dasharray', percentage + ' 100');
  byId('summary').textContent = '完成率 ' + percentage + '%，已提交 ' + count + ' 人，未提交 ' + (total - count) + ' 人。';
  byId('teacher-message').textContent = submitted ? '已收到小满的问卷，新增 1 份有效提交。' : '小满还没提交，班级进度暂时不变。';
  Array.from(byId('seats').children).forEach((seat, index) => {
    seat.classList.toggle('filled', index < count);
    seat.classList.toggle('new-seat', submitted && index === initial);
  });
  document.querySelector('.demo-board').classList.toggle('complete', submitted);
}
function showQuestion(moveFocus = false) {
  const model = questions[current];
  byId('step-count').textContent = '第 ' + (current + 1) + ' / ' + questions.length + ' 题';
  tracks.forEach((track, index) => track.classList.toggle('active', index <= current));
  resultView.hidden = true;
  questionView.hidden = false;
  question.textContent = model.title;
  options.replaceChildren();
  model.answers.forEach((text, index) => {
    const row = document.createElement('label');
    const radio = document.createElement('input');
    const copy = document.createElement('span');
    radio.type = 'radio';
    radio.name = 'answer';
    radio.value = String(index);
    radio.checked = answers[current] === index;
    radio.addEventListener('change', () => {
      answers[current] = index;
      next.disabled = false;
    });
    copy.textContent = text;
    row.append(radio, copy);
    options.append(row);
  });
  previous.hidden = current === 0;
  next.textContent = current === questions.length - 1 ? '提交示例问卷' : '下一题';
  next.disabled = answers[current] === null;
  if (moveFocus) question.focus({preventScroll: true});
}
function finish() {
  if (submitted || answers.some(value => value === null)) return;
  submitted = true;
  const [place, rest, club] = questions.map((model, index) => model.answers[answers[index]]);
  byId('step-count').textContent = '已完成 3 / 3 题';
  byId('report').textContent = '小满今天在' + place + '复习，休息时想' + rest + '，傍晚打算参加' + club + '。';
  questionView.hidden = true;
  resultView.hidden = false;
  updateClass();
  byId('done').focus({preventScroll: true});
  if (mobile.matches) {
    const top = resultView.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo({top, behavior: calm.matches ? 'instant' : 'smooth'});
  }
}
function resetDemo() {
  current = 0;
  submitted = false;
  answers.fill(null);
  byId('report').textContent = '';
  updateClass();
  showQuestion(true);
  const target = document.querySelector('.student-pane');
  const rect = target.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > window.innerHeight) {
    target.scrollIntoView({block: 'start', behavior: calm.matches ? 'instant' : 'smooth'});
  }
}
next.addEventListener('click', () => {
  if (answers[current] === null || submitted) return;
  if (current === questions.length - 1) finish();
  else {
    current++;
    showQuestion(true);
  }
});
previous.addEventListener('click', () => {
  if (current && !submitted) {
    current--;
    showQuestion(true);
  }
});
byId('restart').addEventListener('click', resetDemo);
byId('again').addEventListener('click', resetDemo);
showQuestion();
updateClass();

const scale = document.querySelector('.scale');
function calculate() {
  const raw = Number(scale.querySelector('input:checked').value);
  const reversed = 4 - raw;
  byId('normal').textContent = raw + ' 分';
  byId('reverse').textContent = reversed + ' 分';
  byId('normal-bar').value = raw;
  byId('reverse-bar').value = reversed;
  byId('formula').textContent = '反向计分　4 − ' + raw + ' = ' + reversed;
}
scale.addEventListener('change', calculate);
window.addEventListener('pageshow', () => {
  if (!submitted) showQuestion();
  calculate();
});
calculate();
