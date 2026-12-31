import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Small modelling helpers. The mesh origin stays local to its parent.
function tools() {
  const mats = new Map();
  function mat(color, metalness = 0.02, roughness = 0.48, extra = {}) {
    return new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      ...extra,
    });
  }
  function material(c) {
    if (c?.isMaterial) return c;
    if (!mats.has(c)) mats.set(c, mat(c));
    return mats.get(c);
  }
  function put(parent, child, x = 0, y = 0, z = 0) {
    child.position.set(x, y, z);
    parent.add(child);
    return child;
  }
  function group(parent, ...xyz) {
    return put(parent, new T.Group(), ...xyz);
  }
  function mesh(parent, geo, color, ...xyz) {
    return put(parent, new T.Mesh(geo, material(color)), ...xyz);
  }
  function box(p, c, w, h, d, x, y, z, r = 0) {
    return mesh(
      p,
      r
        ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2))
        : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  }
  function cyl(p, c, r, h, x, y, z, top = r, n = 48) {
    return mesh(p, new T.CylinderGeometry(top, r, h, n), c, x, y, z);
  }
  function ball(p, c, r, x, y, z, sx = 1, sy = 1, sz = 1) {
    const obj = mesh(p, new T.SphereGeometry(r, 28, 18), c, x, y, z);
    obj.scale.set(sx, sy, sz);
    return obj;
  }
  function rod(p, c, r, a, b, n = 12) {
    const u = new T.Vector3(...a),
      v = new T.Vector3(...b),
      mid = u.clone().lerp(v, 0.5);
    const obj = cyl(p, c, r, u.distanceTo(v), ...mid.toArray(), r, n);
    obj.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      v.sub(u).normalize(),
    );
    return obj;
  }
  function ring(p, c, r, t, x, y, z) {
    return mesh(p, new T.TorusGeometry(r, t, 10, 72), c, x, y, z);
  }
  function texture(w, h, draw) {
    const paper = document.createElement("canvas");
    paper.width = w;
    paper.height = h;
    draw(paper.getContext("2d"), w, h);
    const map = new T.CanvasTexture(paper);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  function label(p, w, h, x, y, z, draw) {
    const map = texture(768, Math.max(64, Math.round((768 * h) / w)), draw);
    return mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
  }
  function shadow(p, w, d, y, x = 0, z = 0) {
    const map = texture(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
      g.addColorStop(0, "#10091493");
      g.addColorStop(0.52, "#180a182f");
      g.addColorStop(1, "#0000");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    });
    const plane = mesh(
      p,
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
    plane.rotation.x = -Math.PI / 2;
    return plane;
  }
  return {
    T,
    mat,
    put,
    group,
    mesh,
    box,
    cyl,
    ball,
    rod,
    ring,
    texture,
    label,
    shadow,
  };
}
export default function Stage({
  make,
  params = {},
  span = 6,
  yaw = 0,
  pitch = 0,
  light = 1,
  poster,
  description,
}) {
  const canvas = useRef(),
    latest = useRef(params);
  const [failed, fail] = useState(false);
  latest.current = params;
  useEffect(() => {
    const el = canvas.current,
      view = el.ownerDocument.defaultView;
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
    camera.position.z = 18;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: el,
        alpha: true,
        preserveDrawingBuffer: params.exportable === true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      fail(true);
      return;
    }
    const kit = tools();
    const env = kit.texture(256, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      [
        "#ddddeb",
        "#8b8294",
        "#302e3c",
        "#eee8db",
        "#403849",
        "#aaa4ad",
      ].forEach((c, i) => g.addColorStop(i / 5, c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (const x of [5, 38, 122, 190]) {
        ctx.fillStyle = "white";
        ctx.fillRect(x, 22, x === 38 ? 45 : 11, 58);
        ctx.fillStyle = "#151320";
        ctx.fillRect(x - 4, 22, 4, 58);
      }
    });
    env.mapping = T.EquirectangularReflectionMapping;
    scene.environment = env;
    scene.environmentIntensity = 0.64 * light;
    scene.add(new T.HemisphereLight(0xfff6ee, 0xb0b2dc, 0.78 * light));
    for (const [x, y, z, power, color] of [
      [-4, 6, 4, 2.05, 0xfff4de],
      [4, 2, -4, 2.5, 0xd8e5ff],
    ]) {
      const sun = new T.DirectionalLight(color, power * light);
      sun.position.set(x, y, z);
      scene.add(sun);
    }
    const pivot = kit.group(scene),
      root = kit.group(pivot);
    const reduced = view.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = make({ ...kit, scene, root, camera });
    let tx = yaw,
      ty = pitch,
      drag = null,
      frame = 0,
      last = 0,
      time = 0,
      visible = true,
      dirty = true,
      prev;
    pivot.rotation.order = "XYZ";
    pivot.rotation.set(pitch, yaw, 0);
    function start(e) {
      el.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, tx, ty];
    }
    function move(e) {
      if (!drag) return;
      tx = drag[2] + (e.clientX - drag[0]) * 0.012;
      ty = T.MathUtils.clamp(
        drag[3] + (e.clientY - drag[1]) * 0.008,
        pitch - 0.54,
        pitch + 0.54,
      );
    }
    function stop() {
      drag = null;
    }
    function reset() {
      tx = yaw;
      ty = pitch;
    }
    function key(e) {
      if (e.key === "Home") reset();
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft")
        tx += e.key === "ArrowRight" ? 0.25 : -0.25;
      else return;
      e.preventDefault();
    }
    const bindings = {
      pointerdown: start,
      pointermove: move,
      pointerup: stop,
      pointercancel: stop,
      dblclick: reset,
      keydown: key,
      webglcontextlost: () => fail(true),
    };
    Object.entries(bindings).forEach(([name, fn]) =>
      el.addEventListener(name, fn),
    );
    function resize() {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      const unit = span / (2 * Math.min(w, h));
      camera.left = -w * unit;
      camera.right = w * unit;
      camera.top = h * unit;
      camera.bottom = -h * unit;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(1.7, view.devicePixelRatio, Math.sqrt(1250000 / (w * h))),
      );
      renderer.setSize(w, h, false);
      dirty = true;
    }
    const size = new ResizeObserver(resize),
      watch = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
    size.observe(el);
    watch.observe(el);
    resize();
    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (!visible || el.ownerDocument.hidden || now - last < 30) return;
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      const active =
        Math.abs(pivot.rotation.x - ty) + Math.abs(pivot.rotation.y - tx) >
        0.0001;
      if (reduced && !active && !dirty && prev === latest.current) return;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 12);
      pivot.rotation.x += (ty - pivot.rotation.x) * k;
      pivot.rotation.y += (tx - pivot.rotation.y) * k;
      if (!reduced) time += dt;
      draw?.(time, latest.current, reduced ? 0 : dt);
      renderer.render(scene, camera);
      dirty = false;
      prev = latest.current;
      el.dataset.ready = "true";
    }
    tick(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      Object.entries(bindings).forEach(([name, fn]) =>
        el.removeEventListener(name, fn),
      );
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material].flat())
          if (m) {
            m.map?.dispose();
            m.dispose();
          }
      });
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [make, span, yaw, pitch, light]);
  return (
    <figure className="scene3d">
      {failed ? (
        <img src={poster} alt={description} />
      ) : (
        <canvas
          ref={canvas}
          aria-label={description + ". Drag to rotate. Double-click to reset."}
          tabIndex={0}
        />
      )}
      <figcaption>
        {failed ? "Static view · WebGL unavailable" : "↔  Drag to rotate"}
      </figcaption>
    </figure>
  );
}
