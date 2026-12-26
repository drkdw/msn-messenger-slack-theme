// The nudge and the sound for new messages.
// A nudge is a normal direct message with the text below. When one comes in, the Slack window shakes and buzzes.
// In Slack without this theme it is just a message.
// Runs inside the Slack page. Messages are only compared with that text, nothing is stored or sent elsewhere.
(() => {
  if (location.hostname !== 'app.slack.com' || window.__msnMessages) return;
  window.__msnMessages = true;
  const NUDGE = 'just sent you a nudge!';
  const PAUSE = 10_000;    // at most one nudge per 10 seconds, both sending and shaking
  let lastShake = -PAUSE;
  let slackSilentUntil = 0;

  const doNotDisturb = () => document.querySelector('[data-qa-presence-self="true"][data-qa-presence-dnd="true"]');

  // ---- Receive ----
  // Slack gets new messages over a WebSocket. Listening there also catches a nudge in a conversation that is not open.
  window.WebSocket = class extends WebSocket {
    constructor(...args) {
      super(...args);
      this.addEventListener('message', ({ data }) => {
        if (typeof data !== 'string') return;
        const isNudge = data.includes(NUDGE);
        if (!isNudge && !data.includes('"desktop_notification"')) return;
        const { type, subtype, channel, text } = JSON.parse(data);
        // D = direct message between two people. An edited message has a subtype.
        if (type === 'message' && !subtype && channel?.startsWith('D') && text?.startsWith(NUDGE)) receiveNudge();
        // Slack sends this one next to every message it wants to notify you about.
        if (type === 'desktop_notification') receiveNotification(channel, isNudge);
      });
    }
  };

  function receiveNudge() {
    if (doNotDisturb() || performance.now() - lastShake < PAUSE) return;
    lastShake = performance.now();
    if (window.__msnSettings.nudgeSound) window.__msnPlay('nudge');
    if (window.__msnSettings.nudgeShake && !matchMedia('(prefers-reduced-motion: reduce)').matches) shake();
  }

  function shake() {
    const [x, y] = [screenX, screenY];
    const offset = () => Math.round(Math.random() * 16 - 8);
    const timer = setInterval(() => moveTo(x + offset(), y + offset()), 30);
    setTimeout(() => { clearInterval(timer); moveTo(x, y); }, 700);
  }

  // Plays our sound and keeps Slack's own sound quiet for a moment. A nudge already has its own sound.
  function receiveNotification(channel, isNudge) {
    const { nudgeSound, messageSound } = window.__msnSettings;
    if (!(isNudge ? nudgeSound : messageSound)) return;
    slackSilentUntil = performance.now() + 3000;
    const alreadyReading = document.hasFocus() && location.pathname.includes(channel);
    if (!isNudge && !doNotDisturb() && !alreadyReading) window.__msnPlay('message');
  }

  // Slack plays its sounds with <audio> elements that are not on the page, unlike a voice message you play yourself.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const isSlackSound = !this.isConnected && /slack[^/]*\.com\/.*\.mp3/.test(this.src);
    if (!isSlackSound || performance.now() > slackSilentUntil) return play.call(this);
    setTimeout(() => this.dispatchEvent(new Event('ended')));
    return Promise.resolve();
  };

  // ---- Send ----
  // The button sits outside Slack's own message box, msn.css puts it with the formatting buttons.
  function addButton() {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'msn-nudge', title: 'Send a nudge' });
    const showInDirectMessages = () => { button.hidden = !/\/D[A-Z0-9]+/.test(location.pathname); };
    button.addEventListener('click', () => {
      // Only with an empty box, otherwise your unsent text or picture would go along.
      const box = document.querySelector('.p-message_pane_input .ql-editor.ql-blank');
      const send = document.querySelector('.p-message_pane_input [data-qa="texty_send_button"]');
      if (!box || send?.ariaDisabled === 'false') return;
      button.disabled = true;
      setTimeout(() => { button.disabled = false; }, PAUSE);
      box.focus();
      document.execCommand('insertText', false, `${NUDGE} 🔔`);
      // Slack needs a moment to switch its Send button on.
      setTimeout(() => send?.click(), 200);
    });
    navigation.addEventListener('currententrychange', showInDirectMessages);
    showInDirectMessages();
    document.body.append(button);
  }
  document.body ? addButton() : addEventListener('DOMContentLoaded', addButton, { once: true });
})();
