import { useEffect, useRef } from "react";
import * as THREE from "three";

// Builds a wireframe axonometric "room" — the page's signature element:
// a hand-drafted blueprint that drifts and tilts toward the cursor.
function buildFurniture() {
  const group = new THREE.Group();
  const brass = new THREE.LineBasicMaterial({ color: 0xd3a257, transparent: true, opacity: 0.9 });
  const sage = new THREE.LineBasicMaterial({ color: 0x9aa98b, transparent: true, opacity: 0.55 });

  const addBox = (w, h, d, x, y, z, material) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const edges = new THREE.EdgesGeometry(geo);
    const line = new THREE.LineSegments(edges, material);
    line.position.set(x, y, z);
    group.add(line);
    return line;
  };

  // Room shell
  addBox(9, 4.2, 9, 0, 0.6, 0, new THREE.LineBasicMaterial({ color: 0xf8f5ee, transparent: true, opacity: 0.35 }));
  // Sofa
  addBox(3.4, 1.1, 1.3, -2, -1, 1.6, brass);
  // Coffee table
  addBox(1.4, 0.5, 0.9, -0.3, -1.35, 2.4, sage);
  // Lounge chair
  addBox(1.2, 1.3, 1.2, 2.6, -0.95, 2.2, brass);
  // Floor lamp (thin tall box)
  addBox(0.25, 2.6, 0.25, 3.4, -0.3, -0.4, sage);
  // Window frame
  addBox(2.6, 2, 0.05, -0.4, 0.8, -3.45, brass);
  // Rug outline
  addBox(4.6, 0.02, 3.2, -0.3, -1.6, 1.9, sage);

  return group;
}

export default function Hero3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(6.5, 4.2, 8.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const room = buildFurniture();
    room.rotation.y = 0.5;
    scene.add(room);

    // Drafting grid floor
    const grid = new THREE.GridHelper(16, 24, 0x6a5c48, 0x3a322a);
    grid.position.y = -1.62;
    scene.add(grid);

    // Dust mote particles
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 6 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0xd3a257, size: 0.035, transparent: true, opacity: 0.5 });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let targetRotY = 0.5;
    let targetRotX = 0;
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRotY = 0.5 + nx * 0.35;
      targetRotX = ny * 0.12;
    };
    window.addEventListener("pointermove", onMove);

    let frameId;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      if (!prefersReduced) {
        room.rotation.y += (targetRotY - room.rotation.y) * 0.03;
        room.rotation.x += (targetRotX - room.rotation.x) * 0.03;
        room.position.y = Math.sin(t * 0.4) * 0.08;
        particles.rotation.y = t * 0.02;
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
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="hero3d-canvas" aria-hidden="true" />;
}
