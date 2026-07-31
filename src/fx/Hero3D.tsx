import { useEffect, useRef } from 'react'

/**
 * Hero 3D 艺术层：几颗漂浮的立体贴纸星 + 远景星尘。
 * - vanilla three.js，动态 import 代码分包，不进主包
 * - 仅桌面端 + prefers-reduced-motion: no-preference 时由 HeroScene 挂载
 * - 鼠标视差；离开视口 / 页面隐藏时暂停渲染
 */
export default function Hero3D() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let disposed = false
    let cleanup: (() => void) | undefined

    import('three').then((THREE) => {
      if (disposed || !mountRef.current) return
      const mount = mountRef.current

      /* ---------- 基础场景 ---------- */
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 60)
      camera.position.set(0, 0, 13)

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setSize(mount.clientWidth, mount.clientHeight)
      mount.appendChild(renderer.domElement)

      scene.add(new THREE.AmbientLight(0xfff3df, 1.15))
      const sunLight = new THREE.DirectionalLight(0xffe3ae, 2.1)
      sunLight.position.set(4, 6, 8)
      scene.add(sunLight)
      const cyanLight = new THREE.PointLight(0x7ec8e3, 14, 26)
      cyanLight.position.set(-6, -2, 5)
      scene.add(cyanLight)

      /* ---------- 立体星星 ---------- */
      // 五角星轮廓 → 挤出小厚度，像浮在空中的纸星
      const starShape = new THREE.Shape()
      const SPIKES = 5
      for (let i = 0; i < SPIKES * 2; i++) {
        const r = i % 2 === 0 ? 1 : 0.46
        const a = (i / (SPIKES * 2)) * Math.PI * 2 - Math.PI / 2
        const x = Math.cos(a) * r
        const y = Math.sin(a) * r
        if (i === 0) starShape.moveTo(x, y)
        else starShape.lineTo(x, y)
      }
      starShape.closePath()
      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.07,
        bevelSegments: 2,
      })
      starGeo.center()

      const palette = [0xdfa43c, 0x7ec8e3, 0xe89b5c, 0x7ec8b0, 0xf5e6c8]
      // 位置：多在画面两侧与上方，避开中央标题区
      const placements: [number, number, number, number][] = [
        [-6.4, 2.2, -2.5, 0.62],
        [-4.6, -1.6, -1.2, 0.4],
        [-2.9, 3.1, -3.4, 0.5],
        [3.1, 2.7, -2.8, 0.55],
        [5.6, 1.2, -1.6, 0.44],
        [6.6, -2.2, -2.9, 0.58],
        [-6.9, -0.4, -4.2, 0.36],
        [2.2, -2.9, -2.1, 0.34],
        [0.2, 3.9, -4.6, 0.42],
      ]
      const stars = placements.map(([x, y, z, s], i) => {
        const mat = new THREE.MeshStandardMaterial({
          color: palette[i % palette.length],
          roughness: 0.32,
          metalness: 0.18,
          emissive: palette[i % palette.length],
          emissiveIntensity: 0.16,
        })
        const mesh = new THREE.Mesh(starGeo, mat)
        mesh.position.set(x, y, z)
        mesh.scale.setScalar(s)
        mesh.rotation.set(Math.sin(i * 1.7) * 0.26, i * 0.9, Math.cos(i * 2.3) * 0.2)
        scene.add(mesh)
        return { mesh, baseY: y, baseRotX: mesh.rotation.x, baseRotY: mesh.rotation.y, phase: i * 1.13 }
      })

      /* ---------- 远景星尘 ---------- */
      const DUST = 130
      const pos = new Float32Array(DUST * 3)
      for (let i = 0; i < DUST; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 24
        pos[i * 3 + 1] = (Math.random() - 0.5) * 12
        pos[i * 3 + 2] = -3 - Math.random() * 9
      }
      const dustGeo = new THREE.BufferGeometry()
      dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const dust = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: 0xfff6dc, size: 0.055, transparent: true, opacity: 0.75, sizeAttenuation: true }),
      )
      scene.add(dust)

      /* ---------- 动画 / 视差 / 暂停 ---------- */
      const disposables: { dispose(): void }[] = [starGeo, dustGeo, dust.material as { dispose(): void }]
      for (const s of stars) disposables.push(s.mesh.material as { dispose(): void })

      let raf = 0
      let running = true
      let inView = true
      const clock = new THREE.Clock()
      const mouse = { x: 0, y: 0 }

      const onPointer = (e: PointerEvent) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1
      }
      window.addEventListener('pointermove', onPointer, { passive: true })

      const io = new IntersectionObserver(([en]) => (inView = en.isIntersecting), { threshold: 0.02 })
      io.observe(mount)
      const onVis = () => (running = !document.hidden)
      document.addEventListener('visibilitychange', onVis)

      const onResize = () => {
        const w = mount.clientWidth
        const h = mount.clientHeight
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }
      window.addEventListener('resize', onResize)

      renderer.setAnimationLoop(null)
      const tick = () => {
        raf = requestAnimationFrame(tick)
        if (!running || !inView) return
        const t = clock.getElapsedTime()
        for (const s of stars) {
          s.mesh.position.y = s.baseY + Math.sin(t * 0.55 + s.phase) * 0.34
          // 贴纸式摇摆：始终面向镜头，永不翻到侧棱
          s.mesh.rotation.y = s.baseRotY + Math.sin(t * 0.38 + s.phase) * 0.5
          s.mesh.rotation.x = s.baseRotX + Math.sin(t * 0.29 + s.phase * 1.7) * 0.2
        }
        dust.rotation.y = t * 0.008
        // 相机视差（缓动追随）
        camera.position.x += (mouse.x * 1.1 - camera.position.x) * 0.045
        camera.position.y += (-mouse.y * 0.6 - camera.position.y) * 0.045
        camera.lookAt(0, 0, -2)
        renderer.render(scene, camera)
      }
      tick()

      cleanup = () => {
        cancelAnimationFrame(raf)
        io.disconnect()
        document.removeEventListener('visibilitychange', onVis)
        window.removeEventListener('pointermove', onPointer)
        window.removeEventListener('resize', onResize)
        for (const d of disposables) d.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    })

    return () => {
      disposed = true
      cleanup?.()
    }
  }, [])

  return <div ref={mountRef} className="hero-3d" aria-hidden="true" />
}
