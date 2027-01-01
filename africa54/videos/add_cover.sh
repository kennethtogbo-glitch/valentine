#!/bin/bash
# add_cover.sh <instagram.mp4> <cover.png> <linkedin_out.mp4> : LinkedIn version opens on the cover for 0.6 s
ffmpeg -v error -y -loop 1 -framerate 30 -t 0.6 -i "$2" -i "$1" -filter_complex \
 "[0:v]scale=1080:1920,format=yuv420p,setsar=1[c];[1:v]setsar=1[m];[c][m]concat=n=2:v=1:a=0[v];[1:a]adelay=600:all=1[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 19 -maxrate 5500k -bufsize 11000k -pix_fmt yuv420p -r 30 \
 -c:a aac -b:a 192k -movflags +faststart "$3"
