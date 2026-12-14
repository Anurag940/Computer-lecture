/* ==========================================================================
   Computer Lecturer — Quiz App Logic
   - Shuffles questions & options every start
   - Web Audio API sound effects (offline, no external files)
   - Vibration feedback
   - Dark theme toggle (pitch black)
   - Section-based navigation: Home → Section → Quiz
   - Minimalist, accessible
   ========================================================================== */

let QUIZZES = {};
let state = {
  currentQuizId: null,
  questions: [],
  index: 0,
  score: 0,
  answered: false,
  selections: [],
  soundEnabled: true,
  vibrateEnabled: true,
  darkMode: false
};

// ---------- Audio (Web Audio API, generated offline) ----------
const Audio = (function(){
  let ctx = null;
  function ensureCtx(){
    if(!ctx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if(AC) ctx = new AC();
    }
    return ctx;
  }
  function play(freq, type, duration, volume=0.1, whenOffset=0){
    const c = ensureCtx();
    if(!c) return;
    const t = (c.currentTime || 0) + whenOffset;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + duration);
  }
  return {
    click:  ()=>{ if(!state.soundEnabled) return; play(900, 'sine', 0.05, 0.08); },
    start:  ()=>{ if(!state.soundEnabled) return; const c=ensureCtx(); if(!c)return; const t=(c.currentTime||0); [440,554,659,880].forEach((f,i)=>play(f,'sine',0.12,0.09,i*0.05)); },
    correct:()=>{ if(!state.soundEnabled) return; const c=ensureCtx(); if(!c)return; const t=(c.currentTime||0); [659,784,880,1047].forEach((f,i)=>play(f,'sine',0.18,0.1,t+i*0.07)); },
    wrong:  ()=>{ if(!state.soundEnabled) return; const c=ensureCtx(); if(!c)return; const t=(c.currentTime||0); play(220,'sawtooth',0.25,0.1,t); play(165,'sawtooth',0.25,0.1,t+0.12); },
    complete:()=>{ if(!state.soundEnabled) return; const c=ensureCtx(); if(!c)return; const t=(c.currentTime||0); [523,659,784,1047].forEach((f,i)=>play(f,'sine',0.25,0.1,t+i*0.09)); },
  };
})();

// ---------- Theme ----------
function applyTheme(){
  if(state.darkMode){
    document.documentElement.setAttribute('data-theme', 'dark');
    const btn = document.getElementById('toggle-theme');
    if(btn) btn.textContent = '☀️ Light';
  } else {
    document.documentElement.removeAttribute('data-theme');
    const btn = document.getElementById('toggle-theme');
    if(btn) btn.textContent = '🌙 Dark';
  }
}
function toggleTheme(){
  state.darkMode = !state.darkMode;
  localStorage.setItem('cl_darkMode', String(state.darkMode));
  applyTheme();
  Audio.click();
}

// ---------- Helpers ----------
function shuffle(array){
  const a = array.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function escapeHtml(t){
  return String(t).replace(/[&<>"']/g,c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]));
}
function renderHtml(t){
  return escapeHtml(t).replace(/&lt;u&gt;/g,'<u>').replace(/&lt;\/u&gt;/g,'</u>');
}
function vibrate(pattern){
  if(!state.vibrateEnabled || !navigator.vibrate) return;
  navigator.vibrate(pattern);
}

// ---------- Audio/Sound toggle from UI ----------
function initAudioControls(){
  const soundBtn = document.getElementById('toggle-sound');
  const vibBtn   = document.getElementById('toggle-vibrate');
  const themeBtn = document.getElementById('toggle-theme');

  if(soundBtn){
    soundBtn.textContent = state.soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    soundBtn.className = 'btn outline ' + (state.soundEnabled?'':'off');
    soundBtn.addEventListener('click',()=>{ state.soundEnabled=!state.soundEnabled; Audio.click(); updateSoundVib(); });
  }
  if(vibBtn){
    vibBtn.textContent   = state.vibrateEnabled ? '📳 Vibrate: ON' : '🔕 Vibrate: OFF';
    vibBtn.className = 'btn outline ' + (state.vibrateEnabled?'':'off');
    vibBtn.addEventListener('click',()=>{ state.vibrateEnabled=!state.vibrateEnabled; Audio.click(); updateSoundVib(); });
  }
  if(themeBtn){
    themeBtn.addEventListener('click', toggleTheme);
  }
  applyTheme();
}
function updateSoundVib(){
  const soundBtn = document.getElementById('toggle-sound');
  const vibBtn   = document.getElementById('toggle-vibrate');
  if(soundBtn){
    soundBtn.textContent = state.soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    soundBtn.className = 'btn outline ' + (state.soundEnabled?'':'off');
  }
  if(vibBtn){
    vibBtn.textContent   = state.vibrateEnabled ? '📳 Vibrate: ON' : '🔕 Vibrate: OFF';
    vibBtn.className = 'btn outline ' + (state.vibrateEnabled?'':'off');
  }
}

// ---------- Render home (section selector) ----------
function renderHome(){
  const list = document.getElementById('section-list');
  list.innerHTML = '';

  // Group quizzes by section
  const sections = {};
  Object.entries(QUIZZES).forEach(([id, q])=>{
    const sec = q.section || 'General';
    if(!sections[sec]) sections[sec] = { title: q.section_title || sec, quizzes: [] };
    sections[sec].quizzes.push([id, q]);
  });

  Object.entries(sections).forEach(([secKey, secData]) => {
    const btn = document.createElement('button');
    btn.className = 'btn primary';
    btn.style.width = '100%';
    btn.style.marginBottom = '12px';
    btn.textContent = `${secData.title} (${secData.quizzes.length} sets)`;
    btn.onclick = ()=>renderSection(secKey);
    list.appendChild(btn);
  });

  showSection('home');
  document.getElementById('btn-back-home').style.display = 'none';
  window.scrollTo(0,0);
}

function renderSection(sectionKey){
  const sectionQuizzes = Object.entries(QUIZZES).filter(([id, q])=>(q.section||'General')===sectionKey);

  const titleEl = document.getElementById('section-title');
  const subEl   = document.getElementById('section-subtitle');
  const list    = document.getElementById('quiz-list');

  // Find section title from first quiz
  const firstQuiz = sectionQuizzes[0][1];
  titleEl.textContent = sectionKey;
  subEl.textContent = `${sectionQuizzes.length} quiz set${sectionQuizzes.length!==1?'s':''}`;

  list.innerHTML = '';
  sectionQuizzes.forEach(([id, q]) => {
    const el = document.createElement('button');
    el.className = 'quiz-btn';
    el.innerHTML = `
      <span class="count">${q.questions.length} Q</span>
      <div class="quiz-title">${escapeHtml(q.title)}</div>
      <span class="sub">${escapeHtml(q.subtitle||'')}</span>
    `;
    el.onclick = ()=>startQuiz(id);
    list.appendChild(el);
  });

  showSection('section');
  document.getElementById('btn-back-home').style.display = 'inline-flex';
  window.scrollTo(0,0);
}

function showSection(id){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  const s = document.getElementById(id);
  if(s){
    s.classList.add('active');
    s.style.opacity = 0;
    requestAnimationFrame(()=>{
      s.style.transition = 'opacity 0.3s ease';
      s.style.opacity = 1;
    });
  }
}

// ---------- Start quiz ----------
function startQuiz(id){
  const q = QUIZZES[id];
  let qs = shuffle(q.questions).map(x=>{
    const opts = x.o.map((o,i)=>({text:o, idx:i}));
    const shuffledOpts = shuffle(opts);
    const ansPos = shuffledOpts.findIndex(o=>o.idx===x.a);
    return {
      q: x.q,
      o: shuffledOpts.map(o=>o.text),
      a: ansPos,
      e: x.e||'',
      img: x.img||null
    };
  });
  state.currentQuizId = id;
  state.questions = qs;
  state.index = 0;
  state.score = 0;
  state.answered = false;
  state.selections = qs.map(()=>null);
  vibrate([10]);
  showSection('quiz');
  document.getElementById('btn-back-home').style.display = 'inline-flex';
  renderQuestion();
}

// ---------- Render question ----------
function renderQuestion(){
  const st = state;
  const q = st.questions[st.index];
  document.getElementById('q-progress').textContent = `Question ${st.index+1} of ${st.questions.length}`;
  document.getElementById('q-text').innerHTML = renderHtml(q.q);
  const imgWrap = document.getElementById('q-img-wrap');
  if(q.img){
    imgWrap.innerHTML = `<img src="${escapeHtml(q.img)}" class="q-img" alt="question image">`;
    imgWrap.style.display = 'block';
  } else {
    imgWrap.style.display = 'none';
    imgWrap.innerHTML = '';
  }
  const optsWrap = document.getElementById('options');
  optsWrap.innerHTML = '';
  q.o.forEach((opt,i)=>{
    const el = document.createElement('label');
    el.className = 'opt';
    const isChecked = st.selections[st.index]===i;
    el.innerHTML = `
      <input type="radio" name="opt" value="${i}" role="radio" aria-checked="${isChecked}" ${isChecked?'checked':''} onchange="appSelectOption(${i}, this)">
      <span class="letter">${String.fromCharCode(65+i)}</span>
      <span>${escapeHtml(opt)}</span>
    `;
    el.onclick = ()=>{
      const inp = el.querySelector('input');
      if(!inp.checked){ inp.checked = true; appSelectOption(i, el); }
    };
    optsWrap.appendChild(el);
  });
  const btn = document.getElementById('next-btn');
  btn.textContent = st.answered ? 'Next Question' : 'Submit Answer';
  btn.disabled = false;
  btn.onclick = ()=> st.answered ? nextQuestion() : submitAnswer();
  document.getElementById('explainer').style.display = 'none';
  document.getElementById('explainer').classList.remove('show');
  updateNav();
}

window.appSelectOption = function(i, el){
  if(state.answered) return;
  Audio.click();
  vibrate([8]);
  document.querySelectorAll('.opt').forEach(o=>o.classList.remove('selected'));
  el.classList.add('selected');
  state.selections[state.index] = i;
};

function submitAnswer(){
  const st = state;
  if(st.selections[st.index]===null){
    showToast('Please select an option.');
    return;
  }
  st.answered = true;
  const q = st.questions[st.index];
  const correct = q.a;
  const sel = st.selections[st.index];
  const opts = document.querySelectorAll('.opt');
  opts.forEach((el,i)=>{
    const inp = el.querySelector('input');
    inp.setAttribute('aria-checked', i===sel);
    el.classList.add('disabled');
    if(i===correct) el.classList.add('correct');
    else if(i===sel) el.classList.add('wrong');
  });
  if(sel===correct){
    st.score++;
    Audio.correct();
    vibrate([30,30,30]);
  } else {
    Audio.wrong();
    vibrate([60,20,60]);
  }
  const expl = document.getElementById('explainer');
  expl.innerHTML = `<b class="t">${sel===correct?'Correct':'Incorrect'}</b> ${renderHtml(q.e)}`;
  expl.style.display = 'block';
  requestAnimationFrame(()=>expl.classList.add('show'));
  document.getElementById('next-btn').textContent = 'Next Question';
  updateNav();
}

function nextQuestion(){
  const st = state;
  st.index++;
  if(st.index >= st.questions.length){ showResult(); return; }
  st.answered = false;
  renderQuestion();
}

function prevQuestion(){
  const st = state;
  if(st.index <= 0) return;
  st.index--;
  st.answered = false;
  renderQuestion();
}

function updateNav(){
  document.getElementById('prev-btn').disabled = state.index === 0;
}

function showResult(){
  const st = state;
  const pct = Math.round((st.score / st.questions.length) * 100);
  showSection('result');
  vibrate([40,30,40,30,40]);
  document.getElementById('score-big').textContent = `${st.score} / ${st.questions.length}`;
  document.getElementById('score-pct').textContent = `${pct}%`;
  const msg = document.getElementById('score-msg');
  if(pct >= 80) msg.textContent = 'Excellent work!';
  else if(pct >= 60) msg.textContent = 'Good job — keep it up!';
  else if(pct >= 40) msg.textContent = 'Not bad, review and retry.';
  else msg.textContent = 'Keep studying — you will get there.';
  document.getElementById('btn-retry').onclick = ()=>startQuiz(st.currentQuizId);
  window.scrollTo(0,0);
}

function showToast(m){
  const t = document.getElementById('toast');
  t.textContent = m;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2200);
}

// ---------- Init ----------
window.addEventListener('DOMContentLoaded', ()=>{
  // Restore theme preference
  const saved = localStorage.getItem('cl_darkMode');
  if(saved !== null){
    state.darkMode = saved === 'true';
  }

  // Load quizzes.json
  fetch('quizzes.json')
    .then(r=>r.json())
    .then(data=>{
      QUIZZES = data;
      initAudioControls();
      renderHome();
    })
    .catch(err=>{
      console.error('Failed to load quizzes.json', err);
      document.getElementById('quiz-list').innerHTML = '<p style="color:var(--wrong)">Failed to load quiz data.</p>';
    });
});
