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

/** 上传图片（仅 dev server 提供该接口）：落盘 public/photos/user/，返回可访问路径 */
export async function uploadImage(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) throw new Error('图片超过 5MB')
  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })
  const res = await fetch('/__editor/upload', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: file.name, dataBase64 }),
  })
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; path?: string; error?: string }
  if (!res.ok || !data.ok || !data.path) throw new Error(data.error || `上传失败（HTTP ${res.status}）`)
  return data.path
}
