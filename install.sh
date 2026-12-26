#!/bin/sh
# Builds "MSN Slack.app" on this Mac. Everything it needs is copied into the app, this folder can go afterwards.
# Also gives Slack.app the same icon, because Slack itself is what you see in the Dock, and opens MSN Slack when you
# log in to your Mac. Quits Slack along the way and opens MSN Slack at the end, so icon and theme show up together.
# Usage: sh install.sh
#        sh install.sh --uninstall   undoes all of that and removes the app, its own Slack profile (with that login) and
#                                    its log files; your regular Slack login stays as is
set -eu
cd "$(dirname "$0")"
APP="${HOME:?}/Applications/MSN Slack.app"
SLACK_APP=/Applications/Slack.app
fail() { echo "$1" >&2; exit 1; }
# quit_slack <pgrep options>   quits the Slack that matches and waits until it is closed, fails after 20 seconds
# Asks again every 5 seconds: Slack ignores it while it is still starting.
# Only your own: someone else can be logged in on this Mac with Slack open.
quit_slack() {
  for try in $(seq 0 79); do
    pgrep -U "$(id -u)" "$@" >/dev/null || return 0
    [ $((try % 20)) -ne 0 ] || pkill -TERM -U "$(id -u)" "$@" || true
    sleep 0.25
  done
  return 1
}
# set_slack_icon <icon file>   gives Slack.app that icon, the same as pasting it in Finder's Get Info window
# set_slack_icon               brings back Slack's own icon
# macOS still accepts the app as signed by Slack. Fails when macOS does not let Terminal change other apps.
set_slack_icon() {
  [ "$(osascript -l JavaScript - "$SLACK_APP" "$@" <<'JXA' 2>/dev/null
function run([appPath, iconPath]) {
  ObjC.import('AppKit');
  const icon = iconPath ? $.NSImage.alloc.initWithContentsOfFile(iconPath) : $();
  return $.NSWorkspace.sharedWorkspace.setIconForFileOptions(icon, appPath, 0);
}
JXA
  )" = true ] || return 1
  # The Dock remembers the old icon of a pinned app, even after a restart. So remove its icon cache, which it builds
  # again by itself, and restart it. Apps stay open.
  if defaults export com.apple.dock - | grep -q "file://$SLACK_APP/"; then
    rm -f "$(getconf DARWIN_USER_CACHE_DIR)com.apple.dock.iconcache"
    killall Dock || true
  fi
}

# ---- Uninstall ----
if [ "${1:-}" = --uninstall ]; then
  PROFILE="$HOME/Library/Application Support/MSN Slack"
  # Only quits the themed Slack, recognised by its own profile folder.
  quit_slack -f "Slack.app/Contents/.*--user-data-dir=$PROFILE" || fail "Slack did not quit. Quit it yourself and try again."

  if [ -d "$SLACK_APP" ]; then
    set_slack_icon || echo "Could not bring back Slack's own icon. In Finder: select Slack, press Cmd+I, click the small icon at the top left and press Backspace."
  fi
  osascript -e 'tell application "System Events" to delete (every login item whose name is "MSN Slack")' >/dev/null 2>&1 ||
    echo "Could not remove the login item. Remove MSN Slack in System Settings > General > Login Items."
  rm -rf "$APP" "$PROFILE" "$HOME/Library/Logs/msn-slack.log" "$HOME/Library/Logs/msn-slack.lock"
  echo "MSN Slack is gone. Open Slack as usual."
  echo "Is MSN Slack still pinned in your Dock? Drag it out."
  exit 0
fi

# ---- Install ----
[ -d "$SLACK_APP" ] || fail "Slack is not in your Applications folder. Install it first: https://slack.com/downloads/mac"
[ ! -d "$SLACK_APP/Contents/_MASReceipt" ] || echo "Note: you have Slack from the App Store, which is untested. If it fails, use the version from slack.com."

BUILD_FOLDER="$(mktemp -d)"
trap 'rm -rf "$BUILD_FOLDER"' EXIT
NEW_APP="$BUILD_FOLDER/MSN Slack.app"
# A small app that starts start.pl in the background and closes again, without its own Dock entry.
osacompile -o "$NEW_APP" 2>/dev/null -e 'do shell script "mkdir -p ~/Library/Logs; /usr/bin/perl " & quoted form of POSIX path of (path to resource "start.pl") & " >> ~/Library/Logs/msn-slack.log 2>&1 &"' ||
  fail "Could not build the MSN Slack app. Nothing was changed."
cp -RX start.pl msn.css ./*.js sounds "$NEW_APP/Contents/Resources/"
cp -X icon.icns "$NEW_APP/Contents/Resources/applet.icns"
# Without this key macOS uses our icon instead of the generic script icon.
plutil -remove CFBundleIconName "$NEW_APP/Contents/Info.plist" 2>/dev/null || true
plutil -replace LSUIElement -bool true "$NEW_APP/Contents/Info.plist"
codesign --force -s - "$NEW_APP" 2>/dev/null || fail "Could not sign the MSN Slack app. Nothing was changed."

# Only now, so a failed build leaves Slack open. Regular or themed: an open MSN Slack would keep running the old version.
echo "Slack closes now and comes back as MSN Slack."
quit_slack -x Slack || fail "Slack did not quit. Quit it yourself and try again. Nothing was changed."

# Put the finished app in place, replacing an older version.
mkdir -p "$HOME/Applications"
rm -rf "$APP"
mv "$NEW_APP" "$APP"

set_slack_icon "$PWD/icon.icns" ||
  echo "Note: macOS did not allow a new icon for Slack, so the Dock keeps showing Slack's own icon. See the README."
# Open MSN Slack when the user logs in to the Mac.
osascript - "$APP" >/dev/null 2>&1 <<'APPLESCRIPT' ||
on run {app_path}
  tell application "System Events"
    if not (exists login item "MSN Slack") then make login item at end with properties {path:app_path, hidden:false}
  end tell
end run
APPLESCRIPT
  echo "Note: MSN Slack will not open by itself when you log in. Add it in System Settings > General > Login Items."

echo "Done: $APP"
open "$APP" || echo "Note: MSN Slack did not open by itself. Open it from the Applications folder inside your home folder."
echo "First time? Sign in once in MSN Slack. Is Slack pinned in your Dock? Drag it out: that icon opens Slack without the theme."
