const menu = document.querySelector('header button');
function setOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
document.addEventListener('click', event => {
  setOpen(event.target === menu && menu.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setOpen(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
});

const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
let pending = false;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const contours = document.querySelector('.contours');
const stars = document.querySelector('.stars');
const portrait = document.querySelector('.portrait');
const photo = portrait.querySelector('img');

function updateParallax() {
  if (motion.matches) return;
  const rect = portrait.getBoundingClientRect();
  const position = (innerHeight / 2 - rect.top - rect.height / 2) / (innerHeight + rect.height);
  const offset = Math.max(-.07, Math.min(.07, position * .14)) * rect.height;
  photo.style.transform = 'translate3d(0,' + offset + 'px,0)';
  // Wrap by each pattern's repeat height to keep the layers small.
  contours.style.transform = 'translate3d(0,-' + (Math.max(0, scrollY) * .19 % 840) + 'px,0)';
  stars.style.transform = 'translate3d(0,-' + (Math.max(0, scrollY) * .42 % 32) + 'px,0)';
}
motion.addEventListener('change', () => {
  for (const layer of [contours, stars, photo]) layer.style.transform = '';
  scheduleHighlight();
});
document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', scheduleHighlight));

function highlightSection() {
  pending = false;
  updateParallax();
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .33);
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleHighlight() {
  if (!pending) requestAnimationFrame(highlightSection);
  pending = true;
}
window.addEventListener('scroll', scheduleHighlight, {passive:true});
window.addEventListener('resize', scheduleHighlight);
window.addEventListener('load', scheduleHighlight);
