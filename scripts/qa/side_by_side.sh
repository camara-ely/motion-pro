#!/bin/zsh
# motion-pro · the same instant of two versions side by side (show the problem, let the human decide).
#   side_by_side.sh A.mp4 B.mp4 TIME_S OUT.png [labelA] [labelB]
set -e
FF="${FFMPEG:-$( [ -x /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg ] && echo /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg || echo ffmpeg )}"
A="$1"; B="$2"; T="$3"; O="$4"; LA="${5:-before}"; LB="${6:-after}"
"$FF" -v error -y -ss "$T" -i "$A" -ss "$T" -i "$B" -filter_complex \
 "[0:v]scale=960:-2,drawtext=text='$LA':x=12:y=12:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.6[a];[1:v]scale=960:-2,drawtext=text='$LB':x=12:y=12:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.6[b];[a][b]hstack" \
 -frames:v 1 "$O"
echo "$O"
