/**
 * Swap a video thumbnail for the real YouTube player once the visitor asks for it.
 * Keeps the third-party player (and its cookies) off the page until then.
 */
function playVideo(button) {
  const id = button.dataset.videoId;
  if (!id || !/^[\w-]{6,20}$/.test(id)) return;
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
  iframe.title = button.getAttribute('aria-label') || 'Robot demonstration video';
  iframe.allow =
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  iframe.allowFullscreen = true;
  button.replaceWith(iframe);
  iframe.focus();
}

document.addEventListener('click', (event) => {
  const button = event.target.closest?.('.video-facade');
  if (button) playVideo(button);
});
