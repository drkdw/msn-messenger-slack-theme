// The MSN shortcuts, such as (y) and :@, become emoji. Turn them off in the Options window (settings.js).
// Runs inside the Slack page. Your message gets a normal emoji, so everyone sees it, also without this theme.
(() => {
  if (location.hostname !== 'app.slack.com' || window.__msnShortcuts) return;

  // The first line is also in Slack itself. It is here too, so that Backspace brings back the letters for every shortcut.
  const SHORTCUTS = window.__msnShortcuts = {
    ':)': '🙂', ':d': '😄', ';)': '😉', ':p': '😛', ':o': '😮', ':(': '😞', ":'(": '😢', ':|': '😐', '<3': '❤️', '</3': '💔',
    '(h)': '😎', ':@': '😡', ':-@': '😡', ':$': '😳', ':-$': '😳', ':s': '😕', ':-s': '😕', '(6)': '😈', '(a)': '😇',
    '(l)': '❤️', '(u)': '💔', '(m)': '👥', '(@)': '😺', '(&)': '🐶', '(s)': '🌜', '(*)': '⭐', '(~)': '🎞️', '(8)': '🎵', '(e)': '✉️',
    '(f)': '🌹', '(w)': '🥀', '(o)': '🕑', '(k)': '👄', '(g)': '🎁', '(^)': '🎂', '(p)': '📷', '(i)': '💡', '(c)': '☕', '(t)': '📞',
    '({)': '🫂', '(})': '🫂', '(b)': '🍺', '(d)': '🍸', '(z)': '👦', '(x)': '👧', '(y)': '👍', '(n)': '👎', ':[': '🦇', ':-[': '🦇',
    '(nnh)': '🐐', '(#)': '☀️', '(r)': '🌈', ':-#': '🤐', '8o|': '😬', '8-|': '🤓', '^o)': '🤨', '+o(': '🤢', '(sn)': '🐌', '(tu)': '🐢',
    '(pl)': '🍽️', '(||)': '🥣', '(pi)': '🍕', '(so)': '⚽', '(au)': '🚗', '(ap)': '✈️', '(um)': '☂️', '(ip)': '🏝️', '(co)': '🖥️',
    '(mp)': '📱', '(bah)': '🐑', ':^)': '😕', '*-)': '🤔', '(li)': '🌩️', '<:o)': '🥳', '8-)': '🙄', '|-)': '🥱', "('.')": '🐰',
  };
  let last = '';    // what the previous key did: 'emoji' or 'undone'
  addEventListener('pointerdown', () => { last = ''; }, { capture: true });

  // Space or Enter after a shortcut puts the emoji in its place. The key then does what it always does.
  // Not earlier: a text expander such as Espanso may be replacing the same letters.
  addEventListener('keydown', event => {
    const { key, target, isComposing, metaKey, ctrlKey, altKey, shiftKey } = event;
    if (/^(Meta|Shift|Alt|Control|CapsLock)$/.test(key)) return;
    const before = last;
    last = metaKey && key === 'z' ? 'undone' : '';
    const history = target.closest?.('.ql-container')?.__quill?.history;    // of Slack's text editor
    if (isComposing || metaKey || ctrlKey || altKey) return;
    // Backspace right after the emoji, or Cmd+Z: you meant the letters. They come back and stay letters.
    if (key === 'Backspace' && before === 'emoji' && history) {
      event.preventDefault();
      event.stopImmediatePropagation();
      history.undo();
      last = 'undone';
      return;
    }
    if ((key !== ' ' && key !== 'Enter') || before === 'undone' || !window.__msnSettings.msnShortcuts) return;
    const selection = getSelection(), { anchorNode: node, anchorOffset: end } = selection;
    if (!target.closest?.('.ql-editor') || !selection.isCollapsed || node?.nodeType !== Node.TEXT_NODE || node.parentElement.closest('code, pre, .ql-code-block')) return;
    const typed = node.data.slice(0, end).match(/\S+$/)?.[0] ?? '';
    const shortcut = typed.toLowerCase().replace(/[\u2018\u2019]/g, "'");    // Slack makes quotes curly
    if (!Object.hasOwn(SHORTCUTS, shortcut)) return;
    history?.cutoff();    // so that undo only takes back the emoji
    selection.setBaseAndExtent(node, end - typed.length, node, end);
    document.execCommand('insertText', false, SHORTCUTS[shortcut]);
    if (key === ' ') { last = 'emoji'; return; }
    // Slack draws the emoji after about 15 ms, so Enter comes a moment later.
    event.preventDefault();
    event.stopImmediatePropagation();
    setTimeout(() => target.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, keyCode: 13, shiftKey, bubbles: true, cancelable: true })), 50);
  }, { capture: true });
})();
