/**
 * EL MOTOR — toda la coreografía de la web.
 * Lenis (scroll) + GSAP/ScrollTrigger/SplitText (escena) + WebAudio (vinilo).
 *
 * Principios:
 * - Solo transform y opacity. El apilado de paneles e Historia usan
 *   position:sticky (CSS) y aquí solo se acentúan: cero pin-spacers
 *   salvo la esencia (un único pin por página).
 * - prefers-reduced-motion ⇒ documento estático digno: sin pins,
 *   revelados como fundidos instantáneos.
 * - View Transitions ⇒ todo se desmonta en astro:before-swap.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(pointer: fine)').matches;

let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
let splits: SplitText[] = [];
let limpiezas: Array<() => void> = [];

/* ============================================================
 * SCROLL — Lenis al ticker de GSAP
 * ========================================================== */
function bootScroll() {
  if (reduced()) return;
  lenis = new Lenis({ lerp: 0.105, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  limpiezas.push(() => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  });

  /* anclas internas con suavidad */
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis?.scrollTo(el as HTMLElement, { offset: -24 });
    });
  });
}

/* ============================================================
 * PRELOADER — «Nada / ocurre / por / accidente.»
 * Solo en la primera visita de la sesión. Nunca > 1.6 s.
 * ========================================================== */
function preloader(): Promise<void> {
  const node = document.querySelector<HTMLElement>('[data-preloader]');
  if (!node) return Promise.resolve();

  let visto = false;
  try {
    visto = sessionStorage.getItem('jj-visto') === '1';
  } catch {}

  if (visto || reduced()) {
    node.remove();
    return Promise.resolve();
  }

  try {
    sessionStorage.setItem('jj-visto', '1');
  } catch {}

  document.documentElement.classList.add('sin-scroll');
  const palabras = node.querySelectorAll('[data-pre-palabra]');

  return new Promise((resolve) => {
    gsap
      .timeline({
        onComplete: () => {
          node.remove();
          document.documentElement.classList.remove('sin-scroll');
          resolve();
        },
      })
      .fromTo(
        palabras,
        { autoAlpha: 0, yPercent: 60 },
        { autoAlpha: 1, yPercent: 0, duration: 0.34, stagger: 0.16, ease: 'power3.out' },
        0.1
      )
      .to(palabras, { autoAlpha: 0, yPercent: -40, duration: 0.3, stagger: 0.04, ease: 'power2.in' }, '+=0.32')
      .to(node, { yPercent: -100, duration: 0.55, ease: 'power4.inOut' }, '<0.1');
  });
}

/* ============================================================
 * EL LIENZO — el fondo recorre tonos con el scroll.
 * Geometría viva (rects), inmune a pins. Corre también en
 * reduced-motion: es color, no movimiento (el CSS decide si
 * transiciona). Publica el tono en <html data-fondo> para que
 * nav y cursor se adapten.
 * ========================================================== */
function lienzo() {
  const capa = document.getElementById('fondo');
  if (!capa) return;
  const secciones = Array.from(document.querySelectorAll<HTMLElement>('[data-bg]'));
  if (!secciones.length) return;

  const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const paleta: Record<string, string> = {
    blanco: css('--blanco'),
    crema: css('--crema'),
    arena: css('--arena'),
    tinta: css('--tinta-fondo'),
  };
  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

  let actual = '';
  let raf = 0;

  const aplica = () => {
    raf = 0;
    const linea = innerHeight * 0.62;
    let clave = secciones[0]!.dataset.bg!;
    for (const s of secciones) {
      if (s.getBoundingClientRect().top <= linea) clave = s.dataset.bg!;
      else break;
    }
    if (clave !== actual) {
      actual = clave;
      capa.style.backgroundColor = paleta[clave] ?? paleta.blanco!;
      document.documentElement.dataset.fondo = clave;
      if (themeMeta) themeMeta.content = clave === 'tinta' ? '#27221c' : '#fbfaf8';
    }
  };

  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(aplica);
  };

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  aplica();

  limpiezas.push(() => {
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
    if (raf) cancelAnimationFrame(raf);
    delete document.documentElement.dataset.fondo;
  });
}

/* ============================================================
 * CURSOR — punto firme, aro que respira
 * ========================================================== */
function cursor() {
  if (!finePointer() || reduced()) return;
  const punto = document.querySelector<HTMLElement>('.cursor-punto');
  const aro = document.querySelector<HTMLElement>('.cursor-aro');
  if (!punto || !aro) return;

  document.documentElement.classList.add('has-cursor');

  const setP = { x: gsap.quickSetter(punto, 'x', 'px'), y: gsap.quickSetter(punto, 'y', 'px') };
  const aX = gsap.quickTo(aro, 'x', { duration: 0.42, ease: 'power3' });
  const aY = gsap.quickTo(aro, 'y', { duration: 0.42, ease: 'power3' });

  const move = (e: PointerEvent) => {
    setP.x(e.clientX);
    setP.y(e.clientY);
    aX(e.clientX);
    aY(e.clientY);
  };
  const over = (e: Event) => {
    const t = e.target as HTMLElement;
    const modo = t.closest('input, textarea')
      ? 'texto'
      : t.closest('a, button, [role="button"], label, .fila')
        ? 'accion'
        : '';
    document.documentElement.dataset.cursor = modo;
  };

  addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerover', over);
  limpiezas.push(() => {
    removeEventListener('pointermove', move);
    document.removeEventListener('pointerover', over);
    document.documentElement.classList.remove('has-cursor');
    delete document.documentElement.dataset.cursor;
  });
}

/* ============================================================
 * NAV — se esconde al bajar, vuelve al subir
 * ========================================================== */
function nav() {
  const barra = document.querySelector<HTMLElement>('[data-nav]');
  if (!barra) return;
  const onScroll = () => {
    barra.dataset.lejos = String(window.scrollY > 50);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  limpiezas.push(() => removeEventListener('scroll', onScroll));
}

/* ============================================================
 * MENÚ — overlay como pieza: cortina de tinta + índice
 * ========================================================== */
function menu() {
  const overlay = document.querySelector<HTMLElement>('[data-menu]');
  const abrir = document.querySelector<HTMLButtonElement>('[data-menu-abrir]');
  if (!overlay || !abrir) return;

  const items = overlay.querySelectorAll('[data-menu-item]');
  const pie = overlay.querySelector('[data-menu-pie]');
  let abierto = false;
  let tl: gsap.core.Timeline | null = null;

  const siblings = () =>
    [...document.body.children].filter(
      (el): el is HTMLElement => el !== overlay && el instanceof HTMLElement && el.tagName !== 'SCRIPT'
    );

  const abre = () => {
    abierto = true;
    abrir.setAttribute('aria-expanded', 'true');
    overlay.dataset.abierto = 'true';
    lenis?.stop();
    document.documentElement.classList.add('sin-scroll');
    siblings().forEach((el) => {
      if (!el.inert) {
        el.inert = true;
        el.dataset.menuInerte = '1';
      }
    });
    tl?.kill();
    if (reduced()) {
      gsap.set(overlay, { clipPath: 'inset(0 0 0% 0)' });
      gsap.set([items, pie], { autoAlpha: 1, yPercent: 0 });
    } else {
      tl = gsap
        .timeline()
        .fromTo(overlay, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.62, ease: 'power4.inOut' })
        .fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.055, ease: 'power4.out' }, '-=0.18')
        .fromTo(pie, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, '-=0.3');
    }
    (overlay.querySelector('a, button') as HTMLElement)?.focus({ preventScroll: true });
  };

  const cierra = () => {
    abierto = false;
    abrir.setAttribute('aria-expanded', 'false');
    siblings().forEach((el) => {
      if (el.dataset.menuInerte) {
        el.inert = false;
        delete el.dataset.menuInerte;
      }
    });
    const fin = () => {
      overlay.dataset.abierto = 'false';
      lenis?.start();
      document.documentElement.classList.remove('sin-scroll');
    };
    tl?.kill();
    if (reduced()) {
      fin();
    } else {
      tl = gsap
        .timeline({ onComplete: fin })
        .to(items, { yPercent: -110, duration: 0.3, stagger: 0.03, ease: 'power2.in' })
        .to(overlay, { clipPath: 'inset(0 0 100% 0)', duration: 0.5, ease: 'power4.inOut' }, '-=0.1');
    }
    abrir.focus({ preventScroll: true });
  };

  abrir.addEventListener('click', () => (abierto ? cierra() : abre()));
  overlay.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('a') || t.closest('[data-menu-cerrar]')) cierra();
  });

  const teclas = (e: KeyboardEvent) => {
    if (!abierto) return;
    if (e.key === 'Escape') return cierra();
    if (e.key === 'Tab') {
      const focos = [...overlay.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
      if (!focos.length) return;
      const primero = focos[0]!;
      const ultimo = focos[focos.length - 1]!;
      if (e.shiftKey && document.activeElement === primero) {
        ultimo.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        primero.focus();
        e.preventDefault();
      }
    }
  };
  document.addEventListener('keydown', teclas);
  limpiezas.push(() => document.removeEventListener('keydown', teclas));
}

/* ============================================================
 * REVELADOS
 * ========================================================== */
/* [data-split]: líneas que suben desde su máscara, una vez */
function splitIn(scopeReady: Promise<void>) {
  const objetivos = gsap.utils.toArray<HTMLElement>('[data-split]');
  if (!objetivos.length) return;

  if (reduced()) {
    objetivos.forEach((el) => el.classList.add('split-listo'));
    return;
  }

  objetivos.forEach((el) => {
    const esHeroAria = el.hasAttribute('data-split-hero');
    const s = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'linea-split', aria: esHeroAria ? 'none' : 'auto' });
    splits.push(s);
    el.classList.add('split-listo');
    const esHero = el.hasAttribute('data-split-hero');
    const anim = () =>
      gsap.fromTo(
        s.lines,
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: esHero ? 1.15 : 0.9,
          stagger: esHero ? 0.085 : 0.07,
          ease: 'power4.out',
          delay: esHero ? 0.05 : 0,
        }
      );

    if (esHero) {
      gsap.set(s.lines, { yPercent: 112 });
      scopeReady.then(anim);
    } else {
      gsap.set(s.lines, { yPercent: 112 });
      ScrollTrigger.create({ trigger: el, start: 'top 86%', once: true, onEnter: anim });
    }
  });
}

/* .reveal: fundido suave para piezas sin coreografía */
function reveals() {
  const items = document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)');
  if (!items.length) return;
  if (reduced()) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  document.querySelectorAll<HTMLElement>('[data-reveal-grupo]').forEach((grupo) => {
    grupo.querySelectorAll<HTMLElement>(':scope .reveal').forEach((hijo, i) => {
      hijo.style.setProperty('--reveal-delay', `${Math.min(i * 80, 480)}ms`);
    });
  });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          (e.target as HTMLElement).classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px' }
  );

  /* lo que ya está a la vista no espera a ningún umbral: se asienta ya */
  requestAnimationFrame(() => {
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.98) {
        el.classList.add('is-in');
      } else {
        io.observe(el);
      }
    });
  });
  limpiezas.push(() => io.disconnect());
}

/* ============================================================
 * PALABRAS QUE SE CONSTRUYEN — [data-words]: el párrafo se
 * enciende palabra a palabra con el scroll, sutil.
 * ========================================================== */
function wordsBuild() {
  document.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
    const split = new SplitText(el, { type: 'words', wordsClass: 'sw', aria: 'none' });
    splits.push(split);
    el.classList.add('split-listo');
    gsap.to(split.words, {
      opacity: 1,
      stagger: 0.045,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 84%', end: 'top 26%', scrub: true },
    });
  });
}

/* ============================================================
 * LA ESENCIA — palabra a palabra, ancladas al scroll (único pin)
 * ========================================================== */
function esencia() {
  const zona = document.querySelector<HTMLElement>('[data-esencia]');
  if (!zona || reduced()) return;
  const palabras = zona.querySelectorAll<HTMLElement>('[data-esencia-palabra]');
  if (!palabras.length) return;

  gsap.set(palabras, { autoAlpha: 0.06, yPercent: 24, scale: 0.97 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: zona,
      start: 'top top',
      end: () => `+=${palabras.length * innerHeight * 0.46}`,
      pin: true,
      scrub: 0.6,
    },
  });

  palabras.forEach((p, i) => {
    tl.to(p, { autoAlpha: 1, yPercent: 0, scale: 1, duration: 0.5, ease: 'power3.out' }, i * 0.34);
  });

  /* el apoyo llega cuando la frase ya se ha asentado */
  const apoyo = zona.querySelector('[data-esencia-apoyo]');
  if (apoyo) {
    gsap.set(apoyo, { autoAlpha: 0, y: 26 });
    tl.to(apoyo, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, palabras.length * 0.34 + 0.15);
  }
  /* respiro final con todo asentado */
  tl.to({}, { duration: 0.5 });
}

/* ============================================================
 * LA PRUEBA — las tarjetas, ya desplegadas, viajan en horizontal
 * conducidas por el scroll vertical (pin + scrub). Dentro del
 * raíl, efectos sutiles por tarjeta via containerAnimation:
 * la foto deriva, la tarjeta se asienta al entrar.
 * Táctil / reduced / sin JS: raíl nativo con snap.
 * ========================================================== */
function prueba() {
  const zona = document.querySelector<HTMLElement>('[data-prueba]');
  if (!zona) return;
  const pista = zona.querySelector<HTMLElement>('[data-pista]');
  if (!pista) return;
  if (reduced() || !finePointer() || innerWidth < 920) return; // el raíl nativo manda

  zona.classList.add('is-horizontal');
  const paso = zona.querySelector<HTMLElement>('[data-prueba-paso]');
  const tarjetas = Array.from(zona.querySelectorAll<HTMLElement>('[data-tarjeta]'));

  const recorrido = () => Math.max(0, pista.scrollWidth - innerWidth);

  const viaje = gsap.to(pista, {
    x: () => -recorrido(),
    ease: 'none',
    scrollTrigger: {
      trigger: zona,
      start: 'top top',
      end: () => `+=${recorrido()}`,
      pin: true,
      scrub: 0.65,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        zona.style.setProperty('--p', self.progress.toFixed(4));
        if (paso) {
          const n = Math.min(tarjetas.length, 1 + Math.round(self.progress * (tarjetas.length - 1)));
          paso.textContent = String(n).padStart(2, '0');
        }
      },
    },
  });

  tarjetas.forEach((t, i) => {
    const foto = t.querySelector('img');
    if (foto) {
      /* la foto deriva dentro de su marco mientras la tarjeta cruza */
      gsap.fromTo(
        foto,
        { xPercent: -6, scale: 1.12 },
        {
          xPercent: 6,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: t,
            containerAnimation: viaje,
            start: 'left right',
            end: 'right left',
            scrub: true,
          },
        }
      );
    }
    /* asentarse al entrar; retirarse al salir (la primera nace asentada) */
    if (i === 0) return;
    gsap.fromTo(
      t,
      { autoAlpha: 0.3, y: 30, scale: 0.97 },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: t,
          containerAnimation: viaje,
          start: 'left 95%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });
}

/* ============================================================
 * HISTORIA — topónimo descomunal con parallax y foto con máscara
 * ========================================================== */
function historia() {
  if (reduced()) return;
  document.querySelectorAll<HTMLElement>('[data-capitulo]').forEach((cap) => {
    const lugar = cap.querySelector('[data-lugar]');
    const foto = cap.querySelector('[data-capitulo-foto]');
    if (lugar) {
      gsap.fromTo(
        lugar,
        { xPercent: 5 },
        {
          xPercent: -5,
          ease: 'none',
          scrollTrigger: { trigger: cap, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );
    }
    if (foto) {
      gsap.fromTo(
        foto,
        { clipPath: 'inset(12% 14% 12% 14% round 10px)', scale: 1.08 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 10px)',
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: cap, start: 'top 80%', end: 'top 22%', scrub: true },
        }
      );
    }
  });
}

/* ============================================================
 * ESCENARIOS — la foto del teatro respira tras la talk en hover
 * ========================================================== */
function talks() {
  const lista = document.querySelector<HTMLElement>('[data-talks]');
  const marco = document.querySelector<HTMLElement>('[data-talk-foto]');
  if (!lista || !marco) return;
  const imgs = marco.querySelectorAll<HTMLElement>('img');
  if (reduced() || !finePointer()) return;

  lista.querySelectorAll<HTMLElement>('[data-talk]').forEach((fila) => {
    fila.addEventListener('pointerenter', () => {
      const objetivo = fila.dataset.talk;
      marco.dataset.activa = objetivo;
      imgs.forEach((im) => {
        gsap.to(im, {
          autoAlpha: im.dataset.img === objetivo ? 1 : 0,
          scale: im.dataset.img === objetivo ? 1 : 1.06,
          duration: 0.55,
          ease: 'power3.out',
        });
      });
      gsap.fromTo(marco, { rotate: gsap.utils.random(-2, 2) }, { rotate: 0, duration: 0.5 });
    });
  });
}

/* ============================================================
 * VINILO — crujido sintetizado en WebAudio. Opt-in siempre.
 * ========================================================== */
function vinilo() {
  const boton = document.querySelector<HTMLButtonElement>('[data-vinilo]');
  if (!boton) return;

  let ctxA: AudioContext | null = null;
  let nodos: { gain: GainNode; src: AudioBufferSourceNode; pops: number } | null = null;

  const enciende = () => {
    ctxA = ctxA ?? new AudioContext();
    const dur = 4;
    const buffer = ctxA.createBuffer(1, ctxA.sampleRate * dur, ctxA.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = (Math.random() * 2 - 1) * 0.32;

    const src = ctxA.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const paso = ctxA.createBiquadFilter();
    paso.type = 'lowpass';
    paso.frequency.value = 1500;
    const gain = ctxA.createGain();
    gain.gain.value = 0.035;
    src.connect(paso).connect(gain).connect(ctxA.destination);
    src.start();

    /* pops ocasionales: el polvo del surco */
    const pops = window.setInterval(() => {
      if (!ctxA) return;
      const g = ctxA.createGain();
      const s = ctxA.createBufferSource();
      const b = ctxA.createBuffer(1, 220, ctxA.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 30);
      s.buffer = b;
      g.gain.value = 0.12;
      s.connect(g).connect(ctxA.destination);
      s.start();
    }, 1400 + Math.random() * 1800);

    nodos = { gain, src, pops };
  };

  const apaga = () => {
    if (!nodos) return;
    nodos.src.stop();
    clearInterval(nodos.pops);
    nodos = null;
  };

  boton.addEventListener('click', () => {
    const activo = boton.getAttribute('aria-pressed') === 'true';
    if (activo) {
      apaga();
    } else {
      enciende();
    }
    boton.setAttribute('aria-pressed', String(!activo));
    boton.textContent = !activo ? boton.dataset.off ?? 'Silenciar' : boton.dataset.on ?? 'Activar';
  });

  limpiezas.push(apaga);
}

/* ============================================================ */
function teardown() {
  ctx?.revert();
  ctx = null;
  splits.forEach((s) => s.revert());
  splits = [];
  ScrollTrigger.getAll().forEach((t) => t.kill());
  limpiezas.forEach((fn) => fn());
  limpiezas = [];
}

async function init() {
  teardown();

  const listo = preloader();

  lienzo(); // el color del lienzo no es opcional: corre también en reduced
  bootScroll();
  cursor();
  nav();
  menu();
  vinilo();
  reveals();

  /* partir líneas ANTES del swap de fuente re-rompe los renglones (CLS):
     la fuente está precargada, así que esta espera es de milisegundos */
  try {
    await document.fonts.ready;
  } catch {}

  ctx = gsap.context(() => {
    splitIn(listo);
    wordsBuild();
    esencia();
    prueba();
    historia();
    talks();
  });

  requestAnimationFrame(() => ScrollTrigger.refresh());
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', teardown);
document.addEventListener('astro:after-swap', () => {
  document.documentElement.classList.add('js');
});
