document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('media-modal');
  const modalContent = document.getElementById('modal-content');
  const closeBtn = modal.querySelector('.modal-close');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let closeTimer = null;

  /* ---------- Lightbox ---------- */
  const openModal = (node, extraClass) => {
    clearTimeout(closeTimer);
    // Pause any inline videos so audio doesn't overlap the lightbox
    document.querySelectorAll('.project-video').forEach(v => v.pause());
    modalContent.replaceChildren(node);
    modalContent.className = 'modal-content-container' + (extraClass ? ' ' + extraClass : '');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    // Force a frame so the opening transition runs
    requestAnimationFrame(() => modal.classList.add('open'));
  };

  const closeModal = () => {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    const media = modalContent.querySelector('video');
    if (media) media.pause();
    closeTimer = setTimeout(() => modalContent.replaceChildren(), reduceMotion ? 0 : 300);
  };

  document.querySelectorAll('.project-img, .grid-img, .project-video').forEach(media => {
    media.addEventListener('click', (e) => {
      // Let clicks on the native video control bar work normally
      if (media.tagName === 'VIDEO' && e.offsetY > media.clientHeight - 48) return;

      if (media.tagName === 'IMG') {
        const img = document.createElement('img');
        img.src = media.currentSrc || media.src;
        img.alt = media.alt;
        openModal(img);
      } else {
        e.preventDefault();
        const video = document.createElement('video');
        video.src = media.querySelector('source').src;
        video.controls = true;
        video.autoplay = true;
        video.currentTime = media.currentTime || 0;
        openModal(video);
      }
    });
  });

  // Expandable embedded site preview
  document.querySelectorAll('.site-preview-expand').forEach(btn => {
    btn.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = btn.dataset.src;
      frame.title = 'Project report';
      openModal(frame, 'modal-site');
    });
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === modalContent) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* ---------- Scroll reveal ---------- */
  const revealTargets = document.querySelectorAll('.timeline-item, .timeline-label, .resource-block, .section > h2, .section > p');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ---------- Active nav link while scrolling ---------- */
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = [...navLinks].map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }
});
