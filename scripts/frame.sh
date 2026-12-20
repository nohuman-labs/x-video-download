#!/usr/bin/env bash
# 抽取视频第 3 秒的一帧，并保存下载地址的响应头，用于检查水印和下载方式。
# 用法：./frame.sh <名称> <视频地址> [输出目录，默认 ./out]
set -euo pipefail
name="${1:?需要名称}"; url="${2:?需要视频地址}"; out="${3:-./out}"
mkdir -p "$out/frames" "$out/raw"
ffmpeg -v error -y -ss 3 -i "$url" -frames:v 1 -update 1 "$out/frames/$name.png"
curl -sI -A "Mozilla/5.0" "$url" | grep -iE "^(HTTP|location|content-length|content-type|content-disposition)" \
  | tee "$out/raw/$name.headers.txt"
