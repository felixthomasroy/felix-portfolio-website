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

// Magnetic CTA
const magneticButtons = [...document.querySelectorAll('[data-magnetic]')];
if (!motion.matches) {
  magneticButtons.forEach(button => {
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate3d(${Math.max(-10, Math.min(10, x * .18))}px, ${Math.max(-7, Math.min(7, y * .22))}px, 0)`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.transform = '';
    });
  });
}

// Press and hold CTA for résumé download
const resumeDownload = document.querySelector('[data-hold-download]');
if (resumeDownload) {
  const holdDuration = 900;
  const holdLabel = resumeDownload.querySelector('.hold-label');
  let holdStart = 0;
  let holdFrame = 0;
  let holdTimer = 0;
  let completed = false;

  const resetHold = () => {
    cancelAnimationFrame(holdFrame);
    clearTimeout(holdTimer);
    holdStart = 0;
    completed = false;
    resumeDownload.classList.remove('holding', 'ready');
    resumeDownload.style.setProperty('--hold-progress', '0%');
    if (holdLabel) holdLabel.textContent = 'Hold to download résumé';
  };

  const downloadResume = () => {
    const link = document.createElement('a');
    link.href = resumeDownload.href;
    link.download = resumeDownload.download;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const animateHold = now => {
    const progress = Math.min(1, (now - holdStart) / holdDuration);
    resumeDownload.style.setProperty('--hold-progress', `${progress * 100}%`);
    if (holdLabel) holdLabel.textContent = `Downloading résumé… ${Math.round(progress * 100)}%`;
    if (progress < 1) holdFrame = requestAnimationFrame(animateHold);
  };

  resumeDownload.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    resumeDownload.setPointerCapture?.(event.pointerId);
    holdStart = performance.now();
    completed = false;
    resumeDownload.classList.add('holding');
    holdFrame = requestAnimationFrame(animateHold);
    holdTimer = window.setTimeout(() => {
      completed = true;
      resumeDownload.classList.remove('holding');
      resumeDownload.classList.add('ready');
      resumeDownload.style.setProperty('--hold-progress', '100%');
      if (holdLabel) holdLabel.textContent = 'Download started ✓';
      downloadResume();
      window.setTimeout(resetHold, 650);
    }, holdDuration);
  });

  resumeDownload.addEventListener('pointerup', event => {
    if (!completed) {
      event.preventDefault();
      resetHold();
    }
  });
  resumeDownload.addEventListener('pointercancel', resetHold);
  resumeDownload.addEventListener('pointerleave', event => {
    if (event.buttons === 0 && !completed) resetHold();
  });
  resumeDownload.addEventListener('click', event => {
    if (event.detail > 0) event.preventDefault();
  });
}

// Tap the portrait to reveal the contact QR code
const photoFlip = document.querySelector('[data-photo-flip]');
if (photoFlip) {
  let shattering = false;
  const compactShatter = matchMedia('(max-width: 720px)').matches || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const shatterDuration = compactShatter ? 1050 : 1640;
  const createShards = () => {
    const front = photoFlip.querySelector('.portrait-front');
    front.querySelectorAll('.shard').forEach(shard => shard.remove());
    const cols = compactShatter ? 12 : 20;
    const rows = compactShatter ? 18 : 30;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const shard = document.createElement('span');
        shard.className = 'shard';
        shard.style.width = `${100 / cols}%`;
        shard.style.height = `${100 / rows}%`;
        shard.style.left = `${col * 100 / cols}%`;
        shard.style.top = `${row * 100 / rows}%`;
        shard.style.backgroundImage = "url('assets/profile-photo.jpeg')";
        shard.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
        shard.style.backgroundPosition = `${cols === 1 ? 0 : col * 100 / (cols - 1)}% ${rows === 1 ? 0 : row * 100 / (rows - 1)}%`;
        shard.style.setProperty('--shard-x', `${(Math.random() - .5) * 260}px`);
        shard.style.setProperty('--shard-y', `${(Math.random() - .56) * 300}px`);
        shard.style.setProperty('--shard-r', `${(Math.random() - .5) * 70}deg`);
        shard.style.setProperty('--shard-delay', compactShatter ? '0s' : `${Math.random() * .12}s`);
        front.appendChild(shard);
      }
    }
  };
  const togglePhoto = () => {
    if (shattering) return;
    const flipped = photoFlip.classList.contains('is-flipped');
    if (flipped) {
      photoFlip.classList.remove('is-flipped');
      photoFlip.setAttribute('aria-pressed', 'false');
      return;
    }
    if (motion.matches) {
      photoFlip.classList.add('is-flipped');
      photoFlip.setAttribute('aria-pressed', 'true');
      return;
    }
    shattering = true;
    createShards();
    photoFlip.classList.add('shattering');
    window.setTimeout(() => {
      photoFlip.classList.remove('shattering');
      photoFlip.classList.add('is-flipped');
      photoFlip.setAttribute('aria-pressed', 'true');
      photoFlip.querySelectorAll('.shard').forEach(shard => shard.remove());
      shattering = false;
    }, shatterDuration);
  };
  photoFlip.addEventListener('click', togglePhoto);
  photoFlip.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      togglePhoto();
    }
  });
}

// A small velocity-driven tilt rating card at the end of the page
const ratingCard = document.querySelector('[data-velocity-tilt]');
const velocitySlider = document.querySelector('[data-velocity-rating]');
if (ratingCard) {
  let lastX = 0;
  let lastY = 0;
  let lastTime = 0;
  ratingCard.addEventListener('pointermove', event => {
    if (motion.matches) return;
    const now = performance.now();
    const elapsed = Math.max(16, now - lastTime);
    const velocityX = (event.clientX - lastX) / elapsed;
    const velocityY = (event.clientY - lastY) / elapsed;
    const rotateY = Math.max(-8, Math.min(8, velocityX * 30));
    const rotateX = Math.max(-6, Math.min(6, -velocityY * 22));
    ratingCard.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    lastX = event.clientX;
    lastY = event.clientY;
    lastTime = now;
  });
  ratingCard.addEventListener('pointerleave', () => {
    ratingCard.style.transform = '';
    lastTime = 0;
  });
}
if (velocitySlider) {
  const fill = velocitySlider.querySelector('.velocity-fill');
  const thumb = velocitySlider.querySelector('.velocity-thumb');
  const valueBubble = velocitySlider.querySelector('.velocity-value');
  const note = document.querySelector('.rate-note');
  const storedRating = Number(localStorage.getItem('felix-portfolio-rating'));
  let rating = storedRating > 10 ? Math.round(storedRating / 10) : storedRating || 7;
  let dragging = false;
  let lastX = 0;
  let lastTime = 0;
  const renderRating = value => {
    rating = Math.max(1, Math.min(10, Math.round(value)));
    const progress = ((rating - 1) / 9) * 100;
    velocitySlider.style.setProperty('--velocity-progress', `${progress}%`);
    velocitySlider.setAttribute('aria-valuenow', String(rating));
    if (valueBubble) valueBubble.textContent = String(rating);
    if (note) note.textContent = `Velocity rating: ${rating}/10`;
    localStorage.setItem('felix-portfolio-rating', String(rating));
  };
  const setFromPointer = event => {
    const rect = velocitySlider.getBoundingClientRect();
    const position = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const now = performance.now();
    const speed = Math.abs(event.clientX - lastX) / Math.max(16, now - lastTime);
    const momentum = Math.min(.08, speed * .018);
    const adjustedPosition = Math.min(1, Math.max(0, position + (event.clientX >= lastX ? momentum : -momentum)));
    renderRating(1 + adjustedPosition * 9);
    if (valueBubble) valueBubble.style.setProperty('--bubble-tilt', `${Math.max(-10, Math.min(10, (event.clientX - lastX) * .45))}deg`);
    lastX = event.clientX;
    lastTime = now;
  };
  velocitySlider.addEventListener('pointerdown', event => {
    dragging = true;
    velocitySlider.setPointerCapture?.(event.pointerId);
    setFromPointer(event);
  });
  velocitySlider.addEventListener('pointermove', event => {
    if (dragging) setFromPointer(event);
  });
  const stopDragging = () => { dragging = false; if (valueBubble) valueBubble.style.setProperty('--bubble-tilt', '0deg'); };
  velocitySlider.addEventListener('pointerup', stopDragging);
  velocitySlider.addEventListener('pointercancel', stopDragging);
  velocitySlider.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); renderRating(rating + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); renderRating(rating - 1); }
    if (event.key === 'Home') { event.preventDefault(); renderRating(1); }
    if (event.key === 'End') { event.preventDefault(); renderRating(10); }
  });
  renderRating(rating);
}
