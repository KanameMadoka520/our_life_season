import { useEffect, useMemo, useRef, useState } from 'react'
import type { Moment, MomentType } from '../types/moment'
import { SEASON_LABELS } from '../types/moment'
import { SEASON_HEX, getAccent } from '../presentation/accents'
import MomentDetail from './MomentDetail'
import { padNo, slashDate } from './viewMode'

interface Props {
  moments: Moment[]
  numbers: Map<string, number>
}

interface StarNode {
  moment: Moment
  no: number
  x: number
  y: number
  z: number
  color: string
}

/** 类型的星域高度带（不同属性浮在不同星层） */
const TYPE_BAND: Record<MomentType, number> = {
  game_event: 7,
  music: 2.5,
  mv: -2,
  video: -6.5,
  other: -11,
}

/** 由 id 得稳定伪随机 [0,1) */
function hash01(id: string, salt: number) {
  let h = salt | 0
  for (const c of id) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  h ^= h >>> 12
  return ((h >>> 0) % 10000) / 10000
}

/** 把记忆映射成星野坐标：x=时间，y=类型星层，z=纵深（季节扰动） */
function mapStars(moments: Moment[], numbers: Map<string, number>): StarNode[] {
  const times = moments.map((m) => Date.parse(m.date))
  const t0 = Math.min(...times)
  const t1 = Math.max(...times)
  const span = Math.max(1, t1 - t0)
  return moments.map((m) => {
    const fx = (Date.parse(m.date) - t0) / span // 0..1
    return {
      moment: m,
      no: numbers.get(m.id) ?? 0,
      x: -26 + fx * 52 + (hash01(m.id, 7) - 0.5) * 3,
      y: TYPE_BAND[m.type] + (hash01(m.id, 13) - 0.5) * 3.2,
      z: (hash01(m.id, 29) - 0.5) * 17,
      color: getAccent(m),
    }
  })
}

interface Tip {
  left: number
  top: number
  title: string
  no: number
  date: string
}

/**
 * 星图 STELLAR：3D 星野里的记忆星座。
 * 每颗节点是一颗恒星（色随季节），时间链串成主星座线，
 * 同题材之间牵细线；拖拽旋转 / 滚轮缩放 / 点星看详情。
 * three.js 动态分包；仅在本视图挂载时加载。
 */
export default function StellarView({ moments, numbers }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [tip, setTip] = useState<Tip | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  const stars = useMemo(() => mapStars(moments, numbers), [moments, numbers])
  const open = moments.find((m) => m.id === openId) ?? null

  useEffect(() => {
    if (stars.length === 0) return
    let disposed = false
    let cleanup: (() => void) | undefined
    setReady(false)

    Promise.all([import('three'), import('three/examples/jsm/controls/OrbitControls.js')]).then(
      ([THREE, { OrbitControls }]) => {
        if (disposed || !mountRef.current) return
        const mount = mountRef.current
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        /* ---------- 场景 / 相机 / 渲染器 ---------- */
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 0.1, 400)
        camera.position.set(0, 4, 46)
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
        renderer.setSize(mount.clientWidth, mount.clientHeight)
        mount.appendChild(renderer.domElement)

        const controls = new OrbitControls(camera, renderer.domElement)
        controls.enableDamping = true
        controls.dampingFactor = 0.06
        controls.minDistance = 16
        controls.maxDistance = 110
        controls.autoRotate = !reduced
        controls.autoRotateSpeed = 0.45

        /* ---------- 背景星尘（两层） ---------- */
        const mkDust = (count: number, rMin: number, rMax: number, size: number, color: number, opacity: number) => {
          const pos = new Float32Array(count * 3)
          for (let i = 0; i < count; i++) {
            const r = rMin + Math.random() * (rMax - rMin)
            const th = Math.random() * Math.PI * 2
            const ph = Math.acos(2 * Math.random() - 1)
            pos[i * 3] = r * Math.sin(ph) * Math.cos(th)
            pos[i * 3 + 1] = r * Math.cos(ph) * 0.55
            pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th)
          }
          const g = new THREE.BufferGeometry()
          g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
          const pts = new THREE.Points(
            g,
            new THREE.PointsMaterial({ color, size, transparent: true, opacity, sizeAttenuation: true, depthWrite: false }),
          )
          scene.add(pts)
          return pts
        }
        const dustFar = mkDust(700, 70, 150, 0.55, 0x8fa8d8, 0.65)
        const dustNear = mkDust(260, 34, 60, 0.3, 0xfff3d0, 0.5)

        /* ---------- 发光贴图（canvas 径向渐变） ---------- */
        const glowCanvas = document.createElement('canvas')
        glowCanvas.width = glowCanvas.height = 64
        const gc = glowCanvas.getContext('2d')!
        const grad = gc.createRadialGradient(32, 32, 0, 32, 32, 32)
        grad.addColorStop(0, 'rgba(255,255,255,1)')
        grad.addColorStop(0.35, 'rgba(255,255,255,0.55)')
        grad.addColorStop(1, 'rgba(255,255,255,0)')
        gc.fillStyle = grad
        gc.fillRect(0, 0, 64, 64)
        const glowTex = new THREE.CanvasTexture(glowCanvas)

        /* ---------- 恒星：InstancedMesh 球体 + 顶点色光晕 ---------- */
        const N = stars.length
        const sphere = new THREE.SphereGeometry(0.55, 18, 18)
        const starMesh = new THREE.InstancedMesh(sphere, new THREE.MeshBasicMaterial({ toneMapped: false }), N)
        const dummy = new THREE.Object3D()
        const cTmp = new THREE.Color()
        stars.forEach((s, i) => {
          dummy.position.set(s.x, s.y, s.z)
          dummy.updateMatrix()
          starMesh.setMatrixAt(i, dummy.matrix)
          starMesh.setColorAt(i, cTmp.set(s.color))
        })
        starMesh.instanceMatrix.needsUpdate = true
        if (starMesh.instanceColor) starMesh.instanceColor.needsUpdate = true
        scene.add(starMesh)

        // 光晕层（同坐标，顶点色）
        const haloGeo = new THREE.BufferGeometry()
        const hpos = new Float32Array(N * 3)
        const hcol = new Float32Array(N * 3)
        stars.forEach((s, i) => {
          hpos.set([s.x, s.y, s.z], i * 3)
          cTmp.set(s.color)
          hcol.set([cTmp.r, cTmp.g, cTmp.b], i * 3)
        })
        haloGeo.setAttribute('position', new THREE.BufferAttribute(hpos, 3))
        haloGeo.setAttribute('color', new THREE.BufferAttribute(hcol, 3))
        const halo = new THREE.Points(
          haloGeo,
          new THREE.PointsMaterial({
            size: 3.1,
            map: glowTex,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true,
          }),
        )
        scene.add(halo)

        /* ---------- 星座线：时间主链 + 同题材细线 ---------- */
        const byDate = [...stars].sort((a, b) => a.moment.date.localeCompare(b.moment.date))
        const chainGeo = new THREE.BufferGeometry().setFromPoints(
          byDate.map((s) => new THREE.Vector3(s.x, s.y, s.z)),
        )
        scene.add(
          new THREE.Line(
            chainGeo,
            new THREE.LineBasicMaterial({
              color: 0xf0cf8a,
              transparent: true,
              opacity: 0.55,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          ),
        )
        // 同题材：每个题材内按日期牵手
        const groups = new Map<string, StarNode[]>()
        for (const s of stars) {
          const key = s.moment.subjects[0] ?? '·'
          groups.set(key, [...(groups.get(key) ?? []), s])
        }
        const linkPts: StarNode[] = []
        for (const g of groups.values()) {
          const gs = [...g].sort((a, b) => a.moment.date.localeCompare(b.moment.date))
          for (let i = 0; i + 1 < gs.length; i++) linkPts.push(gs[i], gs[i + 1])
        }
        if (linkPts.length > 0) {
          const linkGeo = new THREE.BufferGeometry().setFromPoints(
            linkPts.flatMap((s) => [new THREE.Vector3(s.x, s.y, s.z)]),
          )
          scene.add(
            new THREE.LineSegments(
              linkGeo,
              new THREE.LineBasicMaterial({
                color: 0x9fd4e8,
                transparent: true,
                opacity: 0.2,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
        }

        /* ---------- 年份刻度（canvas sprite） ---------- */
        const years = [...new Set(stars.map((s) => s.moment.date.slice(0, 4)))].sort()
        const t0 = Date.parse(byDate[0].moment.date)
        const t1 = Date.parse(byDate[byDate.length - 1].moment.date)
        const span = Math.max(1, t1 - t0)
        const spriteMats: { dispose(): void; map: { dispose(): void } | null }[] = []
        for (const y of years) {
          const fx = (Date.parse(`${y}-01-01`) - t0) / span
          const x = -26 + Math.min(1, Math.max(0, fx)) * 52
          const cv = document.createElement('canvas')
          cv.width = 256
          cv.height = 128
          const ctx = cv.getContext('2d')!
          ctx.font = '600 56px "Cormorant Garamond", serif'
          ctx.fillStyle = 'rgba(203,213,225,0.9)'
          ctx.textAlign = 'center'
          ctx.fillText(y, 128, 76)
          ctx.fillRect(120, 92, 16, 2)
          const tex = new THREE.CanvasTexture(cv)
          const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.85 })
          spriteMats.push(mat)
          const sp = new THREE.Sprite(mat)
          sp.scale.set(7, 3.5, 1)
          sp.position.set(x, -15.5, 0)
          scene.add(sp)
          // 刻度竖线
          const tickGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(x, -14, 0),
            new THREE.Vector3(x, 12, 0),
          ])
          scene.add(
            new THREE.Line(
              tickGeo,
              new THREE.LineBasicMaterial({ color: 0x8fa8d8, transparent: true, opacity: 0.1, depthWrite: false }),
            ),
          )
        }

        /* ---------- 拾取：hover 提示 + 点击详情 ---------- */
        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        let downX = 0
        let downY = 0

        const pick = (e: PointerEvent): number => {
          const rect = renderer.domElement.getBoundingClientRect()
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)
          raycaster.params.Points.threshold = 1.6
          const hits = raycaster.intersectObject(starMesh)
          return hits.length > 0 ? (hits[0].instanceId ?? -1) : -1
        }

        const onMove = (e: PointerEvent) => {
          const idx = pick(e)
          if (idx >= 0) {
            const s = stars[idx]
            const rect = mount.getBoundingClientRect()
            setTip({
              left: Math.min(e.clientX - rect.left + 14, rect.width - 220),
              top: e.clientY - rect.top + 12,
              title: s.moment.title,
              no: s.no,
              date: s.moment.date,
            })
            renderer.domElement.style.cursor = 'pointer'
          } else {
            setTip(null)
            renderer.domElement.style.cursor = 'grab'
          }
        }
        const onDown = (e: PointerEvent) => {
          downX = e.clientX
          downY = e.clientY
        }
        const onUp = (e: PointerEvent) => {
          if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return // 拖拽不算点击
          const idx = pick(e)
          if (idx >= 0) setOpenId(stars[idx].moment.id)
        }
        renderer.domElement.addEventListener('pointermove', onMove)
        renderer.domElement.addEventListener('pointerdown', onDown)
        renderer.domElement.addEventListener('pointerup', onUp)

        /* ---------- 循环 / 暂停 / 自适应 ---------- */
        let raf = 0
        let inView = true
        const io = new IntersectionObserver(([en]) => (inView = en.isIntersecting), { threshold: 0.02 })
        io.observe(mount)
        const onVis = () => (running = !document.hidden)
        let running = true
        document.addEventListener('visibilitychange', onVis)
        const onResize = () => {
          camera.aspect = mount.clientWidth / mount.clientHeight
          camera.updateProjectionMatrix()
          renderer.setSize(mount.clientWidth, mount.clientHeight)
        }
        const ro = new ResizeObserver(onResize)
        ro.observe(mount)

        const clock = new THREE.Clock()
        const tick = () => {
          raf = requestAnimationFrame(tick)
          if (!running || !inView) return
          const t = clock.getElapsedTime()
          controls.update()
          dustFar.rotation.y = t * 0.006
          dustNear.rotation.y = -t * 0.004
          if (!reduced) {
            const s = 1 + Math.sin(t * 1.6) * 0.06
            halo.scale.setScalar(s)
          }
          renderer.render(scene, camera)
        }
        tick()
        setReady(true)

        cleanup = () => {
          cancelAnimationFrame(raf)
          io.disconnect()
          ro.disconnect()
          document.removeEventListener('visibilitychange', onVis)
          renderer.domElement.removeEventListener('pointermove', onMove)
          renderer.domElement.removeEventListener('pointerdown', onDown)
          renderer.domElement.removeEventListener('pointerup', onUp)
          controls.dispose()
          sphere.dispose()
          haloGeo.dispose()
          chainGeo.dispose()
          glowTex.dispose()
          ;(starMesh.material as { dispose(): void }).dispose()
          ;(halo.material as { dispose(): void }).dispose()
          for (const m of spriteMats) {
            m.map?.dispose()
            m.dispose()
          }
          scene.traverse((o) => {
            if (o instanceof THREE.Points || o instanceof THREE.Line) {
              o.geometry.dispose()
              ;(o.material as { dispose(): void }).dispose()
            }
          })
          renderer.dispose()
          renderer.domElement.remove()
        }
      },
    )

    return () => {
      disposed = true
      cleanup?.()
    }
  }, [stars])

  if (moments.length === 0) {
    return (
      <section className="view-enter mx-auto max-w-6xl px-4 pb-24 sm:px-6" aria-label="星图">
        <p className="py-20 text-center font-display text-lg text-ink-soft italic">这片星野暂时没有星星——换个筛选试试。</p>
      </section>
    )
  }

  return (
    <section className="view-enter mx-auto max-w-6xl px-4 pb-24 sm:px-6" aria-label="星图">
      <div className="stellar-stage">
        <div ref={mountRef} className="stellar-canvas" aria-hidden="true" />
        {!ready && (
          <div className="stellar-loading">
            <span>STELLAR // 星图点亮中…</span>
          </div>
        )}
        <header className="stellar-hud">
          <span className="stellar-title">
            STELLAR <i>//</i> 星图
          </span>
          <span className="stellar-hint">拖拽旋转 · 滚轮缩放 · 点击星星看记忆</span>
        </header>
        <div className="stellar-legend" aria-hidden="true">
          {(['spring', 'summer', 'autumn', 'winter'] as const).map((s) => (
            <span key={s}>
              <i style={{ background: SEASON_HEX[s] }} />
              {SEASON_LABELS[s]}
            </span>
          ))}
          <span className="stellar-legend-line">
            <i />
            时间链
          </span>
        </div>
        {tip && (
          <div className="stellar-tip" style={{ left: tip.left, top: tip.top }}>
            <b>No.{padNo(tip.no)}</b> {tip.title}
            <small>{slashDate(tip.date)}</small>
          </div>
        )}
      </div>
      <MomentDetail moment={open} no={open ? (numbers.get(open.id) ?? 0) : 0} onClose={() => setOpenId(null)} />
    </section>
  )
}
