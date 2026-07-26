import { useEffect, useRef } from "react";
import * as THREE from "three";

// Samples the edges of a box into a point cloud
function sampleEdgePoints(geometry, matrix, positions, bases, density = 1) {
  const edges = new THREE.EdgesGeometry(geometry);
  const pos = edges.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    // skip some points for lighter density if needed
    if (density < 1 && Math.random() > density) continue;

    v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    v.applyMatrix4(matrix);
    positions.push(v.x, v.y, v.z);
    bases.push(1);
  }

  edges.dispose();
}

function buildHomeParticleField() {
  const positions = [];
  const bases = [];

  const addBox = (w, h, d, x, y, z, density = 1) => {
    const geo = new THREE.BoxGeometry(w, h, d, 2, 2, 2);
    const m = new THREE.Matrix4().makeTranslation(x, y, z);
    sampleEdgePoints(geo, m, positions, bases, density);
    geo.dispose();
  };

  // ─────────────────────────────────────────────
  // ROOM STRUCTURE
  // ─────────────────────────────────────────────
  addBox(10, 4.4, 10, 0, 0.7, 0);                    // outer walls / room shell
  addBox(9.6, 0.08, 9.6, 0, -1.55, 0);               // floor plane outline
  addBox(9.6, 0.06, 9.6, 0, 2.85, 0);                // ceiling outline

  // ─────────────────────────────────────────────
  // LIVING ROOM FURNITURE
  // ─────────────────────────────────────────────
  // Large sofa
  addBox(3.6, 1.15, 1.4, -2.1, -0.95, 2.1);
  // Sofa back cushions
  addBox(3.5, 0.55, 0.35, -2.1, -0.35, 1.55);

  // Coffee table
  addBox(1.5, 0.45, 0.95, -0.4, -1.35, 2.6);

  // Lounge chair
  addBox(1.15, 1.25, 1.15, 2.5, -0.9, 2.3);
  // Chair seat
  addBox(1.0, 0.25, 0.9, 2.5, -1.15, 2.35);

  // Side table next to chair
  addBox(0.55, 0.6, 0.55, 3.4, -1.25, 1.9);

  // Floor lamp
  addBox(0.22, 2.7, 0.22, 3.5, -0.2, -0.3);
  // Lamp shade
  addBox(0.55, 0.35, 0.55, 3.5, 1.15, -0.3);

  // ─────────────────────────────────────────────
  // WINDOW + WALL FEATURES
  // ─────────────────────────────────────────────
  // Large window frame
  addBox(3.2, 2.2, 0.08, -0.5, 0.7, -4.55);
  // Window cross bars
  addBox(3.0, 0.06, 0.06, -0.5, 0.7, -4.5);
  addBox(0.06, 2.0, 0.06, -0.5, 0.7, -4.5);

  // Bookshelf on left wall
  addBox(0.4, 2.6, 1.8, -4.5, 0.0, 0.8);
  // Shelf lines
  addBox(0.35, 0.04, 1.7, -4.5, -0.6, 0.8);
  addBox(0.35, 0.04, 1.7, -4.5, 0.2, 0.8);
  addBox(0.35, 0.04, 1.7, -4.5, 1.0, 0.8);

  // ─────────────────────────────────────────────
  // RUG + DECOR
  // ─────────────────────────────────────────────
  // Area rug outline
  addBox(4.8, 0.02, 3.4, -0.5, -1.52, 2.0);

  // Small plant pot near window
  addBox(0.4, 0.55, 0.4, 1.8, -1.25, -3.8);
  // Plant stem
  addBox(0.06, 0.9, 0.06, 1.8, -0.5, -3.8);

  // TV / media console against back wall
  addBox(2.8, 0.5, 0.5, 0.3, -1.3, -3.9);
  // Screen outline
  addBox(2.4, 1.3, 0.06, 0.3, -0.2, -4.1);

  // ─────────────────────────────────────────────
  // AMBIENT DUST (sunlit room feeling)
  // ─────────────────────────────────────────────
  const dustCount = 160;
  for (let i = 0; i < dustCount; i++) {
    positions.push(
      (Math.random() - 0.5) * 12,
      Math.random() * 5.5 - 1.4,
      (Math.random() - 0.5) * 12
    );
    bases.push(0.25 + Math.random() * 0.3);
  }

  return {
    positions: new Float32Array(positions),
    bases: new Float32Array(bases),
  };
}

// Soft round glow texture
function makeGlowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,244,220,0.65)");
  gradient.addColorStop(1, "rgba(255,244,220,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const VERTEX_SHADER = `
  uniform vec3 uMouse;
  uniform float uTime;
  attribute float aBase;
  varying float vHighlight;
  varying float vBase;

  void main() {
    vBase = aBase;

    float dist = distance(position, uMouse);
    float influence = smoothstep(2.8, 0.0, dist);
    vHighlight = influence;

    vec3 dir = normalize(position - uMouse + 0.0001);
    vec3 displaced = position + dir * influence * 0.28;
    displaced.y += sin(uTime * 0.55 + position.x * 1.4) * 0.018;

    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    gl_PointSize = (aBase * 3.2 + influence * 9.0) * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vHighlight;
  varying float vBase;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.0, d);
    vec3 color = mix(uColorA, uColorB, vHighlight);
    gl_FragColor = vec4(color, alpha * (0.30 + vHighlight * 0.70) * vBase);
  }
`;

export default function Hero3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    );
    // Slightly more inviting angle looking into the living room
    camera.position.set(7.2, 3.8, 9.2);
    camera.lookAt(0, 0.3, 0.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    // Warm floor disk
    const floorGeo = new THREE.CircleGeometry(10, 64);
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0x2a2117,
      transparent: true,
      opacity: 0.5,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.58;
    scene.add(floor);

    // Soft concentric rings for depth
    const ringsGroup = new THREE.Group();
    for (let r = 1.8; r <= 9; r += 1.6) {
      const ringGeo = new THREE.RingGeometry(r, r + 0.012, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x8a7350,
        transparent: true,
        opacity: 0.1,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.575;
      ringsGroup.add(ring);
    }
    scene.add(ringsGroup);

    const { positions, bases } = buildHomeParticleField();

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    geometry.setAttribute("aBase", new THREE.BufferAttribute(bases, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uMouse: { value: new THREE.Vector3(0, 0, 0) },
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(0xd3a257) }, // brass
        uColorB: { value: new THREE.Color(0xfff2d8) }, // warm highlight
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const field = new THREE.Points(geometry, material);
    field.rotation.y = 0.42;
    scene.add(field);

    // Cursor lamp glow
    const glowTexture = makeGlowTexture();
    const lampMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffe6b0,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lamp = new THREE.Sprite(lampMaterial);
    lamp.scale.set(3.4, 3.4, 1);
    scene.add(lamp);

    const raycaster = new THREE.Raycaster();
    const pointerPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const targetPoint = new THREE.Vector3(0, 0.4, 5.5);
    const mouseWorld = new THREE.Vector3(0, 0.4, 5.5);
    const ndc = new THREE.Vector2(0, 0);

    let targetRotY = 0.42;
    let targetRotX = 0;
    let hovering = false;

    const updatePointer = (clientX, clientY) => {
      const rect = mount.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(pointerPlane, hit)) {
        targetPoint.copy(hit);
      }

      targetRotY = 0.42 + ndc.x * 0.32;
      targetRotX = ndc.y * 0.11;
      hovering = true;
    };

    const onMove = (e) => updatePointer(e.clientX, e.clientY);
    const onLeave = () => {
      targetPoint.set(0, 0.4, 5.5);
      hovering = false;
    };

    window.addEventListener("pointermove", onMove);
    mount.addEventListener("pointerleave", onLeave);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      material.uniforms.uTime.value = t;

      if (!prefersReduced) {
        field.rotation.y += (targetRotY - field.rotation.y) * 0.028;
        field.rotation.x += (targetRotX - field.rotation.x) * 0.028;
        field.position.y = Math.sin(t * 0.38) * 0.07;

        mouseWorld.lerp(targetPoint, 0.075);
        material.uniforms.uMouse.value.copy(mouseWorld);

        lamp.position.copy(mouseWorld);
        const pulse = 3.4 + Math.sin(t * 1.3) * 0.18;
        lamp.scale.set(pulse, pulse, 1);
        lampMaterial.opacity = hovering ? 0.62 : 0.26;
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      mount.removeEventListener("pointerleave", onLeave);
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      ringsGroup.children.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
      });
      glowTexture.dispose();
      lampMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    />
  );
}