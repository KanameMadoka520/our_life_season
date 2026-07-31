import type { Moment } from '../types/moment'

/** 保存到磁盘（仅 dev server 提供该接口） */
export async function saveMomentsToDisk(moments: Moment[]): Promise<void> {
  const res = await fetch('/__editor/moments', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(moments),
  })
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
  if (!res.ok || !data.ok) throw new Error(data.error || `保存失败（HTTP ${res.status}）`)
}

/** 导出 JSON 备份下载 */
export function exportMomentsJson(moments: Moment[]) {
  const blob = new Blob([JSON.stringify(moments, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `moments-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}
