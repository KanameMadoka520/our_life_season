export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 py-12 text-center">
      {/* 生成星图：夜色沙滩的底（顶部渐隐融入页面夜空） */}
      <div className="footer-sky" aria-hidden="true" />
      <div className="relative">
        {/* 夜色里的一排小星 */}
        <p className="mb-4 text-[10px] tracking-[0.6em] text-star-cyan/70" aria-hidden="true">
          ✦ ✧ ✦ ✧ ✦
        </p>
        <p className="font-display text-sm tracking-[0.25em] text-paper/80 uppercase">Our Life Season</p>
        <p className="mx-auto mt-3 max-w-md px-6 text-xs leading-6 text-paper/50">
          个人记录向站点，非商业用途。所引用的影像、音乐与素材版权归原权利方所有；
          内嵌与外链均指向官方来源。
        </p>
      </div>
    </footer>
  )
}
