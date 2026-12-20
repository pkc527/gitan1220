(() => {
  'use strict';
  const audio = document.getElementById('piano');
  const toggle = document.getElementById('music-toggle');
  const label = document.getElementById('music-label');
  const videos = Array.from(document.querySelectorAll('video'));
  audio.volume = 0.36;
  let musicWanted = true;
  let resumeMusic = false;
  const videoPlaying = () => videos.some(v => !v.paused && !v.ended);

  function syncMusic() {
    const playing = !audio.paused;
    toggle.setAttribute('aria-pressed', String(playing));
    label.textContent = playing ? '피아노 BGM 끄기' : '피아노 BGM 켜기';
  }
  audio.addEventListener('play', syncMusic);
  audio.addEventListener('pause', syncMusic);
  audio.addEventListener('error', syncMusic);

  async function playMusic() {
    if (videoPlaying()) return;
    try { await audio.play(); } catch { syncMusic(); }
  }
  toggle.addEventListener('click', async () => {
    if (!audio.paused) {
      musicWanted = false; resumeMusic = false; audio.pause();
    } else if (videoPlaying()) {
      musicWanted = true; resumeMusic = true;
      videos.forEach(v => { if (!v.paused) v.pause(); });
      await playMusic();
    } else {
      musicWanted = true; await playMusic();
    }
  });
  // Some browsers allow autoplay; most mobile browsers require a tap of the music button.
  playMusic();

  videos.forEach(v => {
    v.addEventListener('play', () => {
      if (!audio.paused) { resumeMusic = musicWanted; audio.pause(); }
      videos.forEach(other => { if (other !== v && !other.paused) other.pause(); });
    });
    const resume = () => {
      if (!videoPlaying() && resumeMusic && musicWanted) {
        resumeMusic = false;
        playMusic();
      }
    };
    v.addEventListener('pause', resume);
    v.addEventListener('ended', resume);
  });

  const dialog = document.getElementById('photo-dialog');
  const image = document.getElementById('dialog-image');
  const wrap = document.getElementById('dialog-image-wrap');
  const caption = document.getElementById('dialog-caption');
  let previousFocus = null;
  document.querySelectorAll('[data-photo]').forEach(button => {
    button.addEventListener('click', () => {
      previousFocus = button;
      wrap.classList.toggle('rotated', button.dataset.rotate === 'true');
      image.src = button.dataset.photo;
      image.alt = button.dataset.caption || '';
      caption.textContent = button.dataset.caption || '';
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else window.open(button.dataset.photo, '_blank', 'noopener');
    });
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (previousFocus) previousFocus.focus(); });
})();
