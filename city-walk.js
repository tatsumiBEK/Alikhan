const places = {
  gate: { query: 'Talgar entrance arch Kazakhstan', title: 'Қала қақпасын атауы бойынша іздеу', caption: 'Қала қақпасы · іздеу нәтижесі, нақты координатасы расталмаған', zoom: 14 },
  streets: { query: 'Talgar Kazakhstan', title: 'Талғар көшелеріне жалпы шолу', caption: 'Қала көшелері · жалпы шолу; нақты аялдама таңдалмаған', zoom: 13 },
  talhiz: { query: '43.27875,77.223333', title: 'Талхиз қалашығының интерактивті картасы', caption: 'Талхиз қалашығы · 43.27875, 77.223333', zoom: 15 }
};
const routeMap = document.querySelector('#place-map');
let selectedPlace = 'talhiz';
function selectRouteStop(place) {
  const selected = places[place];
  if (!selected || !routeMap) return;
  selectedPlace = place;
  routeMap.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(selected.query) + '&z=' + selected.zoom + '&hl=kk&output=embed';
  routeMap.title = selected.title;
  document.querySelector('#map-caption').textContent = selected.caption;
  document.querySelector('#map-external').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(selected.query) + '&hl=kk';
  document.querySelectorAll('.route-timeline [data-place], .map-tabs [data-place]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.place === place)));
}
function showRouteMap() {
  const mapView = document.querySelector('#route-map-view') || document.querySelector('#walk-map');
  if (!mapView) return;
  mapView.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  routeMap?.focus({ preventScroll: true });
}
document.querySelectorAll('[data-place]').forEach(button => {
  button.addEventListener('click', () => {
    selectRouteStop(button.dataset.place);
    if (!button.closest('.route-timeline, .map-tabs')) showRouteMap();
  });
});
document.querySelector('.route-show-map')?.addEventListener('click', showRouteMap);

// Пока карта в области просмотра, гид находится слева и свёрнут.
const routeMapArea = document.querySelector('#route-map-view');
const routeGuide = document.querySelector('.travel-guide');
if (routeMapArea && routeGuide && 'IntersectionObserver' in window) {
  const mapGuideObserver = new IntersectionObserver(entries => {
    const mapVisible = entries[0].isIntersecting;
    routeGuide.classList.toggle('beside-map', mapVisible);
    if (mapVisible && routeGuide.contains(document.activeElement)) return;
    if (mapVisible) {
      const bubble = document.querySelector('#travel-guide-bubble');
      if (bubble) bubble.hidden = true;
      document.querySelector('.travel-guide-character')?.setAttribute('aria-expanded', 'false');
    }
  }, { threshold: 0 });
  mapGuideObserver.observe(routeMapArea);
}
