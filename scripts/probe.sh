#!/usr/bin/env bash
# 用 ffprobe 只读取视频文件头，记录分辨率、编码、码率、时长和音轨（不下载整段视频）。
# 用法：./probe.sh <名称> <视频地址> [输出目录，默认 ./out]
set -euo pipefail
name="${1:?需要名称}"; url="${2:?需要视频地址}"; out="${3:-./out}"
mkdir -p "$out/raw"
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height:format=bit_rate,duration \
  -of json "$url" > "$out/raw/$name.json"
python3 -I -c '
import json, sys
d = json.load(open(sys.argv[1]))
streams = d.get("streams", [])
fmt = d.get("format", {})
video = [s for s in streams if s.get("codec_type") == "video"]
audio = [s for s in streams if s.get("codec_type") == "audio"]
v = video[0] if video else {}
size = "%sx%s" % (v.get("width"), v.get("height"))
kbps = round(int(fmt.get("bit_rate", 0)) / 1000)
sound = ("audio:" + audio[0]["codec_name"]) if audio else "NO AUDIO"
print("%s %s | %s kbps | %s | %s s" % (size, v.get("codec_name"), kbps, sound, fmt.get("duration")))
' "$out/raw/$name.json"
