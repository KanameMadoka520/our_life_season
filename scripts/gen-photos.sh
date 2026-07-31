#!/usr/bin/env bash
# 第 5 轮补充：6 个虚构节点的「真照片」相纸（每节点 2 张，4:3）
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

gen "fes-1.png" "内容：虚构游戏的夏日祭夜晚。祭典小路两侧挂满暖黄灯笼，远处烟花在夜空绽放成金色与青色，近景一个捞金鱼的小摊水面映着灯光，空气里有夏天的喧嚣与温柔。横向构图。"
gen "fes-2.png" "内容：夏日祭的近景静物：一根苹果糖、一串章鱼烧、几只圆灯笼和一张折起来的节目单放在木桌上，背景虚化成暖色光斑。像活动结束后舍不得丢的回忆。"
gen "anniv-1.png" "内容：星空下的三周年庆典：深蓝色夜空中飘着几十个缓慢上升的纸灯笼，每个灯笼里像装着一颗小星星，地面是安静的海边小镇剪影，浪漫而庄重。"
gen "anniv-2.png" "内容：近景静物：一张手写的感谢信摊开在星光下的窗台，旁边放着一枚小徽章和几颗玻璃星星镇纸，信纸被夜风轻轻掀起一角。"
gen "sakura-1.png" "内容：春天的航线：一艘小小的白色飞船穿过漫天樱花花瓣的云层，远处是淡粉与薄荷色的天空，像童话里的航空公司首航。横向构图，大量留白。"
gen "sakura-2.png" "内容：近景静物：一封贴着樱花邮票的信封压在玻璃瓶下，瓶里插着一枝樱花，晨光透过窗帘在桌面投下柔和条纹。"
gen "june-1.png" "内容：毕业季的空教室：午后阳光斜照进来，课桌上放着一副耳机和一本摊开的歌词本，黑板擦得干干净净，窗外是六月的绿树与蓝天。安静、温热、一点点怅然。"
gen "june-2.png" "内容：近景静物：一张手抄歌单和几颗水果糖放在校服外套上，旁边是合上的毕业纪念册，夕阳把一切都染成蜂蜜色。"
gen "aurora-1.png" "内容：冬天的极光延时摄影感：广阔的雪原上，绿色与淡紫色的极光像丝绸一样铺满整个夜空，地面一座小帐篷透出暖光，星轨隐约可见。静谧而震撼。"
gen "aurora-2.png" "内容：近景静物：一台老式相机架在三脚架上对着极光，旁边保温杯冒着热气，雪地上有长长的影子，像摄影师刚刚离开去取暖。"
gen "snow-1.png" "内容：雪夜电台：深夜的小小直播间，窗外大雪纷飞，窗内一盏暖黄台灯照着老式麦克风和一排磁带，玻璃上蒙着薄雾，温暖与孤独并存。"
gen "snow-2.png" "内容：近景静物：一杯热可可放在老式收音机旁，收音机频率窗透着微光，旁边摊开一本写满歌名的笔记本，窗外隐约可见雪花。"

echo "[done] 照片批全部结束 $(date +%H:%M:%S)" | tee -a "$LOG"
