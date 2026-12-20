/* =========================================================
   ✏️  CONFIGURACIÓN — EDITA SOLO ESTA PARTE
   ========================================================= */
const CONFIG = {
  nombre: 'Paula',
  edad: 6,

  // Fecha y hora de la fiesta (formato: AAAA-MM-DDTHH:MM)
  fechaHora: '2027-01-23T16:00',
  horaFin: '20:00',                       // solo para el calendario
  fechaLimiteConfirmacion: '16 de enero',

  // Lugar
  lugar: 'Quinta M&D',
  direccion: 'Areguá, Paraguay',
  // Lo que se buscará en Google Maps (dirección o "lat,lng")
  mapaBusqueda: 'Quinta M&D, Areguá, Paraguay',
  // Mapa embebido copiado de Google Maps (Compartir → Insertar un mapa). Si se deja '', se usa mapaBusqueda
  mapaEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1200!2d-57.375726!3d-25.323791!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x945db30075042189%3A0xc5ae272adbf35bc6!2sQuinta%20M%26D!5e1!3m2!1ses-419!2sus!4v1797723545194!5m2!1ses-419!2sus',

  dressCode: 'Negro, blanco o morado',

  // WhatsApp: número con código de país, SIN +, espacios ni guiones
  // ⚠️ PRUEBA: número de Melissa. El de confirmaciones real es 595991627505
  whatsapp: '595981172777',

  firma: 'La familia de Paula',

  // Música (se usa la primera opción que tenga valor):
  // 1) youtube: el ID o el link completo de un video de YouTube.
  //    Ej. 'https://www.youtube.com/watch?v=XXXXXXXXXXX' o solo 'XXXXXXXXXXX'
  //    youtubeInicio: segundo desde el que empieza la canción (0 = desde el inicio)
  youtube: 'https://www.youtube.com/watch?v=BqzsNrpX6EQ', // Dance Dance Dance Merlina – F4ST (oficial)
  youtubeInicio: 0,
  // 2) musicaUrl: un mp3 propio junto a index.html, ej. 'musica.mp3'
  // 3) Si ambos quedan en '', suena el vals gótico original incluido.
  musicaUrl: ''
};

/* =========================================================
   Utilidades
   ========================================================= */
const $ = (sel) => document.querySelector(sel);
const fiesta = new Date(CONFIG.fechaHora);

const fechaLarga = fiesta.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const horaTexto = fiesta.toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit', hour12: true });
const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* =========================================================
   Rellenar textos
   ========================================================= */
$('#txt-fecha').textContent = capitalizar(fechaLarga);
$('#txt-hora').textContent = horaTexto;
$('#txt-lugar').textContent = CONFIG.lugar;
$('#txt-direccion').textContent = CONFIG.direccion;
$('#txt-dress').textContent = CONFIG.dressCode;
$('#txt-limite').textContent = CONFIG.fechaLimiteConfirmacion;
$('#txt-firma').textContent = CONFIG.firma;

/* Mapa */
const q = encodeURIComponent(CONFIG.mapaBusqueda);
$('#mapFrame').src = CONFIG.mapaEmbed || `https://maps.google.com/maps?q=${q}&z=16&output=embed`;
$('#directionsBtn').href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;

/* Calendario de Google */
(function calendario() {
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const fin = new Date(fiesta);
  const [h, m] = CONFIG.horaFin.split(':').map(Number);
  fin.setHours(h, m);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Cumpleaños de ${CONFIG.nombre} 🖤`,
    dates: `${fmt(fiesta)}/${fmt(fin)}`,
    details: `${CONFIG.nombre} cumple ${CONFIG.edad} años. Vestimenta: ${CONFIG.dressCode}.`,
    location: `${CONFIG.lugar}, ${CONFIG.direccion}`
  });
  $('#calendarBtn').href = `https://calendar.google.com/calendar/render?${params}`;
})();

/* =========================================================
   Contador regresivo
   ========================================================= */
const cd = { d: $('#cd-days'), h: $('#cd-hours'), m: $('#cd-min'), s: $('#cd-sec') };
function tick() {
  const diff = fiesta - new Date();
  if (diff <= 0) {
    $('#countdown').hidden = true;
    $('#countdown-done').hidden = false;
    clearInterval(timer);
    return;
  }
  const two = (n) => String(n).padStart(2, '0');
  cd.d.textContent = two(Math.floor(diff / 864e5));
  cd.h.textContent = two(Math.floor(diff / 36e5) % 24);
  cd.m.textContent = two(Math.floor(diff / 6e4) % 60);
  cd.s.textContent = two(Math.floor(diff / 1e3) % 60);
}
const timer = setInterval(tick, 1000);
tick();

/* =========================================================
   Confirmación por WhatsApp
   ========================================================= */
const form = $('#rsvpForm');
form.addEventListener('change', () => {
  const asiste = form.attend.value === 'si';
  $('#guestsField').style.display = asiste ? '' : 'none';
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = $('#rsvpName').value.trim();
  if (!nombre) {
    $('#rsvpError').hidden = false;
    $('#rsvpName').focus();
    return;
  }
  $('#rsvpError').hidden = true;

  const asiste = form.attend.value === 'si';
  const personas = $('#rsvpGuests').value;
  const mensaje = $('#rsvpMsg').value.trim();

  let texto = asiste
    ? `🖤 ¡Hola! Soy *${nombre}* y confirmo mi asistencia al cumpleaños de ${CONFIG.nombre} 🕷️\n👥 Asistentes: *${personas}*`
    : `🥀 ¡Hola! Soy *${nombre}*. Lamentablemente no podré asistir al cumpleaños de ${CONFIG.nombre}.`;
  if (mensaje) texto += `\n💌 Mensaje: ${mensaje}`;

  // Se usa api.whatsapp.com (no wa.me): la redirección de wa.me rompe los emojis (llegan como �)
  window.open(`https://api.whatsapp.com/send?phone=${CONFIG.whatsapp}&text=${encodeURIComponent(texto)}`, '_blank');
});

/* =========================================================
   Murciélagos
   ========================================================= */
const batSVG = '<svg viewBox="0 0 64 32"><path fill="#000" d="M32 12c-2-4-4-5-4-5s1 3 0 5c-3-2-9-8-18-7 3 2 4 6 4 6s-6-2-14 1c6 2 9 6 9 6s5-3 10 0c2 1 4 3 6 6l3-4 1 3 1-3 3 4c2-3 4-5 6-6 5-3 10 0 10 0s3-4 9-6c-8-3-14-1-14-1s1-4 4-6c-9-1-15 5-18 7-1-2 0-5 0-5s-2 1-4 5z"/></svg>';
function soltarMurcielago() {
  const b = document.createElement('div');
  b.className = 'bat';
  b.innerHTML = batSVG;
  b.style.top = `${5 + Math.random() * 60}vh`;
  const dur = 7 + Math.random() * 6;
  b.style.animationDuration = `${dur}s`;
  b.style.scale = (0.6 + Math.random() * 0.7).toFixed(2);
  $('#bats').appendChild(b);
  setTimeout(() => b.remove(), dur * 1000);
}
setInterval(() => { if (!document.hidden) soltarMurcielago(); }, 3500);

/* =========================================================
   Aparición al hacer scroll
   ========================================================= */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.section:not(.hero), .footer').forEach((el) => { el.classList.add('reveal'); io.observe(el); });

/* =========================================================
   Música
   - Con CONFIG.musicaUrl: reproduce tu archivo mp3.
   - Sin ella: vals gótico ORIGINAL generado con Web Audio
     (clavecín + bajo pizzicato), sin archivos externos.
   ========================================================= */
const musicBtn = $('#musicBtn');
let musicaActiva = false;

const Vals = (() => {
  let ctx, master, timerId, nextTime = 0, idx = 0, loopStart = 0;
  const BPM = 138, BEAT = 60 / BPM, BAR = 3;
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  // Acordes [bajo, [acorde]]
  const Dm = [50, [62, 65, 69]], Gm = [43, [62, 67, 70]], A7 = [45, [61, 64, 67]],
        Bb = [46, [62, 65, 70]], A = [45, [61, 64, 69]];
  const progresion = [Dm, Dm, Gm, A7, Dm, Bb, Gm, A, Dm, Dm, Gm, Gm, Bb, A7, Dm, A];
  // Melodía [nota, duración en tiempos] por compás (re menor, original)
  const melodia = [
    [[69,1],[74,1],[77,1]], [[76,2],[74,1]], [[70,1],[74,1],[79,1]], [[77,1],[76,1],[73,1]],
    [[74,2],[69,1]],        [[77,1],[74,1],[70,1]], [[67,1],[70,1],[74,1]], [[76,3]],
    [[81,1],[77,1],[74,1]], [[81,1],[79,1],[77,1]], [[79,1],[74,1],[70,1]], [[79,2],[77,1]],
    [[77,1],[74,1],[70,1]], [[76,1],[73,1],[69,1]], [[74,3]],               [[69,1],[73,1],[76,1]]
  ];

  // Lista de eventos: { beat, nota, dur, tipo }
  const eventos = [];
  progresion.forEach(([bajo, acorde], c) => {
    const base = c * BAR;
    eventos.push({ beat: base, nota: bajo, dur: 1.4, tipo: 'bajo' });
    acorde.forEach((n) => {
      eventos.push({ beat: base + 1, nota: n, dur: 0.4, tipo: 'acorde' });
      eventos.push({ beat: base + 2, nota: n, dur: 0.4, tipo: 'acorde' });
    });
    let t = base;
    melodia[c].forEach(([n, d]) => { eventos.push({ beat: t, nota: n, dur: d, tipo: 'melodia' }); t += d; });
  });
  eventos.sort((a, b) => a.beat - b.beat);
  const LOOP = progresion.length * BAR;

  function voz(ev, when) {
    const dur = ev.dur * BEAT;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';

    if (ev.tipo === 'melodia') {
      o.type = 'sawtooth'; f.frequency.value = 2600; f.Q.value = 2;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.22, when + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(dur * 0.95, 0.35));
    } else if (ev.tipo === 'acorde') {
      o.type = 'triangle'; f.frequency.value = 1800;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.07, when + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    } else {
      o.type = 'triangle'; f.frequency.value = 600;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.35, when + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    }
    o.frequency.value = midi(ev.nota);
    o.connect(f).connect(g).connect(master);
    o.start(when);
    o.stop(when + dur + 0.6);
  }

  function scheduler() {
    while (true) {
      const ev = eventos[idx];
      const when = loopStart + ev.beat * BEAT;
      if (when > ctx.currentTime + 0.15) break;
      voz(ev, when);
      idx++;
      if (idx >= eventos.length) { idx = 0; loopStart += LOOP * BEAT; }
    }
  }

  return {
    play() {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = 0.35;
        // pequeña reverberación con delay para ambiente
        const delay = ctx.createDelay(); delay.delayTime.value = 0.28;
        const fb = ctx.createGain(); fb.gain.value = 0.28;
        master.connect(ctx.destination);
        master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(ctx.destination);
        loopStart = ctx.currentTime + 0.1;
      }
      ctx.resume();
      clearInterval(timerId);
      timerId = setInterval(scheduler, 25);
    },
    pause() {
      clearInterval(timerId);
      if (ctx) ctx.suspend();
    }
  };
})();

const audio = $('#bgAudio');
if (CONFIG.musicaUrl) audio.src = CONFIG.musicaUrl;

/* --- YouTube --- */
const ytId = (() => {
  const v = (CONFIG.youtube || '').trim();
  const m = v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : '');
})();
let fuente = ytId ? 'youtube' : (CONFIG.musicaUrl ? 'mp3' : 'vals');
let ytPlayer = null, ytListo = false, ytPendiente = false;

if (fuente === 'youtube') {
  $('#musicaSection').hidden = false;
  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new YT.Player('ytPlayer', {
      videoId: ytId,
      playerVars: {
        start: CONFIG.youtubeInicio || 0, loop: 1, playlist: ytId,
        playsinline: 1, rel: 0, modestbranding: 1
      },
      events: {
        onReady: () => {
          ytListo = true;
          ytPlayer.setVolume(70);
          if (ytPendiente) ytPlayer.playVideo();
        },
        onStateChange: (e) => {
          // Mantener el botón flotante sincronizado si tocan el video directamente
          if (e.data === YT.PlayerState.PLAYING) { musicaActiva = true; musicBtn.classList.add('playing'); }
          if (e.data === YT.PlayerState.PAUSED) { if (musicaActiva !== 'auto') musicaActiva = false; musicBtn.classList.remove('playing'); }
        },
        onError: () => {
          // Video no disponible o sin permiso para insertarse: usar el vals incluido
          $('#musicaSection').hidden = true;
          const sonaba = musicaActiva || ytPendiente;
          fuente = CONFIG.musicaUrl ? 'mp3' : 'vals';
          if (sonaba) playMusic();
        }
      }
    });
  };
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = () => {
    // Sin conexión a YouTube: usar el vals incluido
    $('#musicaSection').hidden = true;
    fuente = CONFIG.musicaUrl ? 'mp3' : 'vals';
    if (ytPendiente) playMusic();
  };
  document.head.appendChild(s);
}

function playMusic() {
  if (fuente === 'youtube') {
    if (ytListo) ytPlayer.playVideo(); else ytPendiente = true;
  } else if (fuente === 'mp3') {
    audio.volume = 0.6;
    audio.play().catch(() => {});
  } else {
    Vals.play();
  }
  musicaActiva = true;
  musicBtn.classList.add('playing');
}
function pauseMusic() {
  if (fuente === 'youtube') { ytPendiente = false; if (ytListo) ytPlayer.pauseVideo(); }
  else if (fuente === 'mp3') audio.pause();
  else Vals.pause();
  musicaActiva = false;
  musicBtn.classList.remove('playing');
}
musicBtn.addEventListener('click', () => (musicaActiva ? pauseMusic() : playMusic()));

/* Pausar si la pestaña se oculta */
document.addEventListener('visibilitychange', () => {
  if (document.hidden && musicaActiva) { pauseMusic(); musicaActiva = 'auto'; musicBtn.classList.remove('playing'); }
  else if (!document.hidden && musicaActiva === 'auto') { playMusic(); }
});

/* =========================================================
   Abrir invitación (el clic permite iniciar el audio)
   ========================================================= */
document.body.classList.add('locked');
$('#openBtn').addEventListener('click', () => {
  $('#intro').classList.add('hidden');
  document.body.classList.remove('locked');
  playMusic();
  for (let i = 0; i < 3; i++) setTimeout(soltarMurcielago, i * 400);
});
