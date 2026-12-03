"use client";

import { useEffect, useRef } from "react";

const VERT = `#version 300 es
in vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uLevel;
uniform vec2 uPointer;
uniform vec3 uCore;
uniform vec3 uAccent;
out vec4 o;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes) / (0.5*min(uRes.x, uRes.y));
  uv -= uPointer * 0.04;
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  float t = uTime;
  float L = uLevel;
  vec3 col = vec3(0.0);

  // ambient bloom
  col += uCore * exp(-r*r*2.6) * (0.22 + 0.45*L);

  // the core
  float core = smoothstep(0.2, 0.0, r);
  float hot = smoothstep(0.085, 0.0, r);
  col += uCore * core * (0.9 + 0.8*L) + vec3(1.0) * hot * (0.85 + 0.5*L);

  // plasma between core and coils
  float swirl = fbm(vec2(ang*1.9 + t*0.22, r*7.0 - t*0.8));
  float plasma = smoothstep(0.44, 0.2, r) * smoothstep(0.09, 0.2, r);
  col += uCore * plasma * pow(swirl, 2.0) * (0.9 + 1.6*L);

  // ten coils
  float seg = fract(ang/6.2831853*10.0 + t*0.012);
  float segMask = smoothstep(0.07, 0.11, seg) * smoothstep(0.93, 0.89, seg);
  float band = smoothstep(0.455, 0.47, r) * smoothstep(0.63, 0.615, r);
  float shade = 0.45 + 0.55*sin(clamp((r-0.46)/0.17, 0.0, 1.0)*3.14159);
  col += mix(uCore*0.6, vec3(0.92, 0.98, 1.0), 0.3) * band * segMask * shade * (0.5 + 0.7*L);
  // coil gaps carry a thin accent
  col += uAccent * band * (1.0 - segMask) * 0.18;

  // inner and outer housing rings
  col += uCore * smoothstep(0.01, 0.0, abs(r-0.43)) * 0.55;
  col += uAccent * smoothstep(0.008, 0.0, abs(r-0.66)) * 0.7;

  // a pulse that rides outward, stronger while the intro plays
  float ph = fract(t*0.32);
  col += uCore * smoothstep(0.025, 0.0, abs(r - 0.2 - ph*0.8)) * (1.0-ph) * (0.18 + 0.6*L);

  col = 1.0 - exp(-col*1.35);
  float a = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
  o = vec4(col, a);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  if (Number.isNaN(n)) return [0.5, 0.89, 0.96];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

type Props = {
  level: React.RefObject<number>;
  pointer: React.RefObject<{ x: number; y: number }>;
  className?: string;
  onReady?: () => void;
};

/** WebGL2 reactor. Starts after the page is idle, sleeps off screen and in hidden tabs, one still frame under reduced motion. */
export function ReactorCore({ level, pointer, className, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gl: WebGL2RenderingContext | null = null;
    let raf = 0;
    let visible = true;
    let disposed = false;
    const cleanup: (() => void)[] = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const init = () => {
      if (disposed) return;
      gl = el.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "low-power" });
      if (!gl) return;
      const compile = (type: number, src: string) => {
        const sh = gl!.createShader(type)!;
        gl!.shaderSource(sh, src);
        gl!.compileShader(sh);
        return sh;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const u = (n: string) => gl!.getUniformLocation(prog, n);
      const uRes = u("uRes"), uTime = u("uTime"), uLevel = u("uLevel"), uPointer = u("uPointer"), uCore = u("uCore"), uAccent = u("uAccent");

      const setColours = () => {
        const cs = getComputedStyle(document.documentElement);
        gl!.uniform3fv(uCore, hexToRgb(cs.getPropertyValue("--color-arc")));
        gl!.uniform3fv(uAccent, hexToRgb(cs.getPropertyValue("--color-gold")));
        if (reduce) draw(0);
      };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.max(1, Math.round(el.clientWidth * dpr));
        const h = Math.max(1, Math.round(el.clientHeight * dpr));
        if (el.width !== w || el.height !== h) {
          el.width = w;
          el.height = h;
          gl!.viewport(0, 0, w, h);
        }
        gl!.uniform2f(uRes, w, h);
      };

      let smooth = 0;
      const t0 = performance.now();
      const draw = (now: number) => {
        smooth += ((level.current ?? 0) - smooth) * 0.25;
        gl!.uniform1f(uTime, (now - t0) / 1000);
        gl!.uniform1f(uLevel, smooth);
        const p = pointer.current ?? { x: 0, y: 0 };
        gl!.uniform2f(uPointer, p.x, -p.y);
        gl!.clearColor(0, 0, 0, 0);
        gl!.clear(gl!.COLOR_BUFFER_BIT);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      };
      const loop = (now: number) => {
        if (!visible || document.hidden) {
          raf = 0;
          return;
        }
        draw(now);
        raf = requestAnimationFrame(loop);
      };
      const wake = () => {
        if (!reduce && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
      };

      resize();
      setColours();
      draw(performance.now());
      onReady?.();
      wake();

      const ro = new ResizeObserver(() => {
        resize();
        if (reduce) draw(0);
      });
      ro.observe(el);
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        wake();
      });
      io.observe(el);
      document.addEventListener("visibilitychange", wake);
      window.addEventListener("themechange", setColours);
      cleanup.push(() => {
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", wake);
        window.removeEventListener("themechange", setColours);
        cancelAnimationFrame(raf);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      });
    };

    // After first paint and idle, so the shader never competes with the hero's text.
    // Safari before 18 has no requestIdleCallback.
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(init, { timeout: 1200 }) : window.setTimeout(init, 300);
    return () => {
      disposed = true;
      if (idle) window.cancelIdleCallback(id);
      else clearTimeout(id);
      cleanup.forEach((f) => f());
    };
  }, [level, pointer, onReady]);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
