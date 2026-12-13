// Runs before the site's modules: reworks the menu and repurposes its sections.
// The Works journey becomes About me, the SKILLS title, then the 10 skills; the stellla section is the FAQ, then a Contact section; the footer (links, legal) closes the page.
(() => {
  const $ = (selector) => document.querySelector(selector);

  // The site starts once its page-transition library (Swup, ~38 KB in 7 files) is ready, but this one-page site never
  // uses its transitions. This stand-in lets it start at once without loading Swup; links just load normally.
  window.swup = {
    hooks: { on() {}, off() {}, before() {} },
    use() {},
    navigate(url) {
      location.href = url;
    },
  };
  document.dispatchEvent(new Event('swup:enable'));

  // The site is written in French; English is a dictionary swap (EN below), applied at start and live by the FR/EN button.
  let lang = 'fr';
  try {
    if (localStorage.getItem('lang') === 'en') lang = 'en';
  } catch {}
  const EN = new Map([
    ['À propos', 'About me'],
    ['Compétences', 'Skills'],
    ['À PROPOS', 'ABOUT ME'],
    ...Array.from({ length: 10 }, (_, i) => [`Compétence ${i + 1}`, `Skill ${i + 1}`]),
    ...Array.from({ length: 3 }, (_, i) => [`Question ${i + 1} ?`, `Question ${i + 1}?`]),
    ['Builder Roblox depuis plus de 3 ans, j’ai participé à plusieurs projets et développé des compétences variées dans différents domaines du développement et de la création sur Roblox.', "Roblox builder for over 3 years, I've worked on several projects and built a wide range of skills across many areas of Roblox development and creation."],
    ['Texte provisoire : décris cette compétence.', 'Placeholder text: describe this skill.'],
    ['Réponse provisoire.', 'Placeholder answer.'],
    ['défiler pour explorer →', 'scroll to explore →'],
    ['Je ne me contente pas', "I don't just"],
    ['de construire des mondes.', 'build worlds.'],
    ['Je leur donne vie.', 'I bring them to life.'],
    ['Transformer des idées', 'Turning ideas'],
    ['en mondes inoubliables.', 'into unforgettable worlds.'],
    ['Démarrons votre projet.', "Let's start your project."],
    ['Maps, systèmes et expériences Roblox sur mesure. Présentez-moi votre idée sur Discord, je vous réponds avec une proposition adaptée.', 'Custom Roblox maps, systems and experiences. Tell me about your idea on Discord and I will get back to you with a tailored proposal.'],
    ['Devis sur mesure', 'Custom quote'],
    ['Tarif par projet', 'Per-project pricing'],
    ['Contact direct', 'Direct contact'],
    ['Voir mon profil', 'See my profile'],
    ['Me contacter', 'Contact me'],
    ['Ouvrir un ticket', 'Open a ticket'],
    ['Formulaire de projet', 'Project form'],
    ['Décrivez votre projet, je vous réponds au plus vite.', 'Describe your project, I will get back to you as soon as possible.'],
    ['Votre pseudo', 'Your username'],
    ['Où vous répondre ?', 'Where should I reply?'],
    ['Type de projet', 'Project type'],
    ['Délai souhaité', 'Desired deadline'],
    ['Votre projet', 'Your project'],
    ['Map / environnement', 'Map / environment'],
    ['Système / script', 'System / script'],
    ['Jeu complet', 'Full game'],
    ['Build / modélisation', 'Build / modeling'],
    ['Autre', 'Other'],
    ['ex : 7zDevs', 'e.g. 7zDevs'],
    ['Discord, Roblox ou e-mail', 'Discord, Roblox or e-mail'],
    ['ex : 5 000 Robux, 30 €…', 'e.g. 5,000 Robux, €30…'],
    ['ex : 2 semaines, avant mars…', 'e.g. 2 weeks, before March…'],
    ["Le jeu, le style, ce que vous attendez, des liens d'exemples…", 'The game, the style, what you expect, example links…'],
    ['obligatoire', 'required'],
    ['Annuler', 'Cancel'],
    ['Envoyer le ticket', 'Send the ticket'],
    ['Envoi…', 'Sending…'],
    ['Ticket envoyé ! Je vous réponds rapidement.', 'Ticket sent! I will get back to you soon.'],
    ["L'envoi a échoué. Réessayez, ou écrivez-moi directement sur Discord.", 'Sending failed. Try again, or message me directly on Discord.'],
    ['Confidentialité', 'Privacy Policy'],
    ['Licence', 'License'],
    ['© 2026 7zDevs — Tous droits réservés', '© 2026 7zDevs — All rights reserved'],
    ['Fermer', 'Close'],
    ['Skin Roblox de 7zDevs en 3D', "7zDevs' Roblox skin in 3D"],
    ['Activer ou couper le son', 'Turn sound on or off'],
    ['Ouvrir le menu', 'Open menu'],
    ['Informations légales', 'Legal information'],
  ]);
  const t = (fr) => (lang === 'en' ? EN.get(fr) ?? fr : fr);
  const FR = new Map([...EN].map(([fr, en]) => [en, fr]));
  // Puts every text the page shows into `lang`: once at start (French source), then live on each switch.
  const translatePage = () => {
    document.documentElement.lang = lang;
    const map = lang === 'en' ? EN : FR;
    const swap = (text) => map.get(text.replace(/\s+/g, ' ').trim());
    // Skill and service titles are split into letters by the site (bundle exposes the split as _7zSplit):
    // undo the split, change the text, split again; the site keeps animating the same split object.
    const splits = [...document.querySelectorAll('[data-works_title], [data-service_title]')]
      .map((el) => el._7zSplit).filter((split) => split?.isSplit);
    splits.forEach((split) => split.revert());
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode());) {
      const to = swap(node.nodeValue);
      if (to) node.nodeValue = node.nodeValue.replace(/\S(?:[\s\S]*\S)?/, () => to);
    }
    splits.forEach((split) => split.split());
    // data-original-text: the text the footer's scramble hover settles on.
    document.querySelectorAll('[aria-label], [data-original-text], [placeholder]').forEach((el) => {
      for (const attr of ['aria-label', 'data-original-text', 'placeholder']) {
        const to = el.hasAttribute(attr) && swap(el.getAttribute(attr));
        if (to) el.setAttribute(attr, to);
      }
    });
  };
  // Phones and modest PCs get lighter 3D (lower render resolution); read by the site's bundle and avatar.mjs.
  window.__7zLite = matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;

  // Full-page scrolling: one wheel gesture or one swipe = one category, never more, whatever the gesture length.
  // Categories: Home, About me, Skills, Skill 01-10, Mission, Vision, FAQ, Contact. The site's transition screens
  // (tunnel, spiral, Mission entry) are not stops: their animations play during the glide between two categories.
  const TRANSITIONS = ['works_intro', 'works_outro', 'mission_in', 'vision_out', 'service_in', 'service'];
  const skillStops = new Set();
  let aboutStop = null;
  const stops = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const snaps = [];
    // The site's own GSAP snap is switched off at creation (it fought these glides and, on some phone sizes, swallowed
    // the Vision stop); its values are kept on _7zSnap and used here only as candidate stops.
    window.__7zST?.getAll().forEach((trigger) => {
      const snap = trigger._7zSnap ?? trigger.vars.snap;
      const to = snap?.snapTo ?? snap;
      if (to == null || trigger.end <= trigger.start) return;
      const progress = Array.isArray(to) ? to
        : typeof to === 'number' ? Array.from({ length: Math.round(1 / to) + 1 }, (_, i) => i * to) : [];
      snaps.push({ points: progress.map((p) => trigger.start + p * (trigger.end - trigger.start)) });
    });
    const sections = [...document.querySelectorAll('[data-top_section]')].filter((s) => s.offsetHeight).map((s) => {
      const top = s.getBoundingClientRect().top + scrollY;
      return { name: s.dataset.top_section, top, bottom: top + s.offsetHeight };
    });
    const last = sections.at(-1);
    const sectionAt = (y) => (last && y >= last.bottom - 2 ? 'footer' : sections.findLast((s) => s.top <= y + 2)?.name);
    const points = [0, max, ...snaps.flatMap((snap) => snap.points), ...sections.map((s) => s.top)];
    // Mission and Vision animate in from their section top: when the site gives them a stop of their own (desktop),
    // that later stop shows the finished screen; phones have none, so the section top is used there.
    const PREFER_SNAP = ['mission', 'vision'];
    const snapPoints = snaps.flatMap((snap) => snap.points).map(Math.round);
    const isSnapPoint = (p) => snapPoints.some((q) => Math.abs(q - p) < 2);
    const hasSnapIn = (name) => sections.some((s) => s.name === name && snapPoints.some((q) => q >= s.top - 2 && q < s.bottom - 2));
    const seen = new Set();
    let worksIndex = 0;
    skillStops.clear();
    return points.map(Math.round).filter((p) => p >= 0 && p <= max).sort((a, b) => a - b)
      .filter((p, i, all) => i === 0 || p - all[i - 1] > 40)
      .filter((p) => {
        // The page bottom is always Contact: on phones the FAQ section runs past it, so it must not be taken
        // for a second FAQ stop.
        if (p === Math.round(max)) return true;
        const name = sectionAt(p);
        if (TRANSITIONS.includes(name)) return false;
        if (name === 'works') {
          // About me, then Skill 01-10. The site's second step (COMPÉTENCES title) is not a stop:
          // the title crosses during the glide from About me straight to Skill 01.
          const index = worksIndex++;
          if (index === 0) aboutStop = p;
          if (index === 1) return false;
          if (index >= 2) skillStops.add(p);
          return true;
        }
        if (seen.has(name)) return false; // Mission and Vision each have a second, identical stop
        if (PREFER_SNAP.includes(name) && hasSnapIn(name) && !isSnapPoint(p)) return false;
        seen.add(name);
        return true;
      });
  };
  let moving = false;
  let readyAt = 0;
  let glideId = 0;
  // A gesture made during a glide or its rest is kept (only the latest one) and played as soon as the page is ready,
  // so no gesture is ever lost and none can move more than one category.
  let pending = 0;
  const request = (direction) => {
    if (!moving && performance.now() >= readyAt) step(direction);
    else pending = direction;
  };
  const step = (direction) => {
    const lenis = window.__lenis;
    const list = stops();
    const y = lenis.targetScroll;
    // 12px slack: a glide can settle a few pixels short of its stop, and that stop must still count as reached.
    const target = direction > 0 ? list.find((p) => p > y + 12) : list.findLast((p) => p < y - 12);
    if (target === undefined) return;
    // Longer jumps (across a transition screen) get more time, so its animation plays out instead of flashing by.
    const screens = Math.abs(target - y) / innerHeight;
    // Skill 01 to Skill 10 chain without a rest and with a shorter glide; everywhere else the slow pace stays.
    const isSkill = (p) => [...skillStops].some((s) => Math.abs(s - p) <= 12);
    const betweenSkills = isSkill(y) && isSkill(target);
    // Home -> About me gets 3s: the tunnel and the ABOUT ME title need time to be seen.
    const aboutGlide = aboutStop !== null && Math.abs(target - aboutStop) <= 12 && y < target;
    const duration = betweenSkills ? 1.1 : aboutGlide ? 3 : Math.min(3, 1.6 + 0.45 * Math.max(0, screens - 1));
    moving = true;
    const glide = ++glideId;
    const done = () => {
      // Only this glide may end itself: an earlier glide's fallback timer must not cut the current one short.
      if (!moving || glide !== glideId) return;
      moving = false;
      // A short rest on each category, so its effects can be seen before the next gesture is played.
      const rest = isSkill(target) ? 0 : 500;
      readyAt = performance.now() + rest;
      setTimeout(() => {
        if (!pending || moving || glide !== glideId) return;
        const next = pending;
        pending = 0;
        step(next);
      }, rest);
    };
    setTimeout(done, duration * 1000 + 400); // in case the glide is interrupted and onComplete never fires
    lenis.scrollTo(target, {
      duration,
      // Sine in-out: moves from the first frame (no heavy start) and still settles softly on the category.
      easing: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
      lock: true,
      force: true, // a glide left locked (tab hidden mid-way, interrupted animation) must never block the next one
      onComplete: done,
    });
  };
  let lastWheel = 0;
  let lastWheelSize = 0;
  let swipe = 0;
  let swiped = false;
  window.__7zSnap = ({ deltaX, deltaY, event }) => {
    const lenis = window.__lenis;
    // Intro running, menu open, or a panel that scrolls itself (legal text): leave the gesture alone.
    if (!lenis || lenis.isStopped || document.body.style.overflow === 'hidden') return true;
    if (event.composedPath().some((el) => el.hasAttribute?.('data-lenis-prevent'))) return true;
    if (event.type === 'touchstart') {
      swipe = 0;
      swiped = false;
      return false; // no preventDefault: taps and links must still work
    }
    if (event.type === 'touchend') return false;
    if (Math.abs(deltaX) > Math.abs(deltaY)) return true;
    if (event.cancelable) event.preventDefault();
    const now = performance.now();
    if (event.type === 'wheel') {
      // One gesture = one category. A gesture starts after a pause in the wheel events, or with a sudden jump in
      // speed (a new trackpad swipe while the previous one's inertia is still fading). A held trackpad swipe, its
      // inertia and a long spin of the wheel keep an even or falling speed, so they never chain categories.
      const size = Math.abs(deltaY);
      // The jump only counts out of a fading inertia tail (tiny deltas): mouse wheels, even spun fast with uneven
      // deltas, never go that low, so they rely on the pause alone.
      const fresh = now - lastWheel > 250 || (lastWheelSize < 12 && size > 20 && size > lastWheelSize * 2.5);
      lastWheel = now;
      lastWheelSize = size;
      if (fresh) request(Math.sign(deltaY));
    } else {
      swipe += deltaY;
      if (!swiped && Math.abs(swipe) > 35) {
        swiped = true;
        request(Math.sign(swipe));
      }
    }
    return false;
  };
  const MENU = [['À propos', 'about'], ['Compétences', 'skills'], ['FAQ', 'faq'], ['Contact', 'contact']];

  // Replace the placeholders here with the real skills.
  const SKILLS = Array.from({ length: 10 }, (_, index) => ({
    title: `Compétence ${index + 1}`,
    subtitle: 'Texte provisoire : décris cette compétence.',
    tags: ['Tag 1', 'Tag 2', 'Tag 3'],
  }));
  const pad = (n) => String(n).padStart(2, '0');

  // Sound is on by default; a visitor who muted it with the top-right button keeps that choice.
  if (localStorage.getItem('sound-muted') === null) localStorage.setItem('sound-muted', 'false');
  // iPhone: the site's Web Audio music is silenced by the ringer switch unless the page declares itself a media player.
  if (navigator.audioSession) navigator.audioSession.type = 'playback';

  // Liquid Glass: each header pill bends its backdrop near its rounded edges (lens refraction + slight RGB split).
  // Only Chromium applies SVG filters to backdrop-filter; other browsers keep the plain blur from style.css.
  const GLASS = [['.Header__logo', 'lg-logo'], ['.Header__nav', 'lg-nav'], ['.SoundToggle__button', 'lg-sound'], ['.SideMenu__hamburger', 'lg-menu'], ['.LangToggle', 'lg-lang'], ['.ContactCard__button--roblox', 'lg-roblox'], ['.ContactCard__button--discord', 'lg-discord']];
  const buildGlass = () => {
    const ramp = (w, h, horizontal, edge) => {
      const c = (v) => (horizontal ? `rgb(${v},0,0)` : `rgb(0,${v},0)`);
      return 'data:image/svg+xml,' + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><linearGradient id="g" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">` +
        `<stop offset="0" stop-color="${c(0)}"/><stop offset="${edge}" stop-color="${c(128)}"/><stop offset="${1 - edge}" stop-color="${c(128)}"/><stop offset="1" stop-color="${c(255)}"/>` +
        `</linearGradient><rect width="${w}" height="${h}" fill="url(#g)"/></svg>`);
    };
    const channel = (scale, row, name) =>
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d${name}"/>` +
      `<feColorMatrix in="d${name}" type="matrix" values="${row} 0 0 0 1 0" result="${name}"/>`;
    let defs = document.getElementById('liquid-glass-defs');
    if (!defs) {
      document.body.insertAdjacentHTML('afterbegin', '<svg id="liquid-glass-defs" width="0" height="0" aria-hidden="true" style="position:absolute"></svg>');
      defs = document.getElementById('liquid-glass-defs');
    }
    defs.innerHTML = GLASS.map(([selector, id, radius]) => {
      const el = $(selector);
      const w = el?.offsetWidth, h = el?.offsetHeight;
      if (!w || !h) return '';
      // Pills bend over their rounded caps; a card (given its corner radius) only along its rim.
      const edgeX = radius ? radius / w : Math.min(h * 0.6, w / 2) / w;
      const edgeY = radius ? radius / h : 0.3;
      el.style.backdropFilter = el.style.webkitBackdropFilter = `url(#${id}) saturate(170%) brightness(1.1)`;
      return `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">` +
        `<feImage href="${ramp(w, h, true, edgeX)}" x="0" y="0" width="${w}" height="${h}" result="mapX"/>` +
        `<feImage href="${ramp(w, h, false, edgeY)}" x="0" y="0" width="${w}" height="${h}" result="mapY"/>` +
        '<feComposite in="mapX" in2="mapY" operator="arithmetic" k2="1" k3="1" result="map"/>' +
        channel(-28, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0', 'r') +
        channel(-25, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0', 'g') +
        channel(-22, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0', 'b') +
        '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>';
    }).join('');
  };
  const liquid = navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium');
  if (liquid) {
    setTimeout(buildGlass);
    document.fonts?.ready.then(buildGlass);
    // Rebuilt once the resize settles, not on each of the dozens of resize events.
    let glassTimer;
    addEventListener('resize', () => {
      clearTimeout(glassTimer);
      glassTimer = setTimeout(buildGlass, 150);
    });
  }

  const headerNav = $('.Header__nav');
  if (headerNav) {
    headerNav.innerHTML = MENU.map(([label, id]) =>
      `<div class="Header__nav_item" data-page="${id}"><a href="/#${id}"><span>${label}</span></a></div>`).join('');
  }
  const sideMenu = $('.SideMenu__menu_inner');
  if (sideMenu) {
    sideMenu.innerHTML = MENU.map(([label, id]) =>
      `<div class="SideMenu__menu_item"><a href="/#${id}"><span>${label}</span></a></div>`).join('');
  }

  const works = $('[data-top_section="works"]');
  if (works) {
    works.id = 'about';
    const skillItems = SKILLS.map((skill, index) => `
      <div class="Works__item" data-works_item>
        <div class="Works__item_info"><span class="Works__item_date">${pad(index + 1)} / ${pad(SKILLS.length)}</span></div>
        <h3 class="Works__item_title" data-works_title>${skill.title}</h3>
        <p class="Works__item_title_ja">${skill.subtitle}</p>
        <ul class="Works__item_categoryList">${skill.tags.map((tag) =>
          `<li class="Works__item_categoryList_item"><a>${tag}</a></li>`).join('')}</ul>
      </div>`).join('');
    // The first two steps have no screen: About me, then the moment the SKILLS title fills the background.
    works.querySelector('.Works__list').innerHTML = `
      <div class="Works__item AboutMe__item" data-works_item>
        <div class="AboutMe">
          <div class="AboutMe__bg" aria-hidden="true">À PROPOS</div>
          <div class="AboutMe__text">
            <p class="AboutMe__eyebrow">À propos</p>
            <h2 class="AboutMe__title">7ZDEVS</h2>
            <p class="AboutMe__bio">Builder Roblox depuis plus de 3 ans, j’ai participé à plusieurs projets et développé des compétences variées dans différents domaines du développement et de la création sur Roblox.</p>
            <ul class="AboutMe__tags"><li>Roblox Builder</li><li>3+ Years Experience</li><li>Multi-Project Developer</li></ul>
          </div>
          <div class="AboutMe__stage" role="img" aria-label="Skin Roblox de 7zDevs en 3D"></div>
        </div>
      </div>
      <div class="Works__item" data-works_item></div>
      ${skillItems}`;

    const screens = SKILLS.map((_, index) => {
      const video = ` data-video="/7z/competences/competence-${pad(index + 1)}.mp4"`;
      return `<div class="Works__scroll_item" data-top_works_item="/7z/competences/affiche-${pad(index + 1)}${lang === 'en' ? '-en' : ''}.svg"${video}></div>`;
    }).join('');
    const empty = '<div class="Works__scroll_item" data-top_works_item=""></div>';
    works.querySelector('.Works__scroll').innerHTML = empty + empty + screens;
  }

  const faq = $('[data-top_section="stellla"]');
  if (faq) {
    faq.id = 'faq';
    const QUESTIONS = ['Question 1 ?', 'Question 2 ?', 'Question 3 ?'];
    faq.querySelector('.Stellla__contentWrap').innerHTML = `
      <div class="FAQ">
        <div class="AboutMe__bg" aria-hidden="true">FAQ</div>
        <h2 class="AboutMe__title">FAQ</h2>
        ${QUESTIONS.map((q) => `<details><summary>${q}</summary><p>Réponse provisoire.</p></details>`).join('')}
      </div>`;
  }

  // Contact: its own full-screen step after the FAQ, like the FAQ (big word behind, content fading in on arrival).
  if (faq) {
    const DISCORD_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.3 18.3 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.7 19.7 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .09-.03c.46-.63.87-1.3 1.22-1.99a.08.08 0 0 0-.04-.11 13 13 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1 0 .13c-.6.35-1.22.64-1.88.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.15-1.09-2.15-2.42s.95-2.42 2.15-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42Z"/></svg>';
    const TICKET_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M5 5h14a2 2 0 0 1 2 2v2.6a2.4 2.4 0 0 0 0 4.8V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.6a2.4 2.4 0 0 0 0-4.8V7a2 2 0 0 1 2-2Zm4 2.5h2v2H9Zm0 3.5h2v2H9Zm0 3.5h2v2H9Z"/></svg>';
    const ROBLOX_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.93 24 0 18.89 5.08 0 24 5.11ZM15.35 10.09l-5.28-1.45-1.42 5.27 5.29 1.45Z"/></svg>';
    const contactSection = document.createElement('div');
    contactSection.className = 'SectionContainer__container';
    contactSection.dataset.top_section = 'contact';
    contactSection.id = 'contact';
    contactSection.innerHTML = `
      <div class="ContactPage">
        <div class="ContactPage__grid" aria-hidden="true"></div>
        <div class="ContactPage__frame">
          <span class="ContactPage__line ContactPage__line--top" aria-hidden="true"></span>
          <span class="ContactPage__line ContactPage__line--bottom" aria-hidden="true"></span>
          <span class="ContactPage__cross ContactPage__cross--tl" aria-hidden="true"></span>
          <span class="ContactPage__cross ContactPage__cross--tr" aria-hidden="true"></span>
          <span class="ContactPage__cross ContactPage__cross--bl" aria-hidden="true"></span>
          <span class="ContactPage__cross ContactPage__cross--br" aria-hidden="true"></span>
      <div class="ContactCard">
        <div class="ContactCard__text">
          <p class="ContactCard__eyebrow">Contact</p>
          <h2 class="ContactCard__title">Démarrons votre projet.</h2>
          <p class="ContactCard__lead">Maps, systèmes et expériences Roblox sur mesure. Présentez-moi votre idée sur Discord, je vous réponds avec une proposition adaptée.</p>
          <ul class="ContactCard__points">
            <li>Devis sur mesure</li>
            <li>Tarif par projet</li>
            <li>Contact direct</li>
          </ul>
        </div>
        <div class="ContactCard__actions">
          <button class="ContactCard__button ContactCard__button--ticket" type="button" data-open-ticket>${TICKET_ICON}<span>Ouvrir un ticket</span><small>Formulaire de projet</small></button>
          <a class="ContactCard__button ContactCard__button--discord" href="https://discord.com/users/1424375067134922792" target="_blank" rel="noopener noreferrer">${DISCORD_ICON}<span>Discord</span><small>Me contacter</small></a>
          <a class="ContactCard__button ContactCard__button--roblox" href="https://www.roblox.com/users/11001831225/profile" target="_blank" rel="noopener noreferrer">${ROBLOX_ICON}<span>Roblox</span><small>Voir mon profil</small></a>
        </div>
      </div>
        </div>
      </div>`;
    faq.after(contactSection);

    // Ticket form. Static site, so it is e-mailed through FormSubmit (no account; the first ticket sends an activation
    // link to this address). The "+ticket" part lets a Gmail filter label every ticket automatically.
    const TICKET_TO = window.__7Z_CONFIG?.ticketEmail || '7zdevs+ticket@gmail.com';
    const ticket = document.createElement('dialog');
    ticket.className = 'Ticket';
    ticket.setAttribute('aria-labelledby', 'ticket-title');
    ticket.setAttribute('data-lenis-prevent', ''); // the wheel scrolls the form, not the page behind
    ticket.innerHTML = `
      <form class="Ticket__form" novalidate>
        <header class="Ticket__head">
          <span class="Ticket__icon">${TICKET_ICON}</span>
          <div>
            <h2 class="Ticket__title" id="ticket-title">Ouvrir un ticket</h2>
            <p class="Ticket__sub">Décrivez votre projet, je vous réponds au plus vite.</p>
          </div>
          <button class="Ticket__close" type="button" aria-label="Fermer" data-close-ticket>×</button>
        </header>
        <div class="Ticket__grid">
          <label class="Ticket__field"><span>Votre pseudo <b>*</b></span><input name="pseudo" required maxlength="60" autocomplete="nickname" placeholder="ex : 7zDevs"></label>
          <label class="Ticket__field"><span>Où vous répondre ? <b>*</b></span><input name="contact" required maxlength="120" placeholder="Discord, Roblox ou e-mail"></label>
          <div class="Ticket__field">
            <span id="ticket-type-label">Type de projet <b>*</b></span>
            <div class="Ticket__select">
              <input type="hidden" name="type" value="Map / environnement">
              <button class="Ticket__selectButton" type="button" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="ticket-type-label ticket-type-value"><span id="ticket-type-value">Map / environnement</span></button>
              <ul class="Ticket__options" role="listbox" aria-labelledby="ticket-type-label" tabindex="-1" hidden>
                <li role="option" data-value="Map / environnement" aria-selected="true">Map / environnement</li>
                <li role="option" data-value="Système / script">Système / script</li>
                <li role="option" data-value="Jeu complet">Jeu complet</li>
                <li role="option" data-value="Build / modélisation">Build / modélisation</li>
                <li role="option" data-value="Autre">Autre</li>
              </ul>
            </div>
          </div>
          <label class="Ticket__field"><span>Budget <b>*</b></span><input name="budget" required maxlength="80" placeholder="ex : 5 000 Robux, 30 €…"></label>
          <label class="Ticket__field"><span>Délai souhaité <b>*</b></span><input name="delai" required maxlength="80" placeholder="ex : 2 semaines, avant mars…"></label>
          <label class="Ticket__field Ticket__field--wide"><span>Votre projet <b>*</b></span><textarea name="projet" required maxlength="4000" rows="5" placeholder="Le jeu, le style, ce que vous attendez, des liens d'exemples…"></textarea></label>
          <input class="Ticket__trap" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
        </div>
        <footer class="Ticket__foot">
          <p class="Ticket__status" role="status"></p>
          <span class="Ticket__required"><b>*</b> obligatoire</span>
          <button class="Ticket__cancel" type="button" data-close-ticket>Annuler</button>
          <button class="Ticket__send" type="submit">Envoyer le ticket</button>
        </footer>
      </form>`;
    document.body.append(ticket);
    const ticketForm = ticket.querySelector('form');
    const ticketStatus = ticket.querySelector('.Ticket__status');
    const ticketSend = ticket.querySelector('.Ticket__send');
    const setTicketStatus = (text, state) => {
      ticketStatus.textContent = text ? t(text) : '';
      ticketStatus.dataset.state = state || '';
    };
    ticket.addEventListener('close', () => window.__lenis?.start());
    const closeTicket = () => {
      if (!ticket.open || ticket.classList.contains('is-closing')) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ticket.close();
      ticket.classList.add('is-closing');
      // Closes on the animation's end, or after its length anyway (a background tab may not run it).
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        ticket.classList.remove('is-closing');
        ticket.close();
      };
      ticket.addEventListener('animationend', finish, { once: true });
      setTimeout(finish, 400);
    };
    ticket.addEventListener('cancel', (event) => {
      event.preventDefault(); // Escape: animate out instead of vanishing
      closeTicket();
    });
    ticket.addEventListener('click', (event) => {
      // A click on the dialog element itself is a click on its backdrop.
      if (event.target === ticket || event.target.closest('[data-close-ticket]')) closeTicket();
    });

    // Project type list: opens under its button, arrow keys move, Enter or a click picks, Escape or a click outside closes.
    const typeInput = ticket.querySelector('input[name="type"]');
    const typeButton = ticket.querySelector('.Ticket__selectButton');
    const typeValue = ticket.querySelector('#ticket-type-value');
    const typeList = ticket.querySelector('.Ticket__options');
    const typeOptions = [...typeList.children];
    let typeActive = 0;
    const markActive = (index) => {
      typeActive = (index + typeOptions.length) % typeOptions.length;
      typeOptions.forEach((option, i) => option.classList.toggle('is-active', i === typeActive));
    };
    const openTypes = (open) => {
      typeList.hidden = !open;
      typeButton.setAttribute('aria-expanded', String(open));
      if (open) {
        markActive(typeOptions.findIndex((option) => option.getAttribute('aria-selected') === 'true'));
        typeList.focus();
      }
    };
    const pickType = (index) => {
      const option = typeOptions[index];
      typeOptions.forEach((o) => o.removeAttribute('aria-selected'));
      option.setAttribute('aria-selected', 'true');
      typeInput.value = option.dataset.value;
      typeValue.textContent = option.textContent;
      openTypes(false);
      typeButton.focus();
    };
    typeButton.addEventListener('click', () => openTypes(typeList.hidden));
    typeButton.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        openTypes(true);
      }
    });
    typeList.addEventListener('click', (event) => {
      const option = event.target.closest('[role="option"]');
      if (option) pickType(typeOptions.indexOf(option));
    });
    typeList.addEventListener('mousemove', (event) => {
      const option = event.target.closest('[role="option"]');
      if (option) markActive(typeOptions.indexOf(option));
    });
    typeList.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') markActive(typeActive + (event.key === 'ArrowDown' ? 1 : -1));
      else if (event.key === 'Enter' || event.key === ' ') pickType(typeActive);
      else if (event.key === 'Escape' || event.key === 'Tab') {
        event.stopPropagation(); // Escape closes the list, not the whole window
        openTypes(false);
        if (event.key === 'Escape') typeButton.focus();
        return;
      } else return;
      event.preventDefault();
    });
    ticket.addEventListener('pointerdown', (event) => {
      if (!typeList.hidden && !event.target.closest('.Ticket__select')) openTypes(false);
    });
    contactSection.querySelector('[data-open-ticket]').addEventListener('click', () => {
      setTicketStatus('');
      ticket.showModal();
      window.__lenis?.stop();
    });
    ticketForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!ticketForm.reportValidity()) return;
      const data = Object.fromEntries(new FormData(ticketForm));
      if (data._honey) return; // filled only by spam bots
      ticketSend.disabled = true;
      ticketSend.textContent = t('Envoi…');
      setTicketStatus('');
      try {
        const response = await fetch(`https://formsubmit.co/ajax/${TICKET_TO}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            _subject: `[Ticket 7ZDEVS] ${data.type} — ${data.pseudo}`,
            _template: 'table',
            _captcha: 'false',
            ...(data.contact.includes('@') ? { _replyto: data.contact } : {}),
            Pseudo: data.pseudo,
            'Répondre sur': data.contact,
            'Type de projet': data.type,
            Budget: data.budget,
            'Délai souhaité': data.delai,
            Projet: data.projet,
            Langue: lang,
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || String(result.success) === 'false') throw new Error(result.message || response.status);
        ticketForm.reset();
        pickType(0);
        setTicketStatus('Ticket envoyé ! Je vous réponds rapidement.', 'ok');
      } catch {
        setTicketStatus("L'envoi a échoué. Réessayez, ou écrivez-moi directement sur Discord.", 'error');
      } finally {
        ticketSend.disabled = false;
        ticketSend.textContent = t('Envoyer le ticket');
      }
    });
  }

  const outroLogo = $('[data-outro-logo]');
  if (outroLogo) {
    outroLogo.innerHTML = `<svg viewBox="0 0 237 206" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="7"><polygon points="${window.__outroSeven}" fill="white"/></svg>`;
  }

  const footer = $('.Footer__footer');
  if (footer) {
    $('.Footer__top_links').innerHTML = `<div class="Footer__column">${MENU.map(([label, id]) =>
      `<a class="Footer__pageLink" href="/#${id}" data-scramble>${label}</a>`).join('')}</div>`;
    $('.Footer__copyright').textContent = '© 2026 7zDevs — Tous droits réservés';
    $('.Footer__copyright').insertAdjacentHTML('beforebegin', `
      <div class="Footer__privacyLicense Footer__legal">
        <button class="Footer__privacyLicense_link" type="button" data-legal="privacy" data-scramble>Confidentialité</button>
        <button class="Footer__privacyLicense_link" type="button" data-legal="license" data-scramble>Licence</button>
      </div>`);

    const LEGAL = {
      privacy: `
        <h2>Politique de confidentialité</h2>
        <p class="Legal__date">Dernière mise à jour : novembre 2026</p>
        <h3>Responsable</h3>
        <p>Ce site est le portfolio de 7ZDEVS. Pour toute question : 7zdevs@gmail.com.</p>
        <h3>Données collectées</h3>
        <p>Le site ne propose pas de compte et n'utilise aucun outil de publicité. Le formulaire « Ouvrir un ticket » envoie à 7ZDEVS, par e-mail, uniquement ce que vous y saisissez (pseudo, moyen de contact, détails du projet). Ces informations servent seulement à répondre à votre demande et ne sont ni vendues ni partagées.</p>
        <h3>Stockage dans votre navigateur</h3>
        <p>Le site enregistre uniquement votre préférence de son (<code>sound-muted</code>) et votre langue (<code>lang</code>) dans le stockage local de votre navigateur. Cette information reste sur votre appareil. Vous pouvez la supprimer en effaçant les données du site dans votre navigateur.</p>
        <h3>Services tiers</h3>
        <p>Pour afficher le site, votre navigateur contacte jsDelivr, qui fournit la bibliothèque Three.js. Comme tout service web, il peut recevoir votre adresse IP et des informations techniques de connexion.</p>
        <p>Le formulaire de ticket passe par FormSubmit (formsubmit.co), qui transmet vos réponses par e-mail à 7ZDEVS.</p>
        <p>Les boutons Discord et Roblox ouvrent des sites externes, soumis à leur propre politique de confidentialité.</p>
        <h3>Vos droits</h3>
        <p>Selon votre pays, notamment dans l'Union européenne, vous pouvez demander l'accès à vos données ou leur suppression en utilisant le contact ci-dessus, et saisir l'autorité compétente (la CNIL en France).</p>`,
      license: `
        <h2>Licence</h2>
        <p class="Legal__date">Dernière mise à jour : novembre 2026</p>
        <h3>Contenus de 7ZDEVS</h3>
        <p>Le nom 7ZDEVS, son logo et les textes rédigés par 7ZDEVS appartiennent à 7ZDEVS. Sauf autorisation, ils ne peuvent pas être réutilisés.</p>
        <h3>Éléments d'Alche, Inc.</h3>
        <p>Cette version du site repose en partie sur le code, le design, les animations, les textes Mission et Vision et les sons d'un site tiers (référencé localement via /7z). Ces éléments restent la propriété de leurs auteurs et ne sont pas couverts par la licence ci-dessus. Les assets principaux (avatar Roblox, textures, CSS, GLB, titres) sont hébergés en local.</p>
        <h3>Roblox</h3>
        <p>L'avatar affiché a été créé sur Roblox. Roblox et les vêtements de l'avatar appartiennent à leurs titulaires respectifs. Ce site n'est ni affilié à Roblox, ni approuvé par Roblox.</p>
        <h3>Logiciels et polices libres</h3>
        <ul>
          <li>Three.js, Lenis, lottie-web, Howler, Swiper, Tweakpane : licence MIT</li>
          <li>GSAP : <a href="https://gsap.com/standard-license" target="_blank" rel="noopener noreferrer">licence standard GSAP</a></li>
          <li>Roboto, Noto Sans JP, IBM Plex Mono, IBM Plex Sans JP, Google Sans Code : SIL Open Font License 1.1</li>
        </ul>`,
    };
    const LEGAL_EN = {
      privacy: `
        <h2>Privacy Policy</h2>
        <p class="Legal__date">Last updated: November 2026</p>
        <h3>Controller</h3>
        <p>This site is the portfolio of 7ZDEVS. For any question: 7zdevs@gmail.com.</p>
        <h3>Data collected</h3>
        <p>The site has no account and uses no advertising tool. The "Open a ticket" form sends 7ZDEVS, by e-mail, only what you type in it (username, contact, project details). This information is only used to answer your request and is never sold or shared.</p>
        <h3>Storage in your browser</h3>
        <p>The site only saves your sound preference (<code>sound-muted</code>) and your language (<code>lang</code>) in your browser's local storage. This stays on your device. You can remove it by clearing the site's data in your browser.</p>
        <h3>Third-party services</h3>
        <p>To display the site, your browser contacts jsDelivr, which provides the Three.js library. Like any web service, it may receive your IP address and technical connection information.</p>
        <p>The ticket form goes through FormSubmit (formsubmit.co), which forwards your answers to 7ZDEVS by e-mail.</p>
        <p>The Discord and Roblox buttons open external sites, subject to their own privacy policies.</p>
        <h3>Your rights</h3>
        <p>Depending on your country, in particular in the European Union, you can ask for access to or deletion of your data using the contact above, and contact the competent authority (the CNIL in France).</p>`,
      license: `
        <h2>License</h2>
        <p class="Legal__date">Last updated: November 2026</p>
        <h3>7ZDEVS content</h3>
        <p>The 7ZDEVS name, its logo and the texts written by 7ZDEVS belong to 7ZDEVS. They may not be reused without permission.</p>
        <h3>Alche, Inc. elements</h3>
        <p>This version of the site is partly based on the code, design, animations, Mission and Vision texts and sounds of a third-party site (referenced locally via /7z). These elements remain the property of their authors and are not covered by the license above. The main assets (Roblox avatar, textures, CSS, GLB, titles) are hosted locally.</p>
        <h3>Roblox</h3>
        <p>The avatar shown was created on Roblox. Roblox and the avatar's clothing belong to their respective owners. This site is neither affiliated with nor endorsed by Roblox.</p>
        <h3>Open-source software and fonts</h3>
        <ul>
          <li>Three.js, Lenis, lottie-web, Howler, Swiper, Tweakpane: MIT license</li>
          <li>GSAP: <a href="https://gsap.com/standard-license" target="_blank" rel="noopener noreferrer">GSAP standard license</a></li>
          <li>Roboto, Noto Sans JP, IBM Plex Mono, IBM Plex Sans JP, Google Sans Code: SIL Open Font License 1.1</li>
        </ul>`,
    };
    const dialog = document.createElement('dialog');
    dialog.className = 'Legal';
    dialog.setAttribute('aria-label', 'Informations légales');
    // Lets the wheel scroll this text instead of the site's smooth-scrolled page.
    dialog.setAttribute('data-lenis-prevent', '');
    dialog.innerHTML = '<button class="Legal__close" type="button" aria-label="Fermer">Fermer</button><div class="Legal__content"></div>';
    document.body.append(dialog);
    dialog.addEventListener('close', () => window.__lenis?.start());
    dialog.addEventListener('click', (event) => {
      // A click on the dialog element itself is a click on its backdrop.
      if (event.target === dialog || event.target.closest('.Legal__close')) dialog.close();
    });
    footer.addEventListener('click', (event) => {
      const button = event.target.closest('[data-legal]');
      if (!button) return;
      dialog.querySelector('.Legal__content').innerHTML = (lang === 'en' ? LEGAL_EN : LEGAL)[button.dataset.legal];
      dialog.showModal();
      dialog.scrollTop = 0;
      window.__lenis?.stop();
    });
  }

  // Internal links are plain page loads (see the Swup stand-in above).
  document.querySelectorAll('a[href^="/"]').forEach((a) => a.setAttribute('data-no-swup', ''));

  // Called by the site's screens. Shows the poster, then swaps to the video once it can play.
  const thumbs = []; // [element, loader, done] of each screen, to swap its poster on a language switch
  const skillVideos = []; // played only while the skills are on screen, so they cost nothing elsewhere
  window.__loadThumb = (element, loader, VideoTexture, done) => {
    const poster = element.getAttribute('data-top_works_item');
    if (!poster) return;
    thumbs.push([element, loader, done]);
    loader.load(poster, done);
    const src = element.dataset.video;
    if (!src) return;
    // Every skill may have a video: competence-NN.mp4 dropped in 7z/competences is picked up on its own. A missing file
    // comes back as the home page (200, text/html), so only a video type counts. HEAD costs no download.
    fetch(src, { method: 'HEAD' }).then((response) => {
      if (!response.ok || !response.headers.get('content-type')?.startsWith('video/')) return;
      const video = document.createElement('video');
      // Attributes as well as properties: iPhone Safari only autoplays a video it sees as muted and inline.
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.preload = 'auto';
      video.src = src;
      video.addEventListener('loadeddata', () => {
        // The site reads the screen's aspect ratio from these two attributes.
        video.width = video.videoWidth;
        video.height = video.videoHeight;
        element._7zVideo = true;
        done(new VideoTexture(video));
      }, { once: true });
      // A dropped connection: load it again, and the skills check plays it once it is back.
      let retries = 3;
      video.addEventListener('error', () => { if (retries-- > 0) setTimeout(() => video.load(), 2000); });
      // Listed now, not on loadeddata: iPhone Safari loads nothing until play() is called, so loadeddata would never come.
      skillVideos.push(video);
    }).catch(() => {});
  };
  // Forced start: phones that refuse autoplay (iPhone Low Power Mode, data saver) still allow play() inside a touch,
  // click or key press, so any of those while the skills are on screen starts their videos.
  const playSkillVideos = () => {
    if ($('[data-current_section]')?.getAttribute('data-current_section') !== 'works') return;
    skillVideos.forEach((video) => { if (video.paused) video.play().catch(() => {}); });
  };
  ['pointerdown', 'touchend', 'keydown'].forEach((type) => addEventListener(type, playSkillVideos, { passive: true }));

  const sectionTop = () => works.getBoundingClientRect().top + scrollY;

  // Big background titles (textures; French files end in -fr). On a switch the old one shows until the new one is loaded.
  const loadTitles = (bg) => {
    const suffix = lang === 'fr' ? '-fr' : '';
    [['aboutTitle', 'a-propos'], ['skillsTitle', 'competences']].forEach(([key, name]) => {
      const texture = bg.loader.load(`/accueil/titre-${name}${suffix}.svg`, (loaded) => {
        loaded.wrapS = 1000; // THREE.RepeatWrapping, as the site sets on its own title
        bg[key] = loaded;
      });
      bg[key] ??= texture;
    });
  };
  // Each title crosses the screen once, forward: ABOUT ME during the tunnel (held at its end on About me),
  // COMPÉTENCES on the way to Skill 01. The site reads window.__titleShown instead of its own smoothing, so when the
  // title changes the value jumps straight to the new one instead of sliding the title back across the screen.
  let shown = 0;
  let shownTitle = null;
  let lastFrame = 0;
  window.__titleProgress = (intro) => {
    const bg = window.__bg;
    if (!works || !bg) return intro;
    const past = scrollY - sectionTop();
    if (!bg.aboutTitle) loadTitles(bg);
    const title = past > 0 ? 'skills' : 'about';
    const target = title === 'about' ? intro : Math.min(Math.max((past - 0.15 * innerHeight) / (1.7 * innerHeight), 0), 1);
    const now = performance.now();
    const ease = 1 - Math.pow(0.7, Math.min(now - lastFrame, 100) / (1000 / 60)); // the site's 0.3 per frame at 60 fps
    lastFrame = now;
    shown = title === shownTitle ? shown + (target - shown) * ease : target;
    shownTitle = title;
    window.__titleShown = shown;
    bg.uniforms.uWorksTitleTex.value = title === 'skills' ? bg.skillsTitle : bg.aboutTitle;
    return target;
  };
  // About me's content waits until ABOUT ME has finished crossing (it fades out at the end of its move).
  const aboutTitleDone = () => shownTitle !== 'about' || shown > 0.97;

  function targetOf(id) {
    const el = document.getElementById(id);
    if (id === 'skills') return sectionTop() + 2 * innerHeight;
    const top = el.getBoundingClientRect().top + scrollY;
    // The FAQ fades in with the section's progress, and the site snaps it at 90%.
    if (id === 'faq') return top - innerHeight + 0.9 * el.offsetHeight;
    return top;
  }

  document.addEventListener('click', (event) => {
    // Menu links glide to their section; the 7ZDEVS logo glides back to the top (3D logo and big title) instead of reloading.
    const link = event.target.closest?.('a[href^="/#"], a[href="/"]');
    if (!link || location.pathname !== '/') return;
    event.preventDefault();
    const home = link.getAttribute('href') === '/';
    const target = home ? 0 : targetOf(link.getAttribute('href').slice(2));
    // Same smooth-scroll engine as the site's own links, which the section snapping doesn't fight.
    if (window.__lenis) window.__lenis.scrollTo(target, { duration: home ? 2 : 1.4 });
    else scrollTo(0, target);
  });

  // The side menu marks the category the visitor is in (the site's own marker only knew pages, so it stuck on the first).
  // Set on the press that opens it, before the menu shows; targetScroll counts a glide still under way as arrived.
  $('[data-hamburger]')?.addEventListener('pointerdown', () => {
    const y = (window.__lenis?.targetScroll ?? scrollY) + 12;
    const current = MENU.findLastIndex(([, id]) => targetOf(id) <= y);
    document.querySelectorAll('.SideMenu__menu_item').forEach((item, i) => item.setAttribute('data-active', String(i === current)));
  });

  // Starts the About me and FAQ entrances whenever their step becomes the current one.
  const panel = $('.AboutMe');
  const faqPanel = $('.FAQ');
  const contactPanel = $('.ContactPage');
  // The About me avatar (three.js + model, ~1.6 MB) loads once the visitor reaches the step before About me.
  // Its stage sits in a fixed container, so an IntersectionObserver would fire at once.
  let avatarLoaded = false;
  if (panel) {
    setInterval(() => {
      if (document.hidden) return; // nothing to update in a background tab
      const current = $('[data-current_section]')?.getAttribute('data-current_section');
      panel.toggleAttribute('data-in', current === 'works' && scrollY - sectionTop() < 0.5 * innerHeight && aboutTitleDone());
      faqPanel?.toggleAttribute('data-in', current === 'stellla');
      const contactTop = contactPanel?.parentElement.getBoundingClientRect().top;
      contactPanel?.toggleAttribute('data-in', Math.abs(contactTop) < 0.35 * innerHeight);
      // The site hides its top bar from the FAQ on; the FAQ, the way down to Contact and Contact keep it (the legal footer below does not).
      document.body.toggleAttribute('data-contact', current === 'stellla' || (contactTop !== undefined && contactTop > -0.5 * innerHeight && current === 'footer'));
      skillVideos.forEach((video) => { if (current === 'works') { if (video.paused) video.play().catch(() => {}); } else if (!video.paused) video.pause(); });
      if (!avatarLoaded && current && current !== 'kv') {
        avatarLoaded = true;
        import('/7z/avatar.mjs');
      }
    }, 150);
  }

  const soundToggle = $('.Header__right_controls .SoundToggle__button');
  if (soundToggle) {
    soundToggle.insertAdjacentHTML('beforebegin', '<button class="LangToggle" type="button"><span data-l="fr">FR</span><span data-l="en">EN</span></button>');
    const toggle = $('.LangToggle');
    const showLang = () => {
      toggle.dataset.lang = lang;
      toggle.setAttribute('aria-label', lang === 'fr' ? 'Switch to English' : 'Passer en français');
    };
    showLang();
    // Full-screen swipe on each switch: a slanted band then a navy panel with the new language's flag; the page changes while it is covered.
    const UK_FLAG = '<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="#012169"/><path d="M0 0L60 60M60 0L0 60" stroke="#fff" stroke-width="12"/><path d="M0 0L60 60M60 0L0 60" stroke="#C8102E" stroke-width="4"/><path d="M30 0V60M0 30H60" stroke="#fff" stroke-width="18"/><path d="M30 0V60M0 30H60" stroke="#C8102E" stroke-width="10"/></svg>';
    document.body.insertAdjacentHTML('beforeend', '<div class="LangSwipe" aria-hidden="true"><div class="LangSwipe__strip"><div class="LangSwipe__band"></div><div class="LangSwipe__panel"></div><div class="LangSwipe__band"></div></div><div class="LangSwipe__grid"></div><div class="LangSwipe__flag"></div></div>');
    const swipe = $('.LangSwipe');
    const strip = $('.LangSwipe__strip');
    const flag = $('.LangSwipe__flag');
    const grid = $('.LangSwipe__grid');
    let swiping = false;
    // Resolves when the animation ends, or after its duration anyway (a background tab can hold animations back).
    // A browser without animate() or .finished (older Safari) gets the last frame at once, so the switch still happens.
    const run = (element, frames, options) => {
      const wait = new Promise((done) => setTimeout(done, options.duration + 150));
      try {
        const animation = element.animate(frames, options);
        return animation.finished ? Promise.race([animation.finished.catch(() => {}), wait]) : wait;
      } catch {
        Object.assign(element.style, frames[frames.length - 1]);
        return wait;
      }
    };
    // Strip = band B + panel (100vw + 2D) + band B, slanted; D covers the slant's horizontal reach.
    // Plain pixels, measured on each click: every browser animates them (calc/max/vh inside animate() are not universal).
    const at = (x) => `translateX(${Math.round(x)}px) skewX(-15deg)`;
    toggle.addEventListener('click', async () => {
      if (swiping) return;
      // Played even with "reduce motion" on: it is the site's language-change signature, and it is short.
      const W = innerWidth;
      const B = Math.max(0.22 * W, 160);
      const D = 0.45 * innerHeight;
      const START = at(W + D);
      const COVER = at(-(B + D));
      const END = at(-(2 * B + W + 3 * D));
      swiping = true;
      flag.innerHTML = `<div class="LangSwipe__disc"><span>${lang === 'fr' ? UK_FLAG : ''}</span></div><div class="LangSwipe__label">${lang === 'fr' ? 'ENGLISH' : 'FRANÇAIS'}</div>`;
      flag.dataset.lang = lang === 'fr' ? 'en' : 'fr';
      swipe.classList.add('is-on');
      await run(strip, [{ transform: START }, { transform: COVER }], { duration: 650, easing: 'cubic-bezier(0.7, 0, 0.3, 1)', fill: 'forwards' });
      switchLang();
      await Promise.all([
        run(grid, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 900, easing: 'ease-out' }),
        run(flag, [{ opacity: 0, transform: 'translate(-50%, -50%) scale(0.6)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.35 }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%, -50%) scale(1.1)' }], { duration: 900, easing: 'ease-out' }),
      ]);
      await run(strip, [{ transform: COVER }, { transform: END }], { duration: 650, easing: 'cubic-bezier(0.7, 0, 0.3, 1)', fill: 'forwards' });
      swipe.classList.remove('is-on');
      strip.getAnimations?.().forEach((animation) => animation.cancel());
      [strip, grid, flag].forEach((element) => element.removeAttribute('style')); // last frames set by the no-animate() fallback
      swiping = false;
    });
    // Live switch: texts, split titles, background titles and skill posters change in place, no reload.
    function switchLang() {
      lang = lang === 'fr' ? 'en' : 'fr';
      try {
        localStorage.setItem('lang', lang);
      } catch {}
      translatePage();
      showLang();
      document.querySelectorAll('[data-top_works_item*="/affiche-"]').forEach((element) => element.setAttribute('data-top_works_item',
        element.getAttribute('data-top_works_item').replace(/(-en)?\.svg$/, lang === 'en' ? '-en.svg' : '.svg')));
      thumbs.forEach(([element, loader, done]) => {
        if (!element._7zVideo) loader.load(element.getAttribute('data-top_works_item'), done);
      });
      if (window.__bg?.aboutTitle) loadTitles(window.__bg);
      if (liquid) buildGlass(); // the menu pill changes width
    }
  }
  translatePage();
})();
