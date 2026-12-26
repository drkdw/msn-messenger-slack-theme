#!/usr/bin/perl
# Starts the official Slack Mac app with the theme on top: msn.css, every .js file next to this script and the sounds.
# This script does not change the app.
# All of it goes in over a private pipe (--remote-debugging-pipe): no network port, only this process can use it.
# Slack refuses that pipe on its default profile (protects your session), so the theme has its own profile
# where you sign in once. Never point $PROFILE at the default profile or copy that one here.
# Perl with core modules only, because every Mac has it.
# Usage: perl start.pl           start Slack with the theme (quits regular Slack first, only comes to the front if the
#                                themed Slack is already open)
#        perl start.pl --check   test with an empty temporary profile, your own Slack stays untouched
use strict;
use warnings;
use Fcntl qw(:flock);
use File::Basename qw(basename);
use File::Glob qw(bsd_glob);
use File::Temp qw(tempdir);
use FindBin qw($RealBin);
use IO::Select;
use JSON::PP;
use MIME::Base64 qw(encode_base64);
use POSIX ();
use Time::HiRes qw(sleep);

my $SLACK      = '/Applications/Slack.app/Contents/MacOS/Slack';
my $CSS_FILE   = "$RealBin/msn.css";
my $check_only = grep { $_ eq '--check' } @ARGV;
my $PROFILE    = $check_only ? tempdir('msn-slack-XXXXXX', TMPDIR => 1, CLEANUP => 1)
                             : "$ENV{HOME}/Library/Application Support/MSN Slack";

sub fail {
  my ($text) = @_;
  print STDERR "$text\n";
  system('osascript', '-e', 'on run a', '-e', 'display alert "MSN Slack" message (item 1 of a)', '-e', 'end run', $text) unless $check_only;
  exit 1;
}

# ---- Make sure no other Slack is running ----
my $lock;
fail('Slack is not in your Applications folder. Install it first from slack.com.') unless -x $SLACK;
if (!$check_only) {
  # One launcher at a time, held until Slack closes. Otherwise a second click during startup opens a second Slack.
  open $lock, '>', "$ENV{HOME}/Library/Logs/msn-slack.lock" or fail("lock: $!");
  my $got_lock;
  for (1 .. 8) { last if $got_lock = flock($lock, LOCK_EX | LOCK_NB); sleep 0.1 }    # short wait: Slack may be closing
  if (!$got_lock) {
    # Already open: bring it to the front. Still starting up: nothing to do.
    my $already_open = index(`ps -axo command`, "$SLACK --remote-debugging-pipe --user-data-dir=$PROFILE") >= 0;
    system('open', '-a', '/Applications/Slack.app') if $already_open;
    exit 0;
  }
  truncate STDERR, 0 if -f STDERR;    # start with an empty log, but not when a second click ends above
  # $< is your user ID: leave the Slack of someone else who is logged in on this Mac alone.
  # Asks again every 5 seconds: Slack ignores it while it is still starting, such as right after you log in.
  my $tries = 80;
  while (system("pgrep -U $< -x Slack >/dev/null") == 0) {
    fail('Slack did not quit. Quit Slack yourself and try again.') unless $tries;
    system("pkill -TERM -U $< -x Slack") if $tries-- % 20 == 0;
    sleep 0.25;
  }
}

# ---- Start Slack with the private pipe ----
# Slack reads commands on file descriptor 3 and answers on 4. Perl closes everything above $^F when Slack starts, and
# during --check the first pipe already is number 3.
$^F = 3;
$SIG{PIPE} = 'IGNORE';
pipe(my $command_reader, my $command_writer) or fail("pipe: $!");
pipe(my $answer_reader, my $answer_writer) or fail("pipe: $!");
my $slack_pid = fork() // fail("fork: $!");
if (!$slack_pid) {
  POSIX::dup2(fileno($command_reader), 3);
  POSIX::dup2(fileno($answer_writer), 4);
  open STDIN,  '<', '/dev/null';
  open STDOUT, '>', '/dev/null';
  exec $SLACK, '--remote-debugging-pipe', "--user-data-dir=$PROFILE" or POSIX::_exit(127);
}
close $command_reader;
close $answer_writer;
$command_writer->autoflush(1);

# ---- Talk to Slack: Chrome DevTools Protocol, JSON messages that each end with a zero byte ----
my $json        = JSON::PP->new->utf8->ascii->allow_nonref;
my $next_id     = 0;
my %waiting;     # message id => what to do with the answer
my %sessions;    # open Slack pages that have the theme

sub send_command {
  my ($method, $params, $session, $on_answer) = @_;
  $waiting{ ++$next_id } = $on_answer;
  print $command_writer $json->encode({ id => $next_id, method => $method, params => $params, $session ? (sessionId => $session) : () }), "\0";
}

# ---- Put the theme on every Slack page ----
# Runs inside the Slack page. A stylesheet made in JavaScript (new CSSStyleSheet) is not blocked by Slack's
# content security policy (CSP).
# The theme is made for light mode, so a dark Slack is switched to light and kept there.
my $PAGE_SCRIPT = <<'JS';
function (css) {
  if (location.hostname !== 'app.slack.com') return;
  if (window.__msnSheet) return window.__msnSheet.replaceSync(css);    // msn.css was saved
  const sheet = window.__msnSheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  document.adoptedStyleSheets.push(sheet);
  const light = () => document.body.classList.replace('sk-client-theme--dark', 'sk-client-theme--light');
  const watch = () => { light(); new MutationObserver(light).observe(document.body, { attributeFilter: ['class'] }); };
  document.body ? watch() : addEventListener('DOMContentLoaded', watch, { once: true });
}
JS

sub read_file {
  my ($file, $layer) = @_;
  open my $fh, "<$layer", $file or return '';
  local $/;
  return scalar <$fh>;
}
sub theme_script {
  my $css = read_file($CSS_FILE, ':encoding(UTF-8)') or return '';
  # sounds/nudge.mp3 becomes nudge. A wav works too, but an mp3 with the same name wins.
  my %sounds = map { basename($_, '.wav', '.mp3') => encode_base64(read_file($_, ':raw'), '') } bsd_glob("$RealBin/sounds/*.wav"), bsd_glob("$RealBin/sounds/*.mp3");
  return join ";\n", "($PAGE_SCRIPT)(" . $json->encode($css) . ')', 'window.__msnSoundFiles = ' . $json->encode(\%sounds),
    map { read_file($_, ':encoding(UTF-8)') } bsd_glob("$RealBin/*.js");
}

sub apply_theme {
  my ($session) = @_;
  my $script = theme_script() or return;
  my $tab = $sessions{$session};
  send_command('Page.removeScriptToEvaluateOnNewDocument', { identifier => $tab->{script} }, $session) if $tab->{script};
  send_command('Page.addScriptToEvaluateOnNewDocument', { source => $script }, $session, sub { $tab->{script} = $_[0]{result}{identifier} });
  send_command('Runtime.evaluate', { expression => $script }, $session);
}

sub on_event {
  my ($method, $params) = @_;
  # Target.setAutoAttach would be shorter, but then a second Slack window stays black.
  if ($method eq 'Target.targetCreated' && $params->{targetInfo}{type} eq 'page') {
    send_command('Target.attachToTarget', { targetId => $params->{targetInfo}{targetId}, flatten => JSON::PP::true });
  } elsif ($method eq 'Target.attachedToTarget') {
    $sessions{ $params->{sessionId} } = {};
    send_command('Page.enable', {}, $params->{sessionId});
    apply_theme($params->{sessionId});
  } elsif ($method eq 'Target.detachedFromTarget') {
    delete $sessions{ $params->{sessionId} };
  }
}

sub finish_check {
  my ($ok) = @_;
  print $ok ? "OK: theme loaded, also after a reload\n" : "FAILED: theme not loaded\n";
  kill 'TERM', $slack_pid;
  waitpid $slack_pid, 0;
  exit($ok ? 0 : 1);
}
# For --check: the theme and the scripts must be there, and still be there after a reload (new page load = new timeOrigin).
my $first_load;
my $THEME_LOADED_AT = q{window.__msnMessages && window.__msnSettings && window.__msnShortcuts && window.__msnSoundFiles.nudge && document.body && getComputedStyle(document.body).getPropertyValue('--msn-sky').trim() ? performance.timeOrigin : 0};
sub check_theme {
  for my $session (keys %sessions) {
    send_command('Runtime.evaluate', { expression => $THEME_LOADED_AT, returnByValue => JSON::PP::true }, $session, sub {
      my $loaded = $_[0]{result}{result}{value} or return;
      if (!$first_load) { $first_load = $loaded; send_command('Page.reload', {}, $session) }
      elsif ($loaded != $first_load) { finish_check(1) }
    });
  }
}

# ---- Keep running until Slack closes ----
send_command('Target.setDiscoverTargets', { discover => JSON::PP::true });
my $select         = IO::Select->new($answer_reader);
my $buffer         = '';
my $css_changed_at = (stat $CSS_FILE)[9] // 0;
my $last_tick      = time;
my $deadline       = time + 40;    # only for --check
while (1) {
  if ($select->can_read(1)) {
    sysread($answer_reader, $buffer, 65536, length $buffer) or last;    # Slack closed
    while ((my $end = index($buffer, "\0")) >= 0) {
      my $msg = $json->decode(substr($buffer, 0, $end));
      substr($buffer, 0, $end + 1, '');
      if ($msg->{id}) { my $on_answer = delete $waiting{ $msg->{id} }; $on_answer->($msg) if $on_answer }
      else            { on_event($msg->{method}, $msg->{params}) }
    }
  }
  next if time - $last_tick < 1;
  $last_tick = time;
  # Saving msn.css updates the open window right away.
  my $changed = (stat $CSS_FILE)[9] // $css_changed_at;
  if ($changed != $css_changed_at) { $css_changed_at = $changed; apply_theme($_) for keys %sessions }
  if ($check_only) { finish_check(0) if time > $deadline; check_theme() }
}
waitpid $slack_pid, 0;
my $code = $? >> 8;
finish_check(0) if $check_only;
fail("Slack stopped with error $code. See ~/Library/Logs/msn-slack.log.") if $code;
