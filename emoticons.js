// Adds "Show emoji as MSN emoticons" to the Options window of the theme. The pictures are in emoticons.css.
(() => {
  if (location.hostname !== 'app.slack.com' || window.__msnEmoticons) return;
  window.__msnEmoticons = true;
  const start = () => {
    const settings = window.__msnSettings;
    settings.msnEmoticons ??= true;
    const show = () => document.documentElement.classList.toggle('msn-emoticons', settings.msnEmoticons);
    show();
    const form = document.querySelector('.msn-settings form');
    form.querySelector('fieldset:last-of-type').insertAdjacentHTML('beforeend', '<label><input type="checkbox" name="msnEmoticons">Show emoji as MSN emoticons</label>');
    form.elements.msnEmoticons.checked = settings.msnEmoticons;
    // The theme saves the choice in its own listener on the form, which was added first.
    form.addEventListener('change', show);
  };
  // One step later than the theme, so its Options window is there.
  const later = () => setTimeout(start);
  document.body ? later() : addEventListener('DOMContentLoaded', later, { once: true });
})();
