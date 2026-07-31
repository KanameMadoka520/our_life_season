#!/usr/bin/env bash
# 追加 3 张：让 游戏活动/三周年/雪夜电台 节点满足 3+ 相纸
set -u
ROOT="D:/_CodeNotSync/_acgfans/OurLifeSeason"
OUT="$ROOT/art/src/photos"
LOG="$ROOT/art/gen-photos.log"
mkdir -p "$OUT"
: >> "$LOG"

STYLE="整体风格：展览级插画，水彩与胶片摄影混合质感，柔和自然光，细腻胶片颗粒，清新明亮的浅色调（薄荷天蓝 #a8d4e8、金光 #f5e6c8、桃白 #fdf1e3、青 #7ec8e3、暖橘 #e89b5c、琥珀 #dfa43c），构图讲究留白，画面安静诗意，青春、手帐相册的气质。绝对不要出现任何文字、字母、水印、logo、人脸特写、真人照片感。"

gen() {
  local file="$1" prompt="$2"
  if [ -s "$OUT/$file" ]; then echo "[skip] $file" | tee -a "$LOG"; return 0; fi
  for attempt in 1 2; do
    echo "[gen ] $file (第 $attempt 次) $(date +%H:%M:%S)" | tee -a "$LOG"
    codex exec -C "$ROOT" --dangerously-bypass-approvals-and-sandbox --skip-git-repo-check \
      "请使用你的图像生成工具（gpt-image-2）生成一张图并保存为 $OUT/$file ，精确尺寸 1200x900 。$prompt $STYLE 生成后确认文件存在、报告尺寸与文件大小，不要做其他任何事。" \
      >> "$LOG" 2>&1
    if [ -s "$OUT/$file" ]; then echo "[ ok ] $file" | tee -a "$LOG"; return 0; fi
    echo "[fail] $file 第 $attempt 次未产出" | tee -a "$LOG"
  done
  return 1
}

gen "fes-3.png" "内容：夏日祭结束时的小巷：人群散去的石板路上留着几串还亮着的灯笼，地面有彩纸与一只被遗忘的狐狸面具（无人的静物），远处天空残留最后一朵烟花的光。热闹之后的温柔安静。"
gen "anniv-3.png" "内容：三周年庆典的主舞台远景：海边的露天小舞台上挂满星星形状的灯串，台下荧光棒像一片光的海洋（抽象光点、不见人脸），夜空中礼花刚刚散开。梦幻、庆典感。"
gen "snow-3.png" "内容：雪夜电台的窗外视角：结着霜花的玻璃窗里透出暖黄灯光，窗台上积着雪，隐约可见窗内的麦克风剪影，街灯在雪幕里晕开一团团光。孤独又温暖。"

echo "[done] 追加批结束 $(date +%H:%M:%S)" | tee -a "$LOG"
