<p align="center"><img src="icon.svg" width="128" height="128" alt="The MSN Slack icon: a green and a cream buddy with a butterfly in four bright colors"></p>

# MSN Slack: an MSN Messenger theme for Slack on Mac

Makes the Slack desktop app on your Mac look like MSN Messenger 7.5 from 2005, buddies and nudges included. It uses the Slack app you already have: a small launcher opens it and puts the theme on top. Slack's own code is not changed, the app only gets another icon.

![Slack on a Mac with the MSN Messenger theme: blue title bar, green and red buddies in the contact list and "says:" after every name. The names, pictures and messages are made up.](screenshot.png)

## What you get

- A blue title bar, light MSN colors and "says:" after every name. The theme is always light, also when your Slack is dark.
- Buddies in your list of direct messages:
  - green: online
  - green with a stop sign: online, but do not disturb
  - red: away or offline (Slack does not tell those two apart)
- Two buddies for a public channel. A private channel keeps its lock.
- The nudge: a button in direct messages, next to the formatting buttons. It sends "just sent you a nudge!" and when the other person has MSN Slack too, their Slack window shakes and buzzes. Yours does as well. In regular Slack it is just a message. One nudge per 10 seconds, and none while you are on do not disturb in Slack.
- The MSN shortcuts you still know by heart: `(Y)` becomes 👍, `(B)` becomes 🍺 and `:@` becomes 😡. [See all of them](#msn-shortcuts).
- The original MSN emoticons in place of the Slack emoji, on your own screen only. Others see normal emoji, unless they have MSN Slack too. Turn them off in the Options window.
- The original MSN emoticons in place of the Slack emoji, on your own screen only. Others see normal emoji, unless they have MSN Slack too. Turn them off in the Options window.
- The original MSN emoticons in place of the Slack emoji, on your own screen only. Others see normal emoji, unless they have MSN Slack too. Turn them off in the Options window.
- An Options window like the one from back then: click **MSN Slack** in the title bar. There you choose whether a nudge shakes the window and makes a sound, whether new messages get their own sound instead of Slack's, and whether MSN shortcuts become emoji. The sound for new messages is off until you check it. The speaker button next to a sound lets you hear it first.

## MSN shortcuts

Type a shortcut, then a space or Enter. Capitals or not, both work. They become normal Slack emoji, so everyone sees them, also in regular Slack.

| Emoji | Type | Emoji | Type | Emoji | Type | Emoji | Type |
|:---:|---|:---:|---|:---:|---|:---:|---|
| 🙂 | `:)` | 😄 | `:D` | 😉 | `;)` | 😛 | `:P` |
| 😮 | `:O` | 😞 | `:(` | 😢 | `:'(` | 😐 | `:\|` |
| ❤️ | `<3` `(L)` | 💔 | `</3` `(U)` | 😎 | `(H)` | 😡 | `:@` `:-@` |
| 😳 | `:$` `:-$` | 😕 | `:S` `:-S` `:^)` | 😈 | `(6)` | 😇 | `(A)` |
| 👥 | `(M)` | 😺 | `(@)` | 🐶 | `(&)` | 🌜 | `(S)` |
| ⭐ | `(*)` | 🎞️ | `(~)` | 🎵 | `(8)` | ✉️ | `(E)` |
| 🌹 | `(F)` | 🥀 | `(W)` | 🕑 | `(O)` | 👄 | `(K)` |
| 🎁 | `(G)` | 🎂 | `(^)` | 📷 | `(P)` | 💡 | `(I)` |
| ☕ | `(C)` | 📞 | `(T)` | 🫂 | `({)` `(})` | 🍺 | `(B)` |
| 🍸 | `(D)` | 👦 | `(Z)` | 👧 | `(X)` | 👍 | `(Y)` |
| 👎 | `(N)` | 🦇 | `:[` `:-[` | 🐐 | `(NNH)` | ☀️ | `(#)` |
| 🌈 | `(R)` | 🤐 | `:-#` | 😬 | `8o\|` | 🤓 | `8-\|` |
| 🤨 | `^o)` | 🤢 | `+o(` | 🐌 | `(SN)` | 🐢 | `(TU)` |
| 🍽️ | `(PL)` | 🥣 | `(\|\|)` | 🍕 | `(PI)` | ⚽ | `(SO)` |
| 🚗 | `(AU)` | ✈️ | `(AP)` | ☂️ | `(UM)` | 🏝️ | `(IP)` |
| 🖥️ | `(CO)` | 📱 | `(MP)` | 🐑 | `(BAH)` | 🤔 | `*-)` |
| 🌩️ | `(LI)` | 🥳 | `<:o)` | 🙄 | `8-)` | 🥱 | `\|-)` |
| 🐰 | `('.')` |  |  |  |  |  |  |

- Meant the letters? Press Cmd+Z right after it. Or turn the shortcuts off: click **MSN Slack** in the title bar.
- Inside a word, as in `option(s)`, and in code nothing changes. A list that starts with `(a)` stays a list too.

## Install

You need a Mac with Slack in your Applications folder, from [slack.com](https://slack.com/downloads/mac). Tested on macOS 27 with Slack 4.53. Slack from the App Store is untested.

1. Open **Terminal** (press Cmd+Space, type "Terminal" and press Enter).
2. Paste this line and press Enter. It downloads this project and runs [`install.sh`](install.sh), which you can read first. If Slack is open, it closes and comes back as MSN Slack.

   ```bash
   curl -fsSL https://github.com/drkdw/msn-messenger-slack-theme/archive/refs/heads/main.tar.gz | tar xz -C "$TMPDIR" && sh "$TMPDIR/msn-messenger-slack-theme-main/install.sh"
   ```

3. Sign in once, in your web browser. MSN Slack keeps its own login, separate from your regular Slack.
4. If Slack is pinned in your Dock, drag it out: that icon opens Slack without the theme when Slack is closed. To open MSN Slack later, press Cmd+Space, type "MSN Slack" and press Enter. Not found yet? It is in the `Applications` folder inside your home folder.

Prefer not to paste that line? On this page choose **Code**, **Download ZIP** and unzip it. Type `sh` and a space in Terminal, drag `install.sh` into the Terminal window and press Enter.

### What the installer changes on your Mac

- It adds the MSN Slack app to the `Applications` folder inside your home folder.
- It gives Slack the same icon, because Slack itself is what you see in the Dock. If Slack is pinned there, the installer also clears the Dock's icon cache and restarts the Dock, otherwise the old icon stays. Your apps stay open and your Dock keeps its layout.
- It opens MSN Slack when you log in to your Mac. macOS may ask whether Terminal can control System Events, or tell you that System Events can run in the background: that is for this step.

## Questions

- **How do I update?** Run the install line again. MSN Slack closes and opens again by itself, and you stay signed in.
- **Can I use my own sounds?** Yes. Download this project (**Code**, **Download ZIP**), put `nudge.mp3` or `message.mp3` in the `sounds` folder and run `sh install.sh` in that folder. Your files replace the sounds that come with it. An update with the install line brings the sounds of this project back.
- **Why do I hear a sound while my Mac is on Do Not Disturb?** The sounds and the shaking follow do not disturb in Slack, not Do Not Disturb, Focus or the notification sound setting of your Mac. An app can only read those with far-reaching access to your Mac, which is too much to ask for a sound. Want silence? Pause notifications in Slack, or turn the sounds and the shaking off in the Options window.
- **How do I use regular Slack for a while?** Quit MSN Slack and open Slack. Opening MSN Slack later quits regular Slack again.
- **Why do I see two icons in the Dock?** MSN Slack is pinned there. Drag it out: it only starts Slack, which has its own place in the Dock.
- **Why does Slack have its own icon again?** A Slack update can bring it back. Run the install line again. If that does not help, macOS did not let Terminal change the icon: allow Terminal in **System Settings > Privacy & Security > App Management** and try once more.
- **Why is the theme gone or broken after a Slack update?** Open MSN Slack again. Still wrong? Slack does not officially support themes like this, so an update can break it.
- **How do I stop it from opening at login?** Remove MSN Slack in **System Settings > General > Login Items**. The installer adds it again.
- **Something else?** Look in `~/Library/Logs/msn-slack.log` or open an issue here. The log can contain the name of your Mac account, so check it before you share it.

## Privacy

- To notice a nudge, `messages.js` compares each new message with the nudge text, inside Slack on your Mac. It keeps nothing and sends nothing elsewhere. The only message it ever sends is a nudge, when you click the button.
- When you press space or Enter, `shortcuts.js` checks whether the word before it is an MSN shortcut. It keeps nothing.
- Your choices are kept in Slack's own storage on your Mac.
- It talks to Slack over a direct connection inside your Mac (a pipe). It opens no network port, so other computers cannot reach it.
- Slack blocks that connection for your regular profile, the folder with your login and settings. That is a good protection, so MSN Slack leaves it alone and uses its own profile. This is why you sign in once more.
- Never share the folder `~/Library/Application Support/MSN Slack`: it contains your login.

## Uninstall

1. In MSN Slack, click the workspace name and choose **Sign out**.
2. Open Terminal, paste this line and press Enter:

   ```bash
   curl -fsSL https://github.com/drkdw/msn-messenger-slack-theme/archive/refs/heads/main.tar.gz | tar xz -C "$TMPDIR" && sh "$TMPDIR/msn-messenger-slack-theme-main/install.sh" --uninstall
   ```

3. Open Slack as usual. Your regular login is still there.

This removes the app, its separate profile, its log files and the login item, and gives Slack its own icon back. If Slack is pinned in your Dock, the Dock restarts here too. The download itself is in a temporary folder that macOS cleans up.

## Make your own version

All colors and buddies are in `msn.css`. To see your changes right away, quit MSN Slack, open Terminal in this folder and run `perl start.pl`: every time you save `msn.css`, the open window follows. Happy with it? Run `sh install.sh`.

| File | What it is |
|---|---|
| `install.sh` | Builds and installs the MSN Slack app, or removes it with `--uninstall` |
| `start.pl` | The launcher inside that app: starts Slack and adds the theme, the scripts and the sounds. `perl start.pl --check` tests whether the theme loads |
| `msn.css` | The theme: colors, buddies and window parts |
| `messages.js` | The nudge (button, shaking and sound) and the sound for new messages |
| `shortcuts.js` | The MSN shortcuts and the emoji they become |
| `settings.js` | The Options window, and the player for the sounds |
| `emoticons.js` | The option to show emoji as MSN emoticons. The pictures are at the end of `msn.css` |
| `sounds` | The sounds. Your own `nudge.mp3` or `message.mp3` goes here |
| `icon.svg`, `icon.icns` | The icon: the drawing and the Mac version made from it |
| `screenshot.png` | The picture at the top of this page |

## License and trademarks

Free to use, change and share under the [MIT License](LICENSE), except for the files in `sounds` and the MSN emoticons in `msn.css`.

This is a fan project, not affiliated with or endorsed by Slack or Microsoft. The buddies and other icons were made for this project. The sounds and the MSN emoticons were not: they are not covered by the MIT License and belong to their owners. The emoticons are from Microsoft, taken from [bernzrdo/msn-emoticons](https://github.com/bernzrdo/msn-emoticons).
