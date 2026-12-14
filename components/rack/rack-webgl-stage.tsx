'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Geometry, Mesh, Program, Renderer, Triangle } from 'ogl'

const VERTEX = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uSpotX;
  uniform float uSpotWidth;
  uniform float uSpotIntensity;
  uniform float uWarmth;
  uniform float uDustCount;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(1.0, uResolution.y);

    // Deep chocolate atelier at night (#2A1810 -> #1F110B)
    vec3 colTop = vec3(0.165, 0.094, 0.063);
    vec3 colBot = vec3(0.110, 0.059, 0.039);
    vec3 base = mix(colBot, colTop, smoothstep(0.0, 1.0, uv.y));

    // Faint woven fabric grain
    float weave = sin(uv.x * 260.0 * aspect) * sin(uv.y * 260.0) * 0.008;
    base += weave;

    // Warm overhead spotlight cone following focused suit
    float topY = 1.08;
    float dy = max(0.02, topY - uv.y);
    float coneWidth = mix(0.04, uSpotWidth, dy);
    float dx = abs(uv.x - uSpotX) * aspect;
    float beam = exp(-pow(dx / max(0.05, coneWidth), 2.0));
    float verticalFade = smoothstep(0.02, 0.35, uv.y) * smoothstep(1.06, 0.72, uv.y);

    // Morning window cool-ivory vs Evening candlelight gold (#F3D9A6)
    vec3 morningCol = vec3(0.95, 0.92, 0.86);
    vec3 candleCol = vec3(0.953, 0.851, 0.651);
    vec3 lightColor = mix(morningCol, candleCol, uWarmth);

    base += lightColor * beam * verticalFade * uSpotIntensity;

    // Floor reflection pool directly under focused suit
    float floorDist = length(vec2((uv.x - uSpotX) * aspect, (uv.y - 0.14) * 3.8));
    float floorGlow = exp(-floorDist * floorDist * 6.5) * 0.14;
    base += lightColor * floorGlow * uSpotIntensity * 2.2;

    // Slow-drifting dust motes inside the light cone (adaptive count)
    if (uDustCount > 0.5) {
      float dustAcc = 0.0;
      for (int i = 0; i < 42; i++) {
        if (float(i) >= uDustCount) break;
        float fi = float(i);
        float rx = hash(vec2(fi, 1.3));
        float ry = hash(vec2(fi, 7.9));
        float speed = 0.012 + hash(vec2(fi, 3.7)) * 0.018;
        vec2 pos = vec2(
          fract(rx + sin(uTime * 0.15 + fi) * 0.04),
          fract(ry + uTime * speed)
        );
        float d = length(vec2((uv.x - pos.x) * aspect, uv.y - pos.y));
        float mote = smoothstep(0.0045, 0.0005, d);
        float inCone = beam * verticalFade;
        dustAcc += mote * inCone * (0.35 + 0.65 * sin(uTime * 0.9 + fi));
      }
      base += lightColor * dustAcc * 0.6;
    }

    // Soft studio vignette
    float distCenter = length((uv - 0.5) * vec2(1.25, 1.05));
    float vignette = smoothstep(0.98, 0.28, distCenter);
    base *= mix(0.55, 1.0, vignette);

    gl_FragColor = vec4(base, 1.0);
  }
`

export function RackWebGLStage({
  spotX,
  selected,
  timeOfDay,
  reducedMotion,
}: {
  spotX: number
  selected: boolean
  timeOfDay: 'morning' | 'evening'
  reducedMotion: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef({
    spotX,
    spotWidth: selected ? 0.28 : 0.42,
    spotIntensity: selected ? 0.34 : 0.24,
    warmth: timeOfDay === 'evening' ? 1.0 : 0.15,
  })

  useEffect(() => {
    targetRef.current = {
      spotX,
      spotWidth: selected ? 0.28 : 0.42,
      spotIntensity: selected ? 0.34 : 0.24,
      warmth: timeOfDay === 'evening' ? 1.0 : 0.15,
    }
  }, [spotX, selected, timeOfDay])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let renderer: Renderer | null = null
    try {
      const isMobile = window.innerWidth < 768
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
      renderer = new Renderer({ dpr, alpha: false, antialias: false })
      const gl = renderer.gl
      gl.canvas.style.width = '100%'
      gl.canvas.style.height = '100%'
      gl.canvas.style.display = 'block'
      el.appendChild(gl.canvas)

      const dustCount = reducedMotion ? 0 : isMobile ? 12 : 36
      const geometry = new Triangle(gl) as unknown as Geometry

      const uniforms = {
        uTime: { value: 0 },
        uSpotX: { value: targetRef.current.spotX },
        uSpotWidth: { value: targetRef.current.spotWidth },
        uSpotIntensity: { value: targetRef.current.spotIntensity },
        uWarmth: { value: targetRef.current.warmth },
        uDustCount: { value: dustCount },
        uResolution: { value: [el.clientWidth || 1280, el.clientHeight || 720] },
      }

      const program = new Program(gl, {
        vertex: VERTEX,
        fragment: FRAGMENT,
        uniforms,
        depthTest: false,
        depthWrite: false,
      })

      const mesh = new Mesh(gl, { geometry, program })

      const resize = () => {
        if (!renderer || !el) return
        const w = el.clientWidth || window.innerWidth
        const h = el.clientHeight || window.innerHeight
        renderer.setSize(w, h)
        uniforms.uResolution.value = [w, h]
      }
      resize()
      window.addEventListener('resize', resize)

      // Driven by the single shared GSAP ticker
      const tick = (time: number) => {
        if (!renderer) return
        uniforms.uTime.value = reducedMotion ? 0 : time
        uniforms.uSpotX.value += (targetRef.current.spotX - uniforms.uSpotX.value) * 0.08
        uniforms.uSpotWidth.value +=
          (targetRef.current.spotWidth - uniforms.uSpotWidth.value) * 0.08
        uniforms.uSpotIntensity.value +=
          (targetRef.current.spotIntensity - uniforms.uSpotIntensity.value) * 0.08
        uniforms.uWarmth.value += (targetRef.current.warmth - uniforms.uWarmth.value) * 0.06
        renderer.render({ scene: mesh })
      }

      gsap.ticker.add(tick)

      return () => {
        gsap.ticker.remove(tick)
        window.removeEventListener('resize', resize)
        if (gl.canvas.parentNode === el) {
          el.removeChild(gl.canvas)
        }
      }
    } catch {
      // Graceful CSS fallback if WebGL unavailable
      return
    }
  }, [reducedMotion])

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(243,217,166,0.16),#1F110B_72%)]"
    />
  )
}
