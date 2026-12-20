#!/bin/zsh
# motion-pro · labelled contact sheet with TRUE frame numbers (not tile indexes).
#   contact_sheet.sh VIDEO OUT.png [every_n_frames=12] [cols=6] [start_s=0] [dur_s=all] [crop=w:h:x:y]
# Needs an ffmpeg with drawtext (e.g. Homebrew ffmpeg-full); set FFMPEG to override.
set -e
FF="${FFMPEG:-$( [ -x /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg ] && echo /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg || echo ffmpeg )}"
V="$1"; O="$2"; N="${3:-12}"; C="${4:-6}"; SS="${5:-0}"; DU="${6:-}"; CR="${7:-}"
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$V" | awk -F/ '{printf "%.6f", $1/$2}')
F0=$(python3 -c "print(round($SS*$FPS))")
TOT=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); [ -n "$DU" ] || DU=$(python3 -c "print($TOT-$SS)")
CNT=$(python3 -c "import math;print(max(1,math.ceil($DU*$FPS/$N)))"); R=$(( (CNT + C - 1) / C ))
VF="select='not(mod(n\,$N))',${CR:+crop=$CR,}scale=400:-2,drawtext=text='f%{eif\:$F0+n*$N\:d}  %{eif\:($F0+n*$N)/$FPS*100\:d}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=${C}x${R}"
"$FF" -v error -y -ss "$SS" -t "$DU" -i "$V" -vf "$VF" -frames:v 1 "$O"
echo "$O  (label: frame number, then time in centiseconds)"
