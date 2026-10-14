// Автоматический год в подвале.
const yearLabel = document.querySelector('#year');
if (yearLabel) yearLabel.textContent = new Date().getFullYear();

// Нажатие на чиби переключает подсказки. Enter и пробел работают с клавиатуры.
const guideCharacter = document.querySelector('.hero-character');
const guideMessage = document.querySelector('#guide-message');
const guideStops = [
  { id: 'guide-history', text: 'Алдымен қала тарихымен танысайық. Талхиз — Жібек жолының мұрасы.', step: '-22px', tilt: '-4deg' },
  { id: 'guide-routes', text: 'Өз бағытыңызды таңдаңыз: тарих, табиғат немесе қала серуені.', step: '0px', tilt: '0deg' },
  { id: 'guide-nature', text: 'Ал мұнда — Іле Алатауының табиғаты. Тауларға бір қадам жақын!', step: '22px', tilt: '4deg' }
];
let guideStopIndex = 0;
if (guideCharacter && guideMessage) {
  const showGuideStop = () => {
    const stop = guideStops[guideStopIndex];
    document.querySelectorAll('.guide-selected').forEach(panel => panel.classList.remove('guide-selected'));
    document.getElementById(stop.id)?.classList.add('guide-selected');
    guideMessage.textContent = stop.text;
    guideCharacter.style.setProperty('--guide-step', stop.step);
    guideCharacter.style.setProperty('--guide-tilt', stop.tilt);
    guideCharacter.classList.remove('is-pointing');
    void guideCharacter.offsetWidth;
    guideCharacter.classList.add('is-pointing');
    guideStopIndex = (guideStopIndex + 1) % guideStops.length;
  };
  guideCharacter.addEventListener('click', showGuideStop);
  guideCharacter.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      showGuideStop();
    }
  });
  guideCharacter.addEventListener('animationend', event => {
    if (event.animationName === 'guide-point') guideCharacter.classList.remove('is-pointing');
  });
}

// Сопровождение по странице: текущий раздел определяется по позиции прокрутки.
const travelGuide = document.querySelector('.travel-guide');
const travelBubble = document.querySelector('#travel-guide-bubble');
const travelToggle = document.querySelector('.travel-guide-character');
const travelSections = [
  { id: 'about', title: 'Қала тарихы', text: 'Бұл бөлім Талхиздің тарихын түсіндіреді. UNESCO сілтемесінен мұра туралы толығырақ оқи аласыз.' },
  { id: 'features', title: 'Өз бағытыңыз', text: 'Үш бағыттың бірін таңдаңыз. Карточкадағы сілтеме тарихқа, табиғатқа немесе фотосуреттерге апарады.' },
  { id: 'nature', title: 'Табиғат', text: 'Іле Алатауының көріністерімен танысыңыз. Талғар шыңы туралы батырма қосымша ақпаратты ашады.' },
  { id: 'questions', title: 'Талғар қаласы', text: 'Мұнда қаладағы орындар, интерактивті карта және серуен жоспары бар. Орынды таңдап, бағытыңызды ашыңыз.' },
  { id: 'contact', title: 'Саяхаттың соңы', text: 'Талғарға жасаған шағын саяхатымыз аяқталды! Қай жер сізге көбірек ұнады?' }
].map(section => ({ ...section, element: document.getElementById(section.id) })).filter(section => section.element).sort((a, b) => (a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
if (travelGuide && travelBubble && travelToggle && travelSections.length) {
  let activeSectionId = '';
  let framePending = false;
  let movementTimer;
  let finalSectionVisible = false;
  const setBubbleOpen = open => {
    travelBubble.hidden = !open;
    travelToggle.setAttribute('aria-expanded', String(open));
  };
  travelToggle.addEventListener('click', () => setBubbleOpen(travelBubble.hidden));
  document.querySelector('.guide-collapse').addEventListener('click', () => {
    setBubbleOpen(false);
    travelToggle.focus();
  });
  travelGuide.addEventListener('keydown', event => {
    if (event.key === 'Escape') { setBubbleOpen(false); travelToggle.focus(); }
  });
  const updateTravelGuide = () => {
    framePending = false;
    const heroBottom = document.querySelector('.hero').getBoundingClientRect().bottom;
    const visible = heroBottom < window.innerHeight * .65;
    travelGuide.hidden = !visible;
    document.body.classList.toggle('has-travel-guide', visible);
    if (!visible) return;
    const readingLine = window.innerHeight * .45;
    let index = 0;
    travelSections.forEach((section, sectionIndex) => {
      if (section.id !== 'contact' && section.element.getBoundingClientRect().top <= readingLine) index = sectionIndex;
    });
    if (finalSectionVisible) index = travelSections.findIndex(section => section.id === 'contact');
    const section = travelSections[index];
    const isFinal = section.id === 'contact';
    travelGuide.classList.toggle('is-final', isFinal);
    if (activeSectionId === section.id) return;
    activeSectionId = section.id;
    if (isFinal) setBubbleOpen(true);
    document.querySelector('#travel-guide-title').textContent = section.title;
    document.querySelector('#travel-guide-text').textContent = section.text;
    const nextLink = document.querySelector('#travel-guide-next');
    nextLink.href = '#' + (travelSections[index + 1]?.id || 'features');
    nextLink.textContent = index === travelSections.length - 1 ? 'Бағыттарға қайта оралу →' : 'Келесі бөлім →';
  };
  window.addEventListener('scroll', () => {
    if (!framePending) { framePending = true; requestAnimationFrame(updateTravelGuide); }
    travelGuide.classList.add('is-moving');
    clearTimeout(movementTimer);
    movementTimer = setTimeout(() => travelGuide.classList.remove('is-moving'), 180);
  }, { passive: true });
  const finalSection = document.querySelector('#contact');
  if (finalSection && 'IntersectionObserver' in window) {
    const finalObserver = new IntersectionObserver(entries => {
      const entry = entries[0];
      finalSectionVisible = entry.isIntersecting && entry.intersectionRatio >= .25;
      updateTravelGuide();
    }, { threshold: [0, .25, .5] });
    finalObserver.observe(finalSection);
  }
  document.querySelector('#travel-guide-next').addEventListener('click', event => {
    if (!travelGuide.classList.contains('is-final')) return;
    const routes = document.querySelector('#features');
    if (!routes) return;
    event.preventDefault();
    setBubbleOpen(false);
    routes.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
    routes.setAttribute('tabindex', '-1');
    routes.focus({ preventScroll: true });
    history.replaceState(null, '', '#features');
  });
  window.addEventListener('resize', updateTravelGuide);
  updateTravelGuide();
}

// A short, occasional dance while the guide is visible and the page is idle.
if (travelGuide && travelToggle) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const dancer = travelToggle.querySelector('img');
  let danceTimer;
  const stopDance = () => travelGuide.classList.remove('is-dancing');
  const scheduleDance = () => {
    clearTimeout(danceTimer);
    if (document.hidden || reducedMotion.matches) return;
    danceTimer = setTimeout(() => {
      if (!travelGuide.hidden && !travelGuide.classList.contains('is-moving') &&
          !travelToggle.matches(':hover, :focus-visible')) {
        travelGuide.classList.add('is-dancing');
      }
      scheduleDance();
    }, 14000 + Math.random() * 12000);
  };
  dancer?.addEventListener('animationend', event => {
    if (event.animationName === 'guide-dance') stopDance();
  });
  window.addEventListener('scroll', stopDance, { passive: true });
  travelToggle.addEventListener('pointerenter', stopDance);
  travelToggle.addEventListener('focus', stopDance);
  document.addEventListener('visibilitychange', () => {
    stopDance();
    scheduleDance();
  });
  reducedMotion.addEventListener('change', () => {
    stopDance();
    scheduleDance();
  });
  scheduleDance();
}





