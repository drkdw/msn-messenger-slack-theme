// The MSN shortcuts that Slack does not know, such as (y) and :@. Turn them off in the Options window (settings.js).
// Runs inside the Slack page. Your message gets a normal emoji, so everyone sees it, also without this theme.
(() => {
  if (location.hostname !== 'app.slack.com' || window.__msnShortcuts) return;

  // Slack itself already knows :) :D ;) :p :o :( :'( :| and <3
  const SHORTCUTS = window.__msnShortcuts = {
    ':d': '😄', '(h)': '😎', ':@': '😡', ':-@': '😡', ':$': '😳', ':-$': '😳', ':s': '😕', ':-s': '😕', '(6)': '😈', '(a)': '😇',
    '(l)': '❤️', '(u)': '💔', '(m)': '👥', '(@)': '😺', '(&)': '🐶', '(s)': '🌜', '(*)': '⭐', '(~)': '🎞️', '(8)': '🎵', '(e)': '✉️',
    '(f)': '🌹', '(w)': '🥀', '(o)': '🕑', '(k)': '👄', '(g)': '🎁', '(^)': '🎂', '(p)': '📷', '(i)': '💡', '(c)': '☕', '(t)': '📞',
    '({)': '🫂', '(})': '🫂', '(b)': '🍺', '(d)': '🍸', '(z)': '👦', '(x)': '👧', '(y)': '👍', '(n)': '👎', ':[': '🦇', ':-[': '🦇',
    '(nnh)': '🐐', '(#)': '☀️', '(r)': '🌈', ':-#': '🤐', '8o|': '😬', '8-|': '🤓', '^o)': '🤨', '+o(': '🤢', '(sn)': '🐌', '(tu)': '🐢',
    '(pl)': '🍽️', '(||)': '🥣', '(pi)': '🍕', '(so)': '⚽', '(au)': '🚗', '(ap)': '✈️', '(um)': '☂️', '(ip)': '🏝️', '(co)': '🖥️',
    '(mp)': '📱', '(bah)': '🐑', ':^)': '😕', '*-)': '🤔', '(li)': '🌩️', '<:o)': '🥳', '8-)': '🙄', '|-)': '🥱', "('.')": '🐰',
  };
  // "(a) first" at the start of a line is more likely a list than an angel.
  const LIST_ITEM = /^\([a-ei68]\)$/i;

  let undone = false;

  // Space or Enter after a shortcut puts the emoji in its place. The key then does what it always does.
  // Not earlier: a text expander such as Espanso may be replacing the same letters.
  addEventListener('keydown', event => {
    const { key, target, isComposing, metaKey, ctrlKey, altKey, shiftKey } = event;
    if (metaKey && key === 'z') undone = true;    // Cmd+Z: you meant the letters, so leave them alone this time
    if ((key !== ' ' && key !== 'Enter') || isComposing || metaKey || ctrlKey || altKey) return;
    const skip = undone || !window.__msnSettings.msnShortcuts;
    undone = false;
    if (skip) return;
    const box = target.closest?.('.ql-editor');
    const selection = getSelection(), { anchorNode: node, anchorOffset: end } = selection;
    if (!box || !selection.isCollapsed || node?.nodeType !== Node.TEXT_NODE || node.parentElement.closest('code, pre, .ql-code-block')) return;
    const typed = node.data.slice(0, end).match(/\S+$/)?.[0] ?? '';
    const shortcut = typed.toLowerCase().replace(/[\u2018\u2019]/g, "'");    // Slack makes quotes curly
    if (!Object.hasOwn(SHORTCUTS, shortcut)) return;
    if (key === ' ' && LIST_ITEM.test(typed) && typed.length === end && !node.previousSibling) return;
    box.parentElement.__quill?.history?.cutoff?.();    // Slack's text editor: Cmd+Z then only takes back the emoji
    selection.setBaseAndExtent(node, end - typed.length, node, end);
    document.execCommand('insertText', false, SHORTCUTS[shortcut]);
    if (key === ' ') return;
    // Slack draws the emoji after about 15 ms, so Enter comes a moment later.
    event.preventDefault();
    event.stopImmediatePropagation();
    setTimeout(() => target.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, keyCode: 13, shiftKey, bubbles: true, cancelable: true })), 50);
  }, { capture: true });
})();
