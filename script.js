const $ = id => document.getElementById(id);
const modeButtons = document.querySelectorAll('[data-mode]');
let mode = 'soul', soundOn = true, audio, busy = false;

// FNV-1a: same input always gives the same number
function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
const pick = (list, key) => list[hash(key) % list.length];

function beep(freq, duration = 0.08, delay = 0) {
  if (!soundOn) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio = audio || new Ctx();
  audio.resume();
  const t = audio.currentTime + delay;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + duration);
}

function predict(name, dob) {
  const key = `${mode}|${name.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ')}|${dob}`;
  if (mode === 'soul') return ['Soulmate signal for ' + name, [
    ['First letter of their name', pick([...'ABCDHIKMNPRSTV'], key + 'l')],
    ['Where you meet', pick(['A wedding buffet line', 'A crowded metro', 'A group project', 'A bookshop', 'A chai stall in the rain', 'A wrong-number text'], key + 'p')],
    ['Their superpower', pick(['Remembers every birthday', 'Makes perfect chai', 'Laughs at your bad jokes', 'Always finds the remote'], key + 's')],
    ['Match score', 70 + hash(key + 'm') % 30 + '%']
  ]];
  return ['Far-future file for ' + name, [
    ['Final age', String(85 + hash(key + 'a') % 25)],
    ['Legendary exit', pick(['Laughing too hard at a very old meme', 'A peaceful nap after the perfect biryani', 'Dozing off mid-story, surrounded by great-grandchildren', 'Retiring to Mars and never answering calls again'], key + 'c')],
    ['Famous last words', pick(['"Five more minutes."', '"Who ate my snacks?"', '"I told you I was right."', '"Is the Wi-Fi back?"'], key + 'w')]
  ]];
}

modeButtons.forEach(button => button.onclick = () => {
  mode = button.dataset.mode;
  document.body.classList.toggle('death', mode === 'death');
  modeButtons.forEach(b => b.setAttribute('aria-pressed', b === button));
  $('result').hidden = true;
  $('status').textContent = '';
  $('pct').textContent = 'ID';
  beep(mode === 'soul' ? 660 : 220);
});

$('sound').onclick = () => {
  soundOn = !soundOn;
  $('sound').textContent = soundOn ? 'Sound on' : 'Sound off';
  $('sound').setAttribute('aria-pressed', soundOn);
  beep(520);
};

const now = new Date();
$('dob').max = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

$('form').onsubmit = event => {
  event.preventDefault();
  if (busy) return;
  const name = $('name').value.trim();
  if (!name) {
    $('status').textContent = 'Enter your name to start the scan.';
    return $('name').focus();
  }
  const data = predict(name, $('dob').value);
  const controls = [...modeButtons, $('go'), $('name'), $('dob')];
  busy = true;
  controls.forEach(c => c.disabled = true);
  $('result').hidden = true;
  $('core').classList.add('scanning');
  $('core').scrollIntoView({ block: 'center' });
  $('status').textContent = 'Neural scan running…';
  for (let i = 0; i < 10; i++) beep(300 + i * 70, 0.07, i * 0.25);

  const start = performance.now();
  const timer = setInterval(() => {
    const p = Math.min((performance.now() - start) / 2500, 1);
    $('pct').textContent = Math.floor(p * 100) + '%';
    if (p < 1) return;
    clearInterval(timer);
    busy = false;
    controls.forEach(c => c.disabled = false);
    $('core').classList.remove('scanning');
    $('status').textContent = 'Scan complete. Just for fun!';
    $('title').textContent = data[0];
    $('list').replaceChildren(...data[1].flatMap(([label, value]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      return [dt, dd];
    }));
    $('result').hidden = false;
    $('result').scrollIntoView({ block: 'nearest' });
    beep(880, 0.2);
    beep(1320, 0.35, 0.15);
  }, 50);
};
