import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Gallery3DPreview({ imageUrl, rotation, edgeOpacity, wireframe, zoom, alt }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !imageUrl) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f6efe7");
    scene.fog = new THREE.Fog("#f6efe7", 8, 16);

    const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 1.9, 5.8);
    camera.lookAt(0, 1.4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.MeshPhysicalMaterial({
        color: 0x16110b,
        roughness: 0.28,
        metalness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 5.2),
      new THREE.MeshStandardMaterial({ color: 0xf3e6d3, roughness: 0.96 })
    );
    wall.position.set(0, 2.6, -3.8);
    scene.add(wall);

    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load(imageUrl, (loadedTexture) => {
      loadedTexture.colorSpace = THREE.SRGBColorSpace;
      loadedTexture.anisotropy = 8;
      loadedTexture.wrapS = THREE.ClampToEdgeWrapping;
      loadedTexture.wrapT = THREE.ClampToEdgeWrapping;
    });

    const artworkMaterial = new THREE.MeshPhysicalMaterial({
      map: texture,
      roughness: 0.16,
      metalness: 0.03,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      sheen: 0.25,
      sheenRoughness: 0.2,
      reflectivity: 0.85,
    });

    const artwork = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.1), artworkMaterial);
    artwork.position.set(0, 1.45, 0.08);
    artwork.castShadow = true;
    artwork.receiveShadow = true;
    group.add(artwork);

    const frameMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x111111,
      metalness: 0.72,
      roughness: 0.2,
      transparent: true,
      opacity: edgeOpacity,
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 0.12), frameMaterial);
    frame.position.set(0, 1.45, 0.02);
    frame.castShadow = true;
    group.add(frame);

    if (wireframe) {
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(3.4, 2.3, 0.12)),
        new THREE.LineBasicMaterial({ color: 0x8b6d48, transparent: true, opacity: Math.max(0.25, edgeOpacity) })
      );
      wire.position.copy(frame.position);
      group.add(wire);
    }

    const glowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.6),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14 })
    );
    glowPlane.position.set(0, 1.45, -0.16);
    group.add(glowPlane);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x4a2b18, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0xcaa16f, 22, 20, 2);
    fillLight.position.set(-3.2, 2.2, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x9cb2ff, 16, 15, 2);
    rimLight.position.set(2.8, 2, -2.5);
    scene.add(rimLight);

    const clock = new THREE.Clock();
    let frameId;
    const animate = () => {
      const elapsed = clock.getElapsedTime();
      artwork.position.y = 1.45 + Math.sin(elapsed * 0.8) * 0.018;
      frame.position.y = artwork.position.y;
      group.rotation.y = THREE.MathUtils.degToRad(rotation);
      group.scale.set(zoom, zoom, zoom);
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
      window.removeEventListener("resize", onResize);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, [imageUrl, rotation, edgeOpacity, wireframe, zoom]);

  return <div ref={mountRef} className="gallery__viewer__canvas" aria-label={alt || "Ultra-realistic 3D render"} />;
}
