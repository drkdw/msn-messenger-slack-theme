// The Options window: click "MSN Slack" in the title bar. Also plays the sounds.
// Runs inside the Slack page. Your choices are kept in Slack's own storage on your Mac, nothing is sent anywhere.
(() => {
  if (location.hostname !== 'app.slack.com' || window.__msnSettings) return;
  const STORAGE_KEY = 'msn-slack-options';
  const settings = window.__msnSettings = {
    nudgeShake: true,
    nudgeSound: true,
    messageSound: false,
    msnShortcuts: true,
    msnEmoticons: true,
    ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'),
  };

  // ---- Sounds ----
  // start.pl puts the files from the sounds folder in __msnSoundFiles: { name: base64 }.
  // A sound that is still playing stops first, otherwise two at once would be twice as loud.
  const playing = {};
  window.__msnPlay = async name => {
    const audio = new AudioContext();
    const buffer = await audio.decodeAudioData(Uint8Array.fromBase64(window.__msnSoundFiles[name]).buffer);
    playing[name]?.stop();
    const source = playing[name] = new AudioBufferSourceNode(audio, { buffer });
    source.connect(audio.destination);
    source.onended = () => audio.close();
    source.start();
  };

  // ---- Window ----
  // As in the Options window of MSN Messenger 7. The button is only a small arrow, msn.css puts it over the title.
  // Checking a box is silent. The speaker button next to it plays the sound in data-sound, also when the box is off.
  const WINDOW = `
    <button type="button" class="msn-settings-button" title="MSN Slack options" command="toggle-popover" commandfor="msn-settings"></button>
    <section id="msn-settings" class="msn-settings" popover aria-label="MSN Slack options">
      <header><h2>Options</h2><button type="button" class="msn-close" aria-label="Close" command="hide-popover" commandfor="msn-settings">×</button></header>
      <form>
        <h3>Alerts and Sounds</h3>
        <fieldset><legend>Alerts</legend>
          <label><input type="checkbox" name="nudgeShake">Shake the window when I receive a nudge</label></fieldset>
        <fieldset><legend>Sounds</legend>
          <div class="msn-sound"><label><input type="checkbox" name="nudgeSound">Play a sound when I receive a nudge</label>
            <button type="button" class="msn-play" data-sound="nudge" title="Play the nudge sound" aria-label="Play the nudge sound"></button></div>
          <div class="msn-sound"><label><input type="checkbox" name="messageSound">Play a sound when I receive a message</label>
            <button type="button" class="msn-play" data-sound="message" title="Play the message sound" aria-label="Play the message sound"></button></div></fieldset>
        <h3>Messages</h3>
        <fieldset><legend>Emoticons</legend>
          <label><input type="checkbox" name="msnEmoticons">Show MSN emoticons instead of Slack emoji</label>
          <label><input type="checkbox" name="msnShortcuts">Turn MSN shortcuts like (Y) into emoji</label></fieldset>
      </form>
      <button type="button" class="msn-ok" command="hide-popover" commandfor="msn-settings">OK</button>
    </section>`;
  // The pictures are at the end of msn.css.
  const showEmoticons = () => document.documentElement.classList.toggle('msn-emoticons', settings.msnEmoticons);
  function addSettings() {
    showEmoticons();
    document.body.insertAdjacentHTML('beforeend', WINDOW);
    const form = document.querySelector('.msn-settings form');
    for (const box of form.elements) if (box.name) box.checked = settings[box.name];
    form.addEventListener('change', ({ target }) => {
      settings[target.name] = target.checked;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      showEmoticons();
    });
    // Slack can have more than one window: a choice in one also counts in the others.
    addEventListener('storage', ({ key, newValue }) => {
      if (key !== STORAGE_KEY || !newValue) return;
      Object.assign(settings, JSON.parse(newValue));
      for (const box of form.elements) if (box.name) box.checked = settings[box.name];
      showEmoticons();
    });
    form.addEventListener('click', ({ target }) => { if (target.dataset.sound) window.__msnPlay(target.dataset.sound); });
    // A popover closes with Escape by itself, but Slack blocks that key.
    addEventListener('keydown', ({ key }) => { if (key === 'Escape') document.querySelector('.msn-settings').hidePopover(); }, { capture: true });
  }
  document.body ? addSettings() : addEventListener('DOMContentLoaded', addSettings, { once: true });
})();
