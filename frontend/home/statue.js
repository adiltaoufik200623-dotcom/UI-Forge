import * as T from "three";
import { unzlibSync } from "fflate";
import model from "./sculpture.bin?url&inline";
import { sculptureFrag, sculptureVert, screenFrag, screenVert } from "./metal";

function bustGeometry() {
  // Quantized positions followed by indexed triangles. See CREDITS.md for the source.
  const bytes = unzlibSync(
    Uint8Array.from(atob(model.split(",")[1]), (ch) => ch.charCodeAt(0)),
  );
  const count = new Uint16Array(bytes.buffer, 0, 1)[0];
  const geometry = new T.BufferGeometry();
  const coords = new Int16Array(bytes.buffer, 2, count * 3);
  geometry.setAttribute(
    "position",
    new T.BufferAttribute(
      Float32Array.from(coords, (n) => n / 8000),
      3,
    ),
  );
  geometry.setIndex(
    new T.BufferAttribute(new Uint16Array(bytes.buffer, 2 + count * 6), 1),
  );
  geometry.computeVertexNormals();
  return geometry;
}

export function startStatue(canvas, status, knot = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    powerPreference: "low-power",
  });
  const metal = new T.WebGLRenderTarget(1, 1);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.31, 2.31, 2.22, -2.4, 0.1, 20);
  camera.position.z = 8;
  const uniforms = {
    time: { value: 0 },
    metal: { value: metal.texture },
    dissolve: { value: 0 },
  };
  const bust = new T.Mesh(
    knot ? new T.TorusKnotGeometry(0.98, 0.315, 380, 52, 2, 3) : bustGeometry(),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: sculptureVert,
      fragmentShader: sculptureFrag,
    }),
  );
  scene.add(bust);
  const screen = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: screenVert,
      fragmentShader: screenFrag,
      transparent: true,
      depthTest: false,
    }),
  );
  screen.frustumCulled = false;
  function resize() {
    const side = Math.min(
      matchMedia("(pointer:coarse)").matches ? 850 : 1080,
      Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 1.4)),
    );
    renderer.setSize(side, side, false);
    metal.setSize(side, side);
  }
  let frame,
    last = 0,
    elapsed = 0,
    x = 0,
    y = 0;
  function render(now) {
    frame = 0;
    const delta = now - last;
    if (delta >= 32 || status.paused) {
      last = now;
      if (!status.paused) {
        elapsed += Math.min(delta, 66) * 0.001;
        x += (status.x - x) * 0.07;
        y += (status.y - y) * 0.07;
      }
      const t = elapsed,
        step = status.progress;
      uniforms.time.value = t;
      uniforms.dissolve.value = step * 0.24;
      if (knot) {
        bust.rotation.set(
          -0.38 + y * 0.34 + Math.sin(0.37 * t) * 0.33,
          0.44 + x * 0.55 + 0.24 * t,
          -0.48 + t * 0.09,
        );
      } else
        bust.rotation.set(
          0.02 + y * 0.105 + 0.036 * Math.sin(0.6 * t),
          -1.247 + x * 0.255 + Math.sin(0.48 * t) * 0.19 + step * 1.25,
          0.028,
          "YXZ",
        );
      bust.position.y = Math.sin(0.87 * t) * 0.039;
      if (knot) bust.position.y = 0.23 + Math.sin(0.87 * t) * 0.042;
      renderer.setRenderTarget(metal);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(screen, camera);
      canvas.dataset.ready = "true";
    }
    if (!status.paused) frame = requestAnimationFrame(render);
  }
  function update() {
    if (!status.visible) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) frame = requestAnimationFrame(render);
  }
  const observer = new ResizeObserver(() => {
    resize();
    update();
  });
  observer.observe(canvas);
  resize();
  update();
  return {
    update,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const mesh of [bust, screen]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      metal.dispose();
      renderer.dispose();
    },
  };
}
