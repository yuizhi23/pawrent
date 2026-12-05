import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Layers,
  Box,
  Eye,
  Sliders,
  Play,
  Pause,
} from 'lucide-react';

import { Character } from '../types';
import { CHARACTERS_DATA } from './InteractiveArtwork';
import { soundscape } from '../audio/soundscape';
import { assetUrl } from '../utils/assetUrl';

interface ThreeDExperienceProps {
  onSelectCharacter: (char: Character) => void;
}

export const ThreeDExperience: React.FC<ThreeDExperienceProps> = ({ onSelectCharacter }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sceneMode, setSceneMode] = useState<'depth' | 'layers'>('depth');
  const [depthIntensity, setDepthIntensity] = useState<number>(1.2);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isHoveredChar, setIsHoveredChar] = useState<string | null>(null);
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [showControlsHint, setShowControlsHint] = useState<boolean>(true);

  // References to Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const depthMeshRef = useRef<THREE.Mesh | null>(null);
  const layersGroupRef = useRef<THREE.Group | null>(null);
  const depthMaterialRef = useRef<THREE.ShaderMaterial | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());

  // Camera Orbit state
  const orbitState = useRef({
    isDragging: false,
    prevMouse: { x: 0, y: 0 },
    rotation: { x: 0, y: 0 },
    targetRotation: { x: 0, y: 0 },
    distance: 3.2,
    targetDistance: 3.2,
    pan: { x: 0, y: 0 },
    targetPan: { x: 0, y: 0 },
  });

  // Hotspots definitions in 3D normalized coordinates [-1 to 1]
  const hotspotMeshes = useRef<{ char: Character; mesh: THREE.Mesh }[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 560;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 3.2);
    cameraRef.current = camera;

    // 2. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0xfff8f0, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffecd2, 1.0);
    dirLight.position.set(2, 3, 4);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xffd4b8, 1.5, 8);
    pointLight.position.set(0, 1, 2);
    scene.add(pointLight);

    // 4. Texture Loader
    const textureLoader = new THREE.TextureLoader();
    const originalTex = textureLoader.load(assetUrl('/assets/original.jpg'));
    originalTex.generateMipmaps = true;
    originalTex.minFilter = THREE.LinearMipmapLinearFilter;

    const depthTex = textureLoader.load(assetUrl('/assets/depth_map.jpg'));
    depthTex.generateMipmaps = true;
    depthTex.minFilter = THREE.LinearMipmapLinearFilter;

    // Layer textures
    const bgTex = textureLoader.load(assetUrl('/assets/3d_bg.jpg'));
    const girlLeftTex = textureLoader.load(assetUrl('/assets/layer_girl_left.png'));
    const catLeftTex = textureLoader.load(assetUrl('/assets/layer_cat_left.png'));
    const catRightTex = textureLoader.load(assetUrl('/assets/layer_cat_right.png'));

    // 5. Volumetric 2.5D Depth Shader Mesh
    // Aspect ratio: 2400 / 1792 = 1.339
    const planeW = 2.4;
    const planeH = planeW / (2400 / 1792);

    const depthGeometry = new THREE.PlaneGeometry(planeW, planeH, 220, 160);

    const depthShaderMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: originalTex },
        uDepthMap: { value: depthTex },
        uDisplacementScale: { value: 0.35 * depthIntensity },
        uTime: { value: 0 },
        uSelectedChar: { value: 0 }, // 0: none, 1: girl-left, 2: girl-right, 3: cat-left, 4: cat-right
        uHoveredChar: { value: 0 },
      },
      vertexShader: `
        uniform sampler2D uDepthMap;
        uniform float uDisplacementScale;
        uniform float uTime;
        uniform int uSelectedChar;
        uniform int uHoveredChar;

        varying vec2 vUv;
        varying float vDepth;
        varying vec3 vNormalVec;

        void main() {
          vUv = uv;
          float depth = texture2D(uDepthMap, uv).r;
          vDepth = depth;

          vec3 pos = position;

          // Realistic volumetric 2.5D depth extrusion
          pos.z += depth * uDisplacementScale;

          // Organic subtle breathing animation
          // Cats (bottom foreground: depth > 0.6)
          if (depth > 0.62) {
            float breath = sin(uTime * 2.8) * 0.015 * depth;
            pos.z += breath;
            pos.y += cos(uTime * 2.8) * 0.008;

            // Cat ear subtle twitch on upper bounds of cat
            if (uv.y > 0.35 && uv.y < 0.52) {
              float twitch = sin(uTime * 5.0) * step(0.92, sin(uTime * 0.8)) * 0.012;
              pos.y += twitch;
            }
          }

          // Girls (middle ground: depth between 0.3 and 0.62)
          if (depth > 0.28 && depth <= 0.62) {
            float girlBreath = sin(uTime * 1.6 + 0.8) * 0.012 * depth;
            pos.z += girlBreath;
            // Subtle hair sway
            pos.x += sin(uTime * 1.2 + uv.y * 3.0) * 0.006 * (1.0 - uv.y);
          }

          // Highlight pop forward if selected
          // Center Girl (Yuki): uv.y > 0.45
          if (uSelectedChar == 1 && uv.x >= 0.28 && uv.x <= 0.72 && uv.y > 0.45) {
            pos.z += 0.06;
          }
          // Left Cat: uv.x < 0.5, uv.y <= 0.45
          if (uSelectedChar == 3 && uv.x < 0.5 && uv.y <= 0.45) {
            pos.z += 0.08;
          }
          // Right Cat: uv.x >= 0.5, uv.y <= 0.45
          if (uSelectedChar == 4 && uv.x >= 0.5 && uv.y <= 0.45) {
            pos.z += 0.08;
          }

          vNormalVec = normalMatrix * normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        uniform sampler2D uDepthMap;
        uniform float uTime;
        uniform int uSelectedChar;
        uniform int uHoveredChar;

        varying vec2 vUv;
        varying float vDepth;
        varying vec3 vNormalVec;

        void main() {
          vec4 color = texture2D(uTexture, vUv);

          // Subtle organic eye blinking:
          // Center Girl eyes: uv ~ (0.50, 0.71)
          // Left Cat eyes: uv ~ (0.33, 0.26)
          // Right Cat eyes: uv ~ (0.69, 0.27)
          float blinkCycle = mod(uTime, 4.2);
          float isBlinking = smoothstep(0.0, 0.07, blinkCycle) * (1.0 - smoothstep(0.12, 0.19, blinkCycle));

          // Soft blink compression on eye region
          float dEyeG1 = length((vUv - vec2(0.50, 0.71)) * vec2(1.0, 1.8));
          float dEyeC1 = length((vUv - vec2(0.33, 0.26)) * vec2(1.0, 1.6));
          float dEyeC2 = length((vUv - vec2(0.69, 0.27)) * vec2(1.0, 1.6));

          if ((dEyeG1 < 0.045 || dEyeC1 < 0.038 || dEyeC2 < 0.038) && isBlinking > 0.0) {
            // Natural eyelid shade during blink
            color.rgb = mix(color.rgb, color.rgb * 0.75 + vec3(0.08, 0.05, 0.04), isBlinking * 0.85);
          }

          // Subtle rim lighting
          vec3 viewDir = vec3(0.0, 0.0, 1.0);
          float rim = 1.0 - max(dot(normalize(vNormalVec), viewDir), 0.0);
          rim = smoothstep(0.6, 1.0, rim);
          color.rgb += vec3(0.12, 0.08, 0.05) * rim * vDepth;

          // Interactive Hover Glow
          bool isThisCharHovered = false;
          if (uHoveredChar == 1 && vUv.x >= 0.28 && vUv.x <= 0.72 && vUv.y > 0.45 && vDepth > 0.2) isThisCharHovered = true;
          if (uHoveredChar == 3 && vUv.x < 0.5 && vUv.y <= 0.45 && vDepth > 0.3) isThisCharHovered = true;
          if (uHoveredChar == 4 && vUv.x >= 0.5 && vUv.y <= 0.45 && vDepth > 0.3) isThisCharHovered = true;

          if (isThisCharHovered) {
            color.rgb += vec3(0.08, 0.05, 0.04) + vec3(0.1, 0.06, 0.02) * sin(uTime * 3.5);
          }

          gl_FragColor = color;
        }
      `,
      side: THREE.DoubleSide,
    });
    depthMaterialRef.current = depthShaderMaterial;

    const depthMesh = new THREE.Mesh(depthGeometry, depthShaderMaterial);
    scene.add(depthMesh);
    depthMeshRef.current = depthMesh;

    // 6. Multi-layer Parallax Diorama Group (Alternative Mode)
    const layersGroup = new THREE.Group();
    layersGroup.visible = false;
    scene.add(layersGroup);
    layersGroupRef.current = layersGroup;

    // Layer A: Background Plate (Z = -0.35)
    const bgMat = new THREE.MeshBasicMaterial({ map: bgTex });
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW * 1.08, planeH * 1.08), bgMat);
    bgMesh.position.set(0, 0, -0.35);
    layersGroup.add(bgMesh);

    // Layer B: Girl Midground (Z = -0.05)
    const girlLeftMat = new THREE.MeshBasicMaterial({ map: girlLeftTex, transparent: true });
    const girlLeftMesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), girlLeftMat);
    girlLeftMesh.position.set(0, 0, -0.05);
    layersGroup.add(girlLeftMesh);

    // Layer C: Cats Foreground (Z = 0.25)
    const catLeftMat = new THREE.MeshBasicMaterial({ map: catLeftTex, transparent: true });
    const catLeftMesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), catLeftMat);
    catLeftMesh.position.set(0, 0, 0.22);
    layersGroup.add(catLeftMesh);

    const catRightMat = new THREE.MeshBasicMaterial({ map: catRightTex, transparent: true });
    const catRightMesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), catRightMat);
    catRightMesh.position.set(0, 0, 0.22);
    layersGroup.add(catRightMesh);

    // 7. Clickable 3D Hotspot Targets (Invisible planes for raycasting)
    hotspotMeshes.current = [];
    CHARACTERS_DATA.forEach(char => {
      // Convert percentage coordinates to 3D plane coordinates
      const normX = (char.hotspot.centerX / 100 - 0.5) * planeW;
      const normY = -(char.hotspot.centerY / 100 - 0.5) * planeH;
      const normW = (char.hotspot.width / 100) * planeW;
      const normH = (char.hotspot.height / 100) * planeH;

      const hitGeo = new THREE.PlaneGeometry(normW, normH);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.set(normX, normY, 0.2);
      hitMesh.userData = { charId: char.id, character: char };
      scene.add(hitMesh);
      hotspotMeshes.current.push({ char, mesh: hitMesh });
    });

    // 8. Event Listeners for Drag Orbit & Zoom
    let isMouseDown = false;
    let startX = 0;
    let startY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isMouseDown = true;
      startX = e.clientX;
      startY = e.clientY;
      orbitState.current.prevMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      mouseRef.current.set(mouseX, mouseY);

      // Raycast for hover
      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObjects(
        hotspotMeshes.current.map(h => h.mesh)
      );

      if (intersects.length > 0) {
        const hitChar = intersects[0].object.userData.character as Character;
        setIsHoveredChar(hitChar.id);
        const charNum =
          hitChar.id === 'girl-left'
            ? 1
            : hitChar.id === 'cat-left'
            ? 3
            : 4;
        if (depthMaterialRef.current) {
          depthMaterialRef.current.uniforms.uHoveredChar.value = charNum;
        }
      } else {
        setIsHoveredChar(null);
        if (depthMaterialRef.current) {
          depthMaterialRef.current.uniforms.uHoveredChar.value = 0;
        }
      }

      if (!isMouseDown) {
        // Subtle cursor parallax when not dragging
        orbitState.current.targetPan.x = mouseX * 0.12;
        orbitState.current.targetPan.y = mouseY * 0.12;
        return;
      }

      const deltaX = e.clientX - orbitState.current.prevMouse.x;
      const deltaY = e.clientY - orbitState.current.prevMouse.y;
      orbitState.current.prevMouse = { x: e.clientX, y: e.clientY };

      orbitState.current.targetRotation.y += deltaX * 0.006;
      orbitState.current.targetRotation.x += deltaY * 0.006;

      // Limit vertical tilt
      orbitState.current.targetRotation.x = Math.max(
        -0.55,
        Math.min(0.55, orbitState.current.targetRotation.x)
      );
      orbitState.current.targetRotation.y = Math.max(
        -0.85,
        Math.min(0.85, orbitState.current.targetRotation.y)
      );
    };

    const onMouseUp = (e: MouseEvent) => {
      const moved = Math.hypot(e.clientX - startX, e.clientY - startY);
      isMouseDown = false;

      // If user barely moved mouse, treat as click
      if (moved < 5) {
        raycasterRef.current.setFromCamera(mouseRef.current, camera);
        const intersects = raycasterRef.current.intersectObjects(
          hotspotMeshes.current.map(h => h.mesh)
        );

        if (intersects.length > 0) {
          const hitChar = intersects[0].object.userData.character as Character;
          setSelectedCharId(hitChar.id);
          const charNum =
            hitChar.id === 'girl-left'
              ? 1
              : hitChar.id === 'cat-left'
              ? 3
              : 4;
          if (depthMaterialRef.current) {
            depthMaterialRef.current.uniforms.uSelectedChar.value = charNum;
          }
          soundscape.playPop();
          if (hitChar.id.startsWith('cat')) {
            soundscape.playPurr();
          } else {
            soundscape.playChime(659);
          }
          onSelectCharacter(hitChar);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitState.current.targetDistance += e.deltaY * 0.0025;
      orbitState.current.targetDistance = Math.max(1.8, Math.min(4.8, orbitState.current.targetDistance));
    };

    // Touch gesture support
    let touchStartX = 0;
    let touchStartY = 0;
    let initialPinchDist = 0;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        orbitState.current.prevMouse = { x: touchStartX, y: touchStartY };
      } else if (e.touches.length === 2) {
        initialPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - orbitState.current.prevMouse.x;
        const deltaY = e.touches[0].clientY - orbitState.current.prevMouse.y;
        orbitState.current.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };

        orbitState.current.targetRotation.y += deltaX * 0.007;
        orbitState.current.targetRotation.x += deltaY * 0.007;

        orbitState.current.targetRotation.x = Math.max(
          -0.55,
          Math.min(0.55, orbitState.current.targetRotation.x)
        );
        orbitState.current.targetRotation.y = Math.max(
          -0.85,
          Math.min(0.85, orbitState.current.targetRotation.y)
        );
      } else if (e.touches.length === 2) {
        const currentDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const diff = initialPinchDist - currentDist;
        initialPinchDist = currentDist;
        orbitState.current.targetDistance += diff * 0.008;
        orbitState.current.targetDistance = Math.max(1.8, Math.min(4.8, orbitState.current.targetDistance));
      }
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });

    // 9. Resize Observer
    const onResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 10. Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      clock.getDelta();
      const elapsedTime = clock.getElapsedTime();

      // Update shader time uniform
      if (depthMaterialRef.current) {
        depthMaterialRef.current.uniforms.uTime.value = elapsedTime;
      }

      // Smooth interpolation for orbit rotation & camera distance
      orbitState.current.rotation.x +=
        (orbitState.current.targetRotation.x - orbitState.current.rotation.x) * 0.08;
      orbitState.current.rotation.y +=
        (orbitState.current.targetRotation.y - orbitState.current.rotation.y) * 0.08;
      orbitState.current.distance +=
        (orbitState.current.targetDistance - orbitState.current.distance) * 0.08;
      orbitState.current.pan.x +=
        (orbitState.current.targetPan.x - orbitState.current.pan.x) * 0.06;
      orbitState.current.pan.y +=
        (orbitState.current.targetPan.y - orbitState.current.pan.y) * 0.06;

      // Gentle auto-sway when idle
      let autoSwayY = 0;
      let autoSwayX = 0;
      if (autoRotate && !isMouseDown) {
        autoSwayY = Math.sin(elapsedTime * 0.8) * 0.12;
        autoSwayX = Math.cos(elapsedTime * 0.6) * 0.04;
      }

      // Update Camera Position
      const rotY = orbitState.current.rotation.y + autoSwayY;
      const rotX = orbitState.current.rotation.x + autoSwayX;
      const dist = orbitState.current.distance;

      camera.position.x = dist * Math.sin(rotY) * Math.cos(rotX) + orbitState.current.pan.x;
      camera.position.y = dist * Math.sin(-rotX) + orbitState.current.pan.y;
      camera.position.z = dist * Math.cos(rotY) * Math.cos(rotX);
      camera.lookAt(orbitState.current.pan.x * 0.5, orbitState.current.pan.y * 0.5, 0);

      // Layered Parallax breathing sway
      if (layersGroupRef.current && layersGroupRef.current.visible) {
        // Cats layer subtle breathing
        catLeftMesh.position.z = 0.22 + Math.sin(elapsedTime * 2.5) * 0.015;
        catRightMesh.position.z = 0.22 + Math.sin(elapsedTime * 2.5 + 0.4) * 0.015;
        // Girl layer gentle sway
        girlLeftMesh.position.z = -0.05 + Math.sin(elapsedTime * 1.5) * 0.01;
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update depth intensity
  useEffect(() => {
    if (depthMaterialRef.current) {
      depthMaterialRef.current.uniforms.uDisplacementScale.value = 0.35 * depthIntensity;
    }
  }, [depthIntensity]);

  // Switch between Volumetric Depth & Layered Diorama
  const handleToggleMode = (mode: 'depth' | 'layers') => {
    setSceneMode(mode);
    soundscape.playPop();
    if (depthMeshRef.current && layersGroupRef.current) {
      if (mode === 'depth') {
        depthMeshRef.current.visible = true;
        layersGroupRef.current.visible = false;
      } else {
        depthMeshRef.current.visible = false;
        layersGroupRef.current.visible = true;
      }
    }
  };

  // Reset Camera smoothly
  const handleResetCamera = () => {
    soundscape.playPop();
    orbitState.current.targetRotation = { x: 0, y: 0 };
    orbitState.current.targetDistance = 3.2;
    orbitState.current.targetPan = { x: 0, y: 0 };
    setSelectedCharId(null);
    if (depthMaterialRef.current) {
      depthMaterialRef.current.uniforms.uSelectedChar.value = 0;
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    soundscape.playPop();
    const delta = direction === 'in' ? -0.4 : 0.4;
    orbitState.current.targetDistance = Math.max(
      1.8,
      Math.min(4.8, orbitState.current.targetDistance + delta)
    );
  };

  return (
    <section className="relative w-full max-w-5xl mx-auto px-4 py-8">
      {/* Header Badge & Title */}
      <div className="text-center mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 text-xs uppercase tracking-widest text-amber-700 bg-amber-100/70 rounded-full font-sans font-medium border border-amber-200 shadow-xs">
          <Box className="w-3.5 h-3.5 text-amber-600 animate-spin" />
          <span>Interactive 2.5D Volumetric Dimension</span>
        </span>
        <h3 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#3A2723] font-medium tracking-tight">
          Step Inside The Sanctuary
        </h3>
        <p className="font-handwriting text-2xl sm:text-3xl text-cozy-caramel mt-1">
          Rotate, explore realistic depth, and interact with all four souls in 3D
        </p>
      </div>

      {/* Main 3D Canvas Showcase Container */}
      <div className="relative w-full h-[520px] sm:h-[620px] bg-gradient-to-b from-[#FAF5EE] to-[#F3EAE0] rounded-3xl shadow-paper-lg border-2 border-[#E5D7C7] overflow-hidden group">
        {/* Subtle Paper Grain Overlay */}
        <div className="absolute inset-0 paper-grain pointer-events-none z-10 opacity-50" />

        {/* Vintage Corner Brackets */}
        <div className="absolute top-3 left-3 w-7 h-7 border-t-2 border-l-2 border-[#D4B89C] rounded-tl-lg pointer-events-none z-20" />
        <div className="absolute top-3 right-3 w-7 h-7 border-t-2 border-r-2 border-[#D4B89C] rounded-tr-lg pointer-events-none z-20" />
        <div className="absolute bottom-3 left-3 w-7 h-7 border-b-2 border-l-2 border-[#D4B89C] rounded-bl-lg pointer-events-none z-20" />
        <div className="absolute bottom-3 right-3 w-7 h-7 border-b-2 border-r-2 border-[#D4B89C] rounded-br-lg pointer-events-none z-20" />

        {/* Three.js Mounting Div */}
        <div
          ref={containerRef}
          className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
        />

        {/* Top 3D Mode & Tool Bar */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-20 flex-wrap gap-2">
          {/* Mode Selector Tabs */}
          <div className="pointer-events-auto flex items-center gap-1 bg-white/85 p-1 rounded-2xl shadow-sm border border-[#E4D5C5] backdrop-blur-xs">
            <button
              onClick={() => handleToggleMode('depth')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-serif font-semibold transition-all ${
                sceneMode === 'depth'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-[#69534D] hover:bg-[#FAF4ED]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Volumetric Depth</span>
            </button>
            <button
              onClick={() => handleToggleMode('layers')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-serif font-semibold transition-all ${
                sceneMode === 'layers'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-[#69534D] hover:bg-[#FAF4ED]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Parallax Diorama</span>
            </button>
          </div>

          {/* Camera Reset & Zoom Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-white/85 p-1 rounded-2xl shadow-sm border border-[#E4D5C5] backdrop-blur-xs">
            <button
              onClick={handleResetCamera}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs text-[#5D4741] hover:bg-[#FAF4ED] transition-colors"
              title="Reset 3D Perspective"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <div className="w-px h-4 bg-[#E4D5C5]" />
            <button
              onClick={() => handleZoom('in')}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5D4741] hover:bg-[#FAF4ED]"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleZoom('out')}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5D4741] hover:bg-[#FAF4ED]"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                autoRotate ? 'text-amber-600 bg-amber-50' : 'text-gray-400 hover:bg-[#FAF4ED]'
              }`}
              title={autoRotate ? 'Pause Idle Sway' : 'Enable Idle Sway'}
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Floating Controls Guidance Tooltip */}
        {showControlsHint && (
          <div className="absolute top-16 left-4 z-20 pointer-events-none hidden sm:block">
            <div className="bg-[#382622]/85 text-white text-[11px] px-3 py-1.5 rounded-xl shadow-md backdrop-blur-xs flex items-center gap-2 border border-white/10">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Drag to rotate 3D angle • Scroll to zoom • Click character to inspect</span>
              <button
                onClick={() => setShowControlsHint(false)}
                className="pointer-events-auto ml-1 text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Hovered Character Overlay in 3D */}
        <AnimatePresence>
          {isHoveredChar && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
            >
              <div className="bg-[#382622]/90 text-white text-xs px-4 py-1.5 rounded-full shadow-lg backdrop-blur-xs flex items-center gap-2 border border-white/20">
                <span className="font-serif font-semibold">
                  {CHARACTERS_DATA.find(c => c.id === isHoveredChar)?.defaultRole}
                </span>
                <span className="text-[10px] text-amber-200">• Click to inspect 3D card</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Depth Intensity & Character Quick Access Dock */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between pointer-events-none z-20 flex-wrap gap-2">
          {/* Depth Scale Slider */}
          <div className="pointer-events-auto flex items-center gap-2 bg-white/85 px-3 py-1.5 rounded-2xl shadow-xs border border-[#E4D5C5] backdrop-blur-xs text-xs text-[#5E4741]">
            <Sliders className="w-3.5 h-3.5 text-cozy-caramel" />
            <span className="font-serif">Depth Scale:</span>
            <input
              type="range"
              min="0.3"
              max="2.2"
              step="0.1"
              value={depthIntensity}
              onChange={e => setDepthIntensity(parseFloat(e.target.value))}
              className="w-20 accent-rose-500 cursor-pointer"
            />
            <span className="font-mono text-[10px] opacity-75">{depthIntensity.toFixed(1)}x</span>
          </div>

          {/* Quick Character Picker Buttons */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-white/85 p-1 rounded-2xl shadow-xs border border-[#E4D5C5] backdrop-blur-xs">
            {CHARACTERS_DATA.map(c => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedCharId(c.id);
                  const charNum =
                    c.id === 'girl-left'
                      ? 1
                      : c.id === 'cat-left'
                      ? 3
                      : 4;
                  if (depthMaterialRef.current) {
                    depthMaterialRef.current.uniforms.uSelectedChar.value = charNum;
                  }
                  soundscape.playPop();
                  if (c.id.startsWith('cat')) soundscape.playPurr();
                  onSelectCharacter(c);
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-serif transition-colors ${
                  selectedCharId === c.id
                    ? 'bg-rose-100 text-rose-700 font-semibold border border-rose-300'
                    : 'text-[#634E48] hover:bg-[#FAF4ED]'
                }`}
              >
                <span>{c.defaultRole}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
