#!/usr/bin/env bash
# 把工具给出的帧和 X 原文件的参考帧逐像素比较，输出 PSNR（inf 表示完全相同）。
# 用法：./cmp.sh <工具帧.png> <参考帧.png>
set -euo pipefail
frame="${1:?需要工具帧}"; ref="${2:?需要参考帧}"
ffmpeg -i "$frame" -i "$ref" -filter_complex "[0:v][1:v]scale2ref[a][b];[a][b]psnr" -f null - 2>&1 | grep -o "PSNR.*"
