import { Component, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Mode } from '../content'

/**
 * A single point cloud that morphs between three procedural shapes:
 *   database → cubic lattice, software → branching call graph, ai → layered network.
 * Positions are blended on the GPU, so a morph costs one uniform update per frame.
 */

type PointerState = { x: number; y: number; inside: boolean }

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type V3 = [number, number, number]
const gauss = (r: () => number) => (r() + r() + r() - 1.5) * 0.8

function buildLattice(n: number, r: () => number) {
  const out = new Float32Array(n * n * n * 3)
  let i = 0
  const size = 3.3
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++)
      for (let z = 0; z < n; z++) {
        out[i++] = (x / (n - 1) - 0.5) * size + (r() - 0.5) * 0.025
        out[i++] = (y / (n - 1) - 0.5) * size + (r() - 0.5) * 0.025
        out[i++] = (z / (n - 1) - 0.5) * size + (r() - 0.5) * 0.025
      }
  return out
}

function buildTree(N: number, r: () => number) {
  const segs: { a: V3; b: V3; depth: number; len: number }[] = []
  const ends: V3[] = []
  const norm = (v: V3): V3 => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1
    return [v[0] / l, v[1] / l, v[2] / l]
  }
  const grow = (p: V3, dir: V3, len: number, depth: number) => {
    const e: V3 = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len]
    segs.push({ a: p, b: e, depth, len })
    if (depth === 0) {
      ends.push(e)
      return
    }
    const kids = depth > 2 ? 2 : 3
    for (let k = 0; k < kids; k++) {
      const nd = norm([dir[0] + (r() - 0.5) * 1.6, dir[1] + (r() - 0.5) * 1.0 + 0.3, dir[2] + (r() - 0.5) * 1.6])
      grow(e, nd, len * 0.76, depth - 1)
    }
  }
  grow([0, -1.9, 0], [0, 1, 0], 1.1, 6)

  const cum: number[] = []
  let total = 0
  for (const s of segs) {
    total += s.len * (1 + s.depth * 0.12)
    cum.push(total)
  }
  const pts: V3[] = []
  for (let i = 0; i < N; i++) {
    if (r() < 0.14) {
      const e = ends[Math.floor(r() * ends.length)]
      pts.push([e[0] + gauss(r) * 0.07, e[1] + gauss(r) * 0.07, e[2] + gauss(r) * 0.07])
    } else {
      const pick = r() * total
      let lo = 0
      let hi = cum.length - 1
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (cum[mid] < pick) lo = mid + 1
        else hi = mid
      }
      const s = segs[lo]
      const t = r()
      const w = 0.008 + s.depth * 0.008
      pts.push([
        s.a[0] + (s.b[0] - s.a[0]) * t + gauss(r) * w,
        s.a[1] + (s.b[1] - s.a[1]) * t + gauss(r) * w,
        s.a[2] + (s.b[2] - s.a[2]) * t + gauss(r) * w,
      ])
    }
  }
  // fit to a consistent box so every mode occupies the same visual space
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (const p of pts) for (let k = 0; k < 3; k++) (min[k] = Math.min(min[k], p[k]), (max[k] = Math.max(max[k], p[k])))
  const ext = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2])
  const s = 3.6 / ext
  const c = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2]
  const out = new Float32Array(N * 3)
  pts.forEach((p, i) => {
    out[i * 3] = (p[0] - c[0]) * s
    out[i * 3 + 1] = (p[1] - c[1]) * s
    out[i * 3 + 2] = (p[2] - c[2]) * s
  })
  return out
}

function buildNetwork(N: number, r: () => number) {
  const layers = [5, 7, 7, 4]
  const xs = [-1.9, -0.65, 0.65, 1.9]
  const nodes: V3[][] = layers.map((k, li) =>
    Array.from({ length: k }, (_, j) => {
      const a = (j / k) * Math.PI * 2 + li * 0.7
      const rad = 0.55 + 0.5 * (k / 7)
      return [xs[li], Math.sin(a) * rad * 1.15, Math.cos(a) * rad * 1.15] as V3
    }),
  )
  const flat = nodes.flat()
  const out = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    let p: V3
    if (r() < 0.36) {
      const n = flat[Math.floor(r() * flat.length)]
      p = [n[0] + gauss(r) * 0.085, n[1] + gauss(r) * 0.085, n[2] + gauss(r) * 0.085]
    } else {
      const li = Math.floor(r() * (layers.length - 1))
      const a = nodes[li][Math.floor(r() * nodes[li].length)]
      const b = nodes[li + 1][Math.floor(r() * nodes[li + 1].length)]
      const t = r()
      p = [
        a[0] + (b[0] - a[0]) * t + gauss(r) * 0.012,
        a[1] + (b[1] - a[1]) * t + gauss(r) * 0.012,
        a[2] + (b[2] - a[2]) * t + gauss(r) * 0.012,
      ]
    }
    out[i * 3] = p[0]
    out[i * 3 + 1] = p[1]
    out[i * 3 + 2] = p[2]
  }
  return out
}

const VERT = /* glsl */ `
uniform vec3 uW;
uniform float uTime;
uniform float uMorph;
uniform float uPx;
uniform vec2 uMouse;
attribute vec3 aA;
attribute vec3 aB;
attribute vec3 aC;
attribute vec3 aColor;
attribute vec2 aRnd;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 p = aA * uW.x + aB * uW.y + aC * uW.z;
  float ang = (aRnd.x - 0.5) * 6.2831 * uMorph;
  float c = cos(ang);
  float s = sin(ang);
  p.xz = mat2(c, -s, s, c) * p.xz * (1.0 + 0.45 * uMorph * aRnd.x);
  p.y += sin(aRnd.y * 12.0 + uTime) * 0.35 * uMorph;
  p += vec3(sin(uTime * 0.6 + aRnd.x * 40.0), cos(uTime * 0.5 + aRnd.y * 30.0), sin(uTime * 0.7 + aRnd.x * 20.0)) * 0.012;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec2 d = mv.xy - uMouse;
  float dist = length(d);
  float f = smoothstep(1.25, 0.0, dist);
  mv.xy += normalize(d + vec2(1e-4)) * f * 0.3;
  mv.z += f * 0.35;
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  gl_PointSize = aRnd.y * 1.9 * uPx * (17.0 / depth) * (1.0 + f * 0.9);
  vColor = aColor * (1.0 + f * 0.8);
  vAlpha = clamp(smoothstep(10.0, 4.2, depth) + 0.2, 0.0, 1.0);
}
`

const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = pow(smoothstep(0.5, 0.0, d), 1.5);
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`

function Field({ mode, n, pointer, reduce }: { mode: Mode; n: number; pointer: RefObject<PointerState>; reduce: boolean }) {
  const group = useRef<THREE.Group>(null)
  const weights = useRef(new THREE.Vector3(1, 0, 0))
  const target = useMemo(() => new THREE.Vector3(), [])

  const points = useMemo(() => {
    const N = n * n * n
    const r = mulberry32(7)
    const geo = new THREE.BufferGeometry()
    const A = buildLattice(n, r)
    geo.setAttribute('position', new THREE.BufferAttribute(A, 3))
    geo.setAttribute('aA', new THREE.BufferAttribute(A, 3))
    geo.setAttribute('aB', new THREE.BufferAttribute(buildTree(N, r), 3))
    geo.setAttribute('aC', new THREE.BufferAttribute(buildNetwork(N, r), 3))

    const blue = new THREE.Color('#f5b942')
    const violet = new THREE.Color('#e8820c')
    const cyan = new THREE.Color('#ffe0a3')
    const col = new Float32Array(N * 3)
    const rnd = new Float32Array(N * 2)
    const tmp = new THREE.Color()
    for (let i = 0; i < N; i++) {
      tmp.copy(blue).lerp(violet, r())
      if (r() < 0.07) tmp.copy(cyan)
      const b = 0.95 + r() * 0.6
      col[i * 3] = tmp.r * b
      col[i * 3 + 1] = tmp.g * b
      col[i * 3 + 2] = tmp.b * b
      rnd[i * 2] = r()
      rnd[i * 2 + 1] = r() < 0.04 ? 2.1 : 0.7 + r() * 0.9
    }
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 2))

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uW: { value: new THREE.Vector3(1, 0, 0) },
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uPx: { value: 1 },
        uMouse: { value: new THREE.Vector2(99, 99) },
      },
    })
    const p = new THREE.Points(geo, mat)
    p.frustumCulled = false
    return p
  }, [n])

  useEffect(
    () => () => {
      points.geometry.dispose()
      ;(points.material as THREE.Material).dispose()
    },
    [points],
  )

  useFrame((state, dt) => {
    const mat = points.material as THREE.ShaderMaterial
    const u = mat.uniforms
    target.set(mode === 'database' ? 1 : 0, mode === 'software' ? 1 : 0, mode === 'ai' ? 1 : 0)
    weights.current.lerp(target, reduce ? 1 : 1 - Math.exp(-dt * 2.2))
    const w = weights.current
    u.uW.value.copy(w)
    u.uMorph.value = Math.min(1, (1 - Math.max(w.x, w.y, w.z)) * 1.7)
    u.uTime.value = state.clock.elapsedTime
    u.uPx.value = state.gl.getPixelRatio()

    const cam = state.camera as THREE.PerspectiveCamera
    const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z
    const halfW = halfH * (state.size.width / state.size.height)
    const p = pointer.current
    u.uMouse.value.set(p.inside ? p.x * halfW : 99, p.inside ? p.y * halfH : 99)

    const g = group.current
    if (g) {
      const auto = reduce ? 0.5 : state.clock.elapsedTime * 0.14
      const k = Math.min(1, dt * 3)
      g.rotation.y += (auto + p.x * 0.5 - g.rotation.y) * k
      g.rotation.x += (-p.y * 0.28 + 0.12 - g.rotation.x) * k
    }
  })

  return (
    <group ref={group}>
      <primitive object={points} />
    </group>
  )
}

class FieldBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function StaticFallback() {
  return (
    <svg className="pf-fallback" viewBox="0 0 100 100" role="img" aria-label="Network diagram">
      <g stroke="rgba(130,160,255,.5)" strokeWidth=".4" fill="none">
        <path d="M16 24 40 18 64 30 84 22M16 24 24 52 48 46 40 18M48 46 64 30M48 46 72 56 84 22M24 52 34 78 60 80 72 56M34 78 48 46M60 80 84 72 72 56" />
      </g>
      <g fill="#ffe0a3">
        {[[16, 24], [40, 18], [64, 30], [84, 22], [24, 52], [48, 46], [72, 56], [34, 78], [60, 80], [84, 72]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" />
        ))}
      </g>
    </svg>
  )
}

export default function PointField({
  mode,
  reduce,
  coordRef,
  onCount,
}: {
  mode: Mode
  reduce: boolean
  coordRef?: RefObject<HTMLElement | null>
  onCount?: (n: number) => void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const pointer = useRef<PointerState>({ x: 0, y: 0, inside: false })
  const [active, setActive] = useState(true)
  const n = useMemo(() => (window.matchMedia('(max-width: 760px)').matches ? 11 : 13), [])

  useEffect(() => {
    onCount?.(n * n * n)
  }, [n, onCount])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    let visible = true
    const sync = () => setActive(visible && !document.hidden)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 2 - 1
    const y = -(((e.clientY - r.top) / r.height) * 2 - 1)
    pointer.current = { x, y, inside: true }
    if (coordRef?.current) coordRef.current.textContent = `x ${x.toFixed(2)}  y ${y.toFixed(2)}`
  }
  const onLeave = () => {
    pointer.current = { x: 0, y: 0, inside: false }
    if (coordRef?.current) coordRef.current.textContent = 'x 0.00  y 0.00'
  }

  return (
    <div ref={wrap} className="pf" onPointerMove={onMove} onPointerLeave={onLeave}>
      <FieldBoundary fallback={<StaticFallback />}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={active ? 'always' : 'never'}
          camera={{ position: [0, 0, 6.6], fov: 42 }}
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
          aria-hidden="true"
        >
          <Field mode={mode} n={n} pointer={pointer} reduce={reduce} />
        </Canvas>
      </FieldBoundary>
    </div>
  )
}
