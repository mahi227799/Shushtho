"use client";

/* Visual effects: 3D tilt cards, a 3D orb with orbiting rings, and a 3D capsule.
   All pure CSS 3D transforms, so they run on low-end Android phones without WebGL. */

import { useEffect, useRef } from "react";

type TiltProps = React.HTMLAttributes<HTMLDivElement> & { max?: number; glare?: boolean; as?: "div" };

/** Card that tilts toward the mouse on laptops, and gently follows phone tilt (gyroscope) on Android. */
export function Tilt({ max = 10, glare = true, className = "", children, style, ...rest }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const set = (rx: number, ry: number, gx = 50, gy = 50) => {
      el.style.setProperty("--rx", `${rx}deg`);
      el.style.setProperty("--ry", `${ry}deg`);
      el.style.setProperty("--gx", `${gx}%`);
      el.style.setProperty("--gy", `${gy}%`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      set((0.5 - py) * max, (px - 0.5) * max, px * 100, py * 100);
    };
    const leave = () => set(0, 0);
    const orient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      const rx = Math.max(-1, Math.min(1, (e.beta - 40) / 30)) * -max * 0.5;
      const ry = Math.max(-1, Math.min(1, e.gamma / 30)) * max * 0.5;
      set(rx, ry, 50 + ry * 4, 50 - rx * 4);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse) window.addEventListener("deviceorientation", orient);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("deviceorientation", orient);
    };
  }, [max]);

  return (
    <div ref={ref} className={"tilt " + className} style={style} {...rest}>
      {children}
      {glare && <span className="glare" aria-hidden />}
    </div>
  );
}

/** Glowing core with three rings spinning in 3D. */
export function Orb3D({ size = 92, color = "255,255,255", children }: { size?: number; color?: string; children?: React.ReactNode }) {
  return (
    <div className="orb" style={{ width: size, height: size, ["--oc" as string]: color }} aria-hidden={!children}>
      <div className="orb-ring r1" />
      <div className="orb-ring r2" />
      <div className="orb-ring r3" />
      <div className="orb-core">{children}</div>
    </div>
  );
}

/** A solid-looking capsule built from stacked layers, spinning in 3D. */
export function Pill3D({ a = "#22D39B", b = "#ECF4F1", size = 1 }: { a?: string; b?: string; size?: number }) {
  const layers = Array.from({ length: 9 }, (_, i) => i - 4);
  return (
    <div className="pill3d-wrap" style={{ transform: `scale(${size})` }} aria-hidden>
      <div className="pill3d">
        {layers.map((z) => (
          <div
            key={z}
            className="pill3d-layer"
            style={{
              transform: `translateZ(${z * 2.2}px)`,
              background: `linear-gradient(90deg, ${a} 0 50%, ${b} 50% 100%)`,
              filter: `brightness(${1 - Math.abs(z) * 0.07})`,
            }}
          />
        ))}
        <div className="pill3d-shine" style={{ transform: "translateZ(10px)" }} />
      </div>
      <div className="pill3d-shadow" />
    </div>
  );
}
