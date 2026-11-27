/* Suru's Birthday — vanilla JS reveal sequence, particles, cake, wish, music */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var welcome = $('welcome'), celebration = $('celebration');
  var birthdayBtn = $('birthday-btn'), readAllBtn = $('read-all-btn');
  var messageLinesEl = $('message-lines'), photoReveal = $('photo-reveal');
  var canvas = $('confetti-canvas'), ctx = canvas.getContext('2d');
  var fxLayer = $('fx-layer'), toastEl = $('toast');

  var celebrated = false, messageStarted = false, messageDone = false;
  var messageTimer = null, confetti = [], confettiRunning = false, rafId = null;

  /* The message — exactly as given, one sentence at a time. */
  var MESSAGE = [
    { text: 'Happy Birthday, Buddy! 💗', cls: 'greeting' },
    { text: "You're an amazing person, and I'm genuinely glad to have a friend like you.", cls: '' },
    { text: 'May Allah bless you with amazing success in every step of your life. May the smile never fade from your face, and may your days always be filled with happiness, peace, and countless beautiful moments.', cls: '' },
    { text: 'May Allah grant you a long, healthy, and beautiful life, full of everything your heart wishes for.', cls: '' },
    { text: 'Keep smiling, keep shining, and never stop being the wonderful person you are.', cls: '' },
    { text: 'You deserve all the happiness in the world!', cls: '' },
    { text: 'Happy Birthday once again, Suru! 🎂❤️', cls: 'closing' }
  ];

  /* ---------- helpers ---------- */
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function rand(min, max) { return min + Math.random() * (max - min); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* ---------- ambient stars (welcome screen) ---------- */
  (function makeStars() {
    var stars = $('stars'), chars = ['✦', '✧', '★', '✶'];
    for (var i = 0; i < 28; i++) {
      var s = document.createElement('span');
      s.className = 'star'; s.textContent = pick(chars);
      s.style.left = rand(0, 100) + '%'; s.style.top = rand(0, 100) + '%';
      s.style.fontSize = rand(10, 22) + 'px';
      s.style.animationDelay = rand(0, 2.6) + 's';
      stars.appendChild(s);
    }
  })();

  /* ---------- canvas confetti / glitter ---------- */
  function resizeCanvas() {
    canvas.width = window.innerWidth * (window.devicePixelRatio || 1);
    canvas.height = window.innerHeight * (window.devicePixelRatio || 1);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  var COLORS = ['#ff6fa5', '#b79cff', '#ffd76e', '#ff9a5c', '#7ee0c2', '#ff8fb8', '#fff3b0'];
  function burst(n, fromTop) {
    for (var i = 0; i < n; i++) {
      confetti.push({
        x: rand(0, window.innerWidth),
        y: fromTop ? rand(-40, -5) : rand(window.innerHeight * 0.15, window.innerHeight * 0.45),
        vx: rand(-1.6, 1.6), vy: rand(1.2, 3.4),
        size: rand(5, 11), color: pick(COLORS),
        rot: rand(0, Math.PI * 2), vr: rand(-0.12, 0.12),
        shape: Math.random() < 0.3 ? 'circle' : 'rect'
      });
    }
    if (confetti.length > 220) confetti.splice(0, confetti.length - 220);
    startConfettiLoop();
  }
  function startConfettiLoop() {
    if (confettiRunning) return;
    confettiRunning = true;
    var tick = function () {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      confetti = confetti.filter(function (p) { return p.y < window.innerHeight + 20; });
      confetti.forEach(function (p) {
        p.x += p.vx + Math.sin(p.y / 28) * 0.6; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
        ctx.restore();
      });
      if (confetti.length) { rafId = requestAnimationFrame(tick); }
      else { confettiRunning = false; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
    };
    rafId = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && rafId) cancelAnimationFrame(rafId);
    else if (!document.hidden && confetti.length) startConfettiLoop();
  });

  function floatFx(char, x, y) {
    var el = document.createElement('span');
    el.className = /[★✦✧]/.test(char) ? 'fx-star' : 'fx-heart';
    el.textContent = char; el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.fontSize = rand(14, 26) + 'px';
    fxLayer.appendChild(el);
    setTimeout(function () { el.remove(); }, 2500);
  }

  /* ---------- balloons ---------- */
  var BALLOON_COLORS = ['#ff9ec4', '#b79cff', '#ffd76e', '#ff9a5c', '#8fd8ff', '#a8e6a1', '#ffb3d9'];
  function makeBalloons() {
    var wrap = $('balloons'); wrap.innerHTML = '';
    for (var i = 0; i < 12; i++) {
      (function (i) {
        var b = document.createElement('div');
        b.className = 'balloon'; b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0');
        b.setAttribute('aria-label', 'Pop this balloon');
        b.style.background = 'radial-gradient(circle at 32% 30%, #ffffff88, ' + BALLOON_COLORS[i % BALLOON_COLORS.length] + ')';
        b.style.left = (4 + i * 7.6 + rand(-2, 2)) + '%';
        var scale = rand(0.75, 1.25); b.style.transform = 'scale(' + scale + ')';
        b.style.animationDuration = rand(9, 16) + 's';
        b.style.animationDelay = rand(0, 6) + 's';
        var pop = function () {
          var r = b.getBoundingClientRect();
          for (var k = 0; k < 8; k++) floatFx(pick(['💗', '✦', '★', '✿']), r.left + rand(-10, 50), r.top + rand(-10, 40));
          b.remove();
          showToast('Pop! 💗');
          setTimeout(function () { if (celebrated && wrap.childElementCount < 6) makeBalloons(); }, 4000);
        };
        b.addEventListener('click', pop);
        b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pop(); } });
        wrap.appendChild(b);
      })(i);
    }
  }

  /* ---------- birds ---------- */
  function makeBirds() {
    var wrap = $('birds'); wrap.innerHTML = '';
    var birds = ['🕊️', '🐦', '🕊️', '🐤'];
    birds.forEach(function (emoji, i) {
      var b = document.createElement('span');
      b.className = 'bird'; b.textContent = emoji;
      b.style.top = (8 + i * 13 + rand(0, 6)) + '%';
      b.style.animationDuration = rand(18, 28) + 's';
      b.style.animationDelay = (i * 4 + rand(0, 3)) + 's';
      wrap.appendChild(b);
    });
  }

  /* ---------- message reveal ---------- */
  function buildMessageLines() {
    messageLinesEl.innerHTML = '';
    MESSAGE.forEach(function (line) {
      var p = document.createElement('p');
      if (line.cls) p.className = line.cls;
      p.textContent = line.text;
      messageLinesEl.appendChild(p);
    });
  }
  function revealMessage() {
    if (messageStarted) return;
    messageStarted = true;
    buildMessageLines();
    var lines = messageLinesEl.querySelectorAll('p');
    var i = 0;
    var step = function () {
      if (i >= lines.length) {
        messageDone = true;
        readAllBtn.style.display = 'none';
        burst(50, true);
        return;
      }
      lines[i].classList.add('visible');
      lines[i].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      i++;
      messageTimer = setTimeout(step, 2600);
    };
    step();
  }
  function revealAllMessage() {
    clearTimeout(messageTimer);
    buildMessageLines();
    messageLinesEl.querySelectorAll('p').forEach(function (p) { p.classList.add('visible'); });
    messageDone = true;
    readAllBtn.style.display = 'none';
    $('final').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  readAllBtn.addEventListener('click', revealAllMessage);

  /* ---------- cake ---------- */
  var candlesOut = false;
  function blowCandles() {
    if (candlesOut) return;
    candlesOut = true;
    $('cake').classList.add('out');
    $('wish-granted').hidden = false;
    $('blow-btn').textContent = 'Candles out ✨';
    for (var k = 0; k < 10; k++) floatFx(pick(['✨', '💗', '★']), rand(window.innerWidth * 0.3, window.innerWidth * 0.7), rand(window.innerHeight * 0.3, window.innerHeight * 0.6));
    burst(40, false);
    showToast('May all your wishes come true! ✨');
  }
  $('cake').addEventListener('click', blowCandles);
  $('cake').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blowCandles(); } });
  $('blow-btn').addEventListener('click', blowCandles);

  /* ---------- make a wish ---------- */
  $('wish-btn').addEventListener('click', function () {
    var star = document.createElement('div');
    star.className = 'shooting-star';
    star.style.top = rand(12, 30) + '%'; star.style.right = '6%';
    document.body.appendChild(star);
    setTimeout(function () { star.remove(); }, 1200);
    var wt = $('wish-text');
    wt.hidden = false;
    burst(36, true);
    for (var k = 0; k < 6; k++) floatFx(pick(['💗', '✨', '★']), rand(window.innerWidth * 0.25, window.innerWidth * 0.75), rand(120, 320));
  });

  /* ---------- replay ---------- */
  $('replay-btn').addEventListener('click', function () {
    candlesOut = false; messageStarted = false; messageDone = false;
    clearTimeout(messageTimer);
    $('cake').classList.remove('out');
    $('wish-granted').hidden = true; $('wish-text').hidden = true;
    $('blow-btn').textContent = 'Blow out the candles 🕯️';
    readAllBtn.style.display = '';
    messageLinesEl.innerHTML = '';
    photoReveal.classList.remove('revealed');
    setTimeout(function () { photoReveal.classList.add('revealed'); }, 400);
    makeBalloons(); makeBirds(); burst(90, true);
    setTimeout(revealMessage, 1800);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- music: try the mp3 first, fall back to a soft WebAudio Happy Birthday ---------- */
  var audio = $('birthday-audio'), musicOn = false, audioCtx = null, musicTimer = null;
  var MELODY = [[523, .4], [523, .4], [587, .8], [523, .8], [698, .8], [659, 1.6], [523, .4], [523, .4], [587, .8], [523, .8], [784, .8], [698, 1.6]];
  function playNote(freq, dur, when) {
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.12, when + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(when); o.stop(when + dur + 0.1);
  }
  function playWebAudioMelody() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    var t = audioCtx.currentTime + 0.1;
    MELODY.forEach(function (n) { playNote(n[0], n[1], t); t += n[1] * 0.9; });
    musicTimer = setTimeout(function () { if (musicOn) playWebAudioMelody(); }, (t - audioCtx.currentTime + 2) * 1000);
  }
  function stopWebAudio() { clearTimeout(musicTimer); if (audioCtx) audioCtx.suspend(); }
  function setMusic(on) {
    musicOn = on;
    var btn = $('music-toggle');
    btn.classList.toggle('playing', on);
    btn.setAttribute('aria-pressed', String(on));
    $('music-label').textContent = on ? 'Music on' : 'Music off';
    if (on) {
      audio.play().then(function () { /* mp3 is playing */ }).catch(function () {
        /* No mp3 (or autoplay blocked) — soft built-in melody instead. */
        playWebAudioMelody();
      });
    } else {
      audio.pause(); stopWebAudio();
    }
  }
  $('music-toggle').addEventListener('click', function () { setMusic(!musicOn); });
  audio.addEventListener('error', function () { if (musicOn) playWebAudioMelody(); });

  /* ---------- THE main sequence ---------- */
  birthdayBtn.addEventListener('click', function () {
    if (celebrated) return;
    celebrated = true;

    /* Satisfying click feedback + music starts only after this interaction. */
    birthdayBtn.style.transform = 'scale(.94)';
    setMusic(true);

    burst(110, true);
    makeBalloons(); makeBirds();

    /* Gentle golden glitter rain for a few seconds. */
    var glitterCount = 0;
    var glitter = setInterval(function () {
      burst(14, true);
      if (++glitterCount > 5) clearInterval(glitter);
    }, 700);

    setTimeout(function () {
      welcome.hidden = true;
      celebration.hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.querySelector('.gift-veil') && null;
      burst(70, true);
      /* Photo reveal */
      setTimeout(function () { photoReveal.classList.add('revealed'); }, 500);
      /* Message begins after the photo has had its moment */
      setTimeout(revealMessage, 2200);
    }, 650);
  });

  /* Photo fallback: if suru.jpg is missing, the CSS fallback monogram shows. */
  ['photo-teaser-img', 'photo-main-img'].forEach(function (id) {
    var img = $(id);
    img.addEventListener('error', function () { img.classList.add('img-missing'); });
    if (img.complete && img.naturalWidth === 0) img.classList.add('img-missing');
  });
})();
