#!/bin/zsh
# motion-pro · run one ExtendScript in an already-open After Effects (macOS). Never launches AE.
#   AE_APP="Adobe After Effects 2027" ae_run.sh script.jsx [args.json]
# - syntax check with node before touching AE
# - one script at a time (lock); a second call while AE is busy opens a blocking dialog
# - the script runs inside try/catch: errors come back as text (exit 4), never as a modal
# - args.json -> MP.args(); MP.log() lines are printed here
set -e
AE_APP="${AE_APP:-Adobe After Effects 2027}"
J="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
D="$(cd "$(dirname "$0")" && pwd)"
W="${MP_RUN_DIR:-${TMPDIR:-/tmp}/motion-pro-run}"; mkdir -p "$W"
LOG="$W/_log.txt"
pgrep -fq "$AE_APP" || pgrep -xq "After Effects" || { echo "After Effects is not open"; exit 1; }

# 1) syntax (lib + script) without touching AE
CHK="$W/_chk_$$.js"
cat "$D/lib.jsx" "$J" | grep -v '^#include' > "$CHK"
node --check "$CHK" || { rm -f "$CHK"; echo "SYNTAX ERROR"; exit 2; }
rm -f "$CHK"

# 2) one at a time
L="$W/_lock.d"; n=0
until mkdir "$L" 2>/dev/null; do n=$((n+1)); [ $n -gt 60 ] && { echo "lock busy ($L): another script is running, or remove it if a run died"; exit 3; }; sleep 2; done
G="$W/_guard_$$.jsx"; S="$W/_status_$$.txt"
trap 'rmdir "$L" 2>/dev/null; rm -f "$G" "$S"' EXIT
: > "$LOG"; : > "$S"
if [ -n "${2:-}" ]; then python3 -m json.tool "$2" > /dev/null || { echo "invalid args.json"; exit 2; }; cp "$2" "$W/_args.json"; else print -n -- "{}" > "$W/_args.json"; fi

# 3) guarded launcher (unique global names: \$.evalFile shares the global scope with the target)
cat > "$G" <<GUARD
(function () {
  \$.global.__MP_RUN = "$W";
  var __mpG_put = function (t) { var f = new File("$S"); f.encoding = "UTF-8"; f.open("w"); f.write(t); f.close(); };
  var __mpG_tO = "error"; try { __mpG_tO = typeof Object; } catch (e0) {}
  if (__mpG_tO != "function") { try { __mpG_put("OBJECT_UNDEFINED"); } catch (e1) {} return; }
  try { \$.evalFile(File("$J")); try { __mpG_put("OK"); } catch (e2) {} }
  catch (e) { var m = "error", ln = "?"; try { m = e.toString(); } catch (e3) {} try { if (e.line) ln = e.line; } catch (e4) {} try { __mpG_put("SCRIPT_ERROR line=" + ln + " " + m); } catch (e5) {} }
})();
GUARD

/usr/bin/osascript - "$G" <<APPLESCRIPT
on run argv
  set f to POSIX file (item 1 of argv)
  with timeout of 3600 seconds
    tell application "$AE_APP" to DoScriptFile f
  end timeout
end run
APPLESCRIPT

echo "--- log:"; cat "$LOG"
[ -s "$S" ] || { echo "--- EMPTY STATUS: AE busy, a dialog is open, or the engine is corrupted. Look at AE before retrying."; exit 5; }
ST="$(cat "$S")"
if [ "$ST" != "OK" ]; then
  echo "--- $ST"
  case "$ST" in *OBJECT_UNDEFINED*) echo "--- corrupted engine: File > Save from the menu, quit and reopen AE.";; esac
  exit 4
fi
grep -q "^ERROR" "$LOG" && exit 4 || exit 0
