import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  RotateCcw,
  Download,
  Users,
  Compass,
  Smile,
  Footprints,
  Coffee,
  Hand,
  Wand2,
  Heart,
  Edit3,
  Check,
  X,
  Sparkles,
  Camera,
} from 'lucide-react';

import {
  createGirl1Model,
  createCatCalicoModel,
  createCatTabbyModel,
  RiggedCharacter,
} from '../3d/characterModels';
import { Character } from '../types';
import { CHARACTERS_DATA } from './InteractiveArtwork';
import { soundscape } from '../audio/soundscape';
import { polaroidModalVariants, EASINGS, DURATIONS } from '../motion/transitions';

interface Zepeto3DViewerProps {
  initialTarget?: CharacterSelection;
  onBackToIllustration?: () => void;
  onOpenCharacterCard?: (char: Character) => void;
  charactersData?: Character[];
  onUpdateCharacter?: (id: string, updates: Partial<Character>) => void;
}

export type CharacterSelection = 'all' | 'girl-left' | 'cat-left' | 'cat-right';
export type PoseType = 'idle' | 'wave' | 'walk' | 'sit' | 'cute' | 'tail';

export const Zepeto3DViewer: React.FC<Zepeto3DViewerProps> = ({
  initialTarget = 'all',
  onBackToIllustration,
  onOpenCharacterCard,
  charactersData = CHARACTERS_DATA,
  onUpdateCharacter,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedTarget, setSelectedTarget] = useState<CharacterSelection>(initialTarget);
  const [activePose, setActivePose] = useState<PoseType>('idle');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [hoveredCharId, setHoveredCharId] = useState<string | null>(null);
  const [showInfoPanel, setShowInfoPanel] = useState<boolean>(true);

  // Editable name and description state
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [customNames, setCustomNames] = useState<Record<string, string>>({});
  const [customDescs, setCustomDescs] = useState<Record<string, string>>({});
  const [loveCount, setLoveCount] = useState<Record<string, number>>({});
  const [floatingHeartEffect, setFloatingHeartEffect] = useState(false);
  const [realPhotoChar, setRealPhotoChar] = useState<Character | null>(null);
  const [photoVariant, setPhotoVariant] = useState<number>(0);

  // References for Three.js engine
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const charactersRef = useRef<RiggedCharacter[]>([]);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());

  // Sync initialTarget when changed from parent
  useEffect(() => {
    if (initialTarget && initialTarget !== selectedTarget) {
      setSelectedTarget(initialTarget);
      if (initialTarget.startsWith('cat')) {
        setActivePose('idle');
      }
    }
  }, [initialTarget]);

  // Camera preset positions tuned for fashion framing
  const setCameraPreset = (angle: 'front' | 'threeQuarter' | 'side' | 'back' | 'closeup' | 'reset') => {
    if (!cameraRef.current || !controlsRef.current) return;
    soundscape.playPop();

    const controls = controlsRef.current;
    const camera = cameraRef.current;

    let targetX = 0;
    let targetY = selectedTarget === 'all' ? 0.75 : 0.88;
    let targetZ = 0;

    let camX = 0;
    let camY = selectedTarget === 'all' ? 1.15 : 1.05;
    let camZ = selectedTarget === 'all' ? 3.1 : 2.25;

    // Adjust target center if viewing single cat
    if (selectedTarget === 'cat-left' || selectedTarget === 'cat-right') {
      targetY = 0.28;
      camY = 0.45;
      camZ = 1.45;
    }

    if (angle === 'threeQuarter') {
      camX = selectedTarget === 'all' ? 1.6 : 1.1;
      camZ = selectedTarget === 'all' ? 2.6 : 1.85;
    } else if (angle === 'side') {
      camX = selectedTarget === 'all' ? 2.8 : 2.0;
      camZ = 0;
    } else if (angle === 'back') {
      camX = 0;
      camZ = selectedTarget === 'all' ? -3.1 : -2.25;
    } else if (angle === 'closeup') {
      if (selectedTarget.startsWith('cat')) {
        camY = 0.38;
        camZ = 0.85;
        targetY = 0.28;
      } else {
        camY = 1.18;
        camZ = 1.15;
        targetY = 1.12;
      }
    }

    controls.target.set(targetX, targetY, targetZ);
    camera.position.set(camX, camY, camZ);
    controls.update();
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 680;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xFBF9F5);
    scene.fog = new THREE.FogExp2(0xFBF9F5, 0.04);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 1.05, 2.25);
    cameraRef.current = camera;

    // 2. High-Fidelity WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Smooth OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.02; // Don't go below pedestal
    controls.minDistance = 0.7;
    controls.maxDistance = 5.0;
    controls.target.set(0, 0.88, 0);
    controlsRef.current = controls;

    // 4. Studio Fashion Lighting
    // Ambient / Hemisphere Light (Soft Warm Sky, Neutral Ground)
    const hemiLight = new THREE.HemisphereLight(0xFFFAF2, 0xEFEAE2, 1.15);
    scene.add(hemiLight);

    // Warm Key Light (45-degree angle with soft shadows)
    const keyLight = new THREE.DirectionalLight(0xFFFBF4, 1.6);
    keyLight.position.set(2.2, 3.8, 3.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    // Soft Blush Fill Light (lifts dark shadows without flattening geometry)
    const fillLight = new THREE.DirectionalLight(0xF6EAE6, 0.65);
    fillLight.position.set(-2.8, 2.0, 1.8);
    scene.add(fillLight);

    // Dreamy Golden Rim Light (creates glowing silhouette on hair & shoulders)
    const rimLight = new THREE.DirectionalLight(0xFFECD8, 1.35);
    rimLight.position.set(0, 2.8, -3.2);
    scene.add(rimLight);

    // 5. Minimalist Studio Pedestal
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Floating Minimalist Studio Disc
    const podiumGeo = new THREE.CylinderGeometry(1.4, 1.45, 0.035, 64);
    const podiumMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      roughness: 0.25,
      metalness: 0.02,
    });
    const podiumMesh = new THREE.Mesh(podiumGeo, podiumMat);
    podiumMesh.position.y = -0.018;
    podiumMesh.receiveShadow = true;
    stageGroup.add(podiumMesh);

    // Soft Floor Plane
    const floorGeo = new THREE.PlaneGeometry(16, 16);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xF7F3EB,
      roughness: 0.85,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.036;
    floor.receiveShadow = true;
    stageGroup.add(floor);

    // 6. Instantiate the 3D Characters
    const girl1 = createGirl1Model();
    const cat1 = createCatCalicoModel();
    const cat2 = createCatTabbyModel();

    charactersRef.current = [girl1, cat1, cat2];

    scene.add(girl1.root);
    scene.add(cat1.root);
    scene.add(cat2.root);

    // 7. Raycast Mouse Interaction (Filtered to active visible characters only)
    const onPointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const visibleCharacters = charactersRef.current.filter(c => c.root.visible);
      const interactiveRoots = visibleCharacters.map(c => c.root);
      const intersects = raycasterRef.current.intersectObjects(interactiveRoots, true);

      if (intersects.length > 0 && selectedTarget === 'all') {
        let obj: THREE.Object3D | null = intersects[0].object;
        while (obj && !visibleCharacters.some(c => c.root === obj)) {
          obj = obj.parent;
        }
        if (obj) {
          const hit = visibleCharacters.find(c => c.root === obj);
          if (hit) setHoveredCharId(hit.id);
        }
      } else {
        setHoveredCharId(null);
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const clickY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const clickMouse = new THREE.Vector2(clickX, clickY);
      raycasterRef.current.setFromCamera(clickMouse, camera);
      const visibleCharacters = charactersRef.current.filter(c => c.root.visible);
      const interactiveRoots = visibleCharacters.map(c => c.root);
      const intersects = raycasterRef.current.intersectObjects(interactiveRoots, true);

      if (intersects.length > 0) {
        let obj: THREE.Object3D | null = intersects[0].object;
        while (obj && !visibleCharacters.some(c => c.root === obj)) {
          obj = obj.parent;
        }
        if (obj) {
          const hit = visibleCharacters.find(c => c.root === obj);
          if (hit) {
            soundscape.playPop();
            if (hit.id.startsWith('cat')) {
              soundscape.playPurr();
            } else {
              soundscape.playChime(659.25);
            }
            if (selectedTarget === 'all') {
              setSelectedTarget(hit.id as CharacterSelection);
            } else {
              setActivePose(hit.id.startsWith('cat') ? 'tail' : 'cute');
            }
            const charData = charactersData.find(c => c.id === hit.id);
            if (charData && onOpenCharacterCard) {
              onOpenCharacterCard(charData);
            }
          }
        }
      }
    };

    container.addEventListener('mousemove', onPointerMove);
    container.addEventListener('click', onPointerDown);

    // 8. Responsive Resize
    const onResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 680;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', onResize);

    // 9. Main Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();

      // Smooth Controls
      controls.autoRotate = autoRotate;
      controls.autoRotateSpeed = 0.75;
      controls.update();

      // Animate Rigged Characters
      charactersRef.current.forEach(char => {
        char.update(elapsedTime, delta, activePose);
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('mousemove', onPointerMove);
      container.removeEventListener('click', onPointerDown);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update layout when selectedTarget changes (Solo Spotlight vs All on Stage)
  useEffect(() => {
    if (!charactersRef.current.length || !controlsRef.current || !cameraRef.current) return;

    const [girl1, cat1, cat2] = charactersRef.current;
    const controls = controlsRef.current;
    const camera = cameraRef.current;

    if (selectedTarget === 'all') {
      // All on stage
      girl1.root.position.set(0, 0, -0.12);
      girl1.root.visible = true;
      cat1.root.position.set(-0.42, 0, 0.40);
      cat1.root.visible = true;
      cat2.root.position.set(0.42, 0, 0.40);
      cat2.root.visible = true;

      controls.target.set(0, 0.75, 0);
      camera.position.set(0, 1.15, 3.1);
    } else {
      // Solo spotlight: center the chosen character
      charactersRef.current.forEach(c => {
        if (c.id === selectedTarget) {
          c.root.position.set(0, 0, 0);
          c.root.visible = true;
          if (c.id.startsWith('cat')) {
            controls.target.set(0, 0.28, 0);
            camera.position.set(0, 0.45, 1.45);
          } else {
            controls.target.set(0, 0.88, 0);
            camera.position.set(0, 1.05, 2.25);
          }
        } else {
          c.root.visible = false;
        }
      });
    }
    controls.update();
  }, [selectedTarget]);

  // Export 3D Model as GLB
  const handleExportGLB = () => {
    if (!sceneRef.current) return;
    soundscape.playPop();
    setIsExporting(true);

    const exporter = new GLTFExporter();
    let exportTarget: THREE.Object3D = sceneRef.current;
    if (selectedTarget !== 'all') {
      const found = charactersRef.current.find(c => c.id === selectedTarget);
      if (found) exportTarget = found.root;
    }

    exporter.parse(
      exportTarget,
      gltf => {
        setIsExporting(false);
        const output = JSON.stringify(gltf, null, 2);
        const blob = new Blob([output], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedTarget}_avatar.gltf`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error => {
        setIsExporting(false);
        console.error('An error happened during GLTF export:', error);
      },
      { binary: false }
    );
  };

  const isCat = selectedTarget === 'cat-left' || selectedTarget === 'cat-right';

  return (
    <section className="relative w-full max-w-6xl mx-auto px-4 py-6 md:py-10">
      {/* Editorial Header */}
      <div className="text-center mb-8">
        <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.25em] text-chocolate-500 mb-2">
          Editorial Character Showcase
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-display text-chocolate-900 tracking-tight">
          Pawrent
        </h2>
        <p className="font-sans text-xs sm:text-sm text-chocolate-500 mt-2 max-w-md mx-auto">
          High-fidelity stylized 3D avatars with skeletal posing and 360° orbital exploration.
        </p>
      </div>

      {/* Main 3D Canvas Showcase */}
      <div className="relative w-full h-[620px] sm:h-[720px] bg-gradient-to-b from-[#FAF8F5] via-[#FCFAF7] to-[#F5ECE1] rounded-3xl shadow-paper-lg border border-[#E8DDCE]/80 overflow-hidden group">

        {/* Subtle Vignette Gradient */}
        <div className="absolute inset-0 bg-radial-gradient pointer-events-none z-10 opacity-30" />

        {/* Three.js Container */}
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing select-none" />

        {/* Top Minimal Navigation Bar */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-20 flex-wrap gap-2">

          {/* Back Button & Character Tabs */}
          <div className="pointer-events-auto flex items-center gap-2 flex-wrap">
            {onBackToIllustration && (
              <button
                onClick={() => {
                  soundscape.playPaperRustle();
                  onBackToIllustration();
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white text-chocolate-800 hover:text-rosewood-600 border border-sand-200/80 text-xs font-sans font-medium shadow-xs transition-all active:scale-95 backdrop-blur-md"
                title="Return to 2D sketch illustration"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Illustration</span>
              </button>
            )}

            {/* Clean Character Tabs */}
            <div className="flex items-center gap-0.5 bg-white/80 p-1 rounded-full border border-sand-200/80 shadow-xs backdrop-blur-md overflow-x-auto max-w-full">
              <button
                onClick={() => {
                  soundscape.playPop();
                  setSelectedTarget('all');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-sans transition-all ${selectedTarget === 'all'
                    ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                    : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                  }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Stage All</span>
              </button>

              <button
                onClick={() => {
                  soundscape.playPop();
                  setSelectedTarget('girl-left');
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-sans transition-all ${selectedTarget === 'girl-left'
                    ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                    : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                  }`}
              >
                <span>Gentle Soul</span>
              </button>

              <button
                onClick={() => {
                  soundscape.playPop();
                  setSelectedTarget('cat-left');
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-sans transition-all ${selectedTarget === 'cat-left'
                    ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                    : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                  }`}
              >
                <span>Calico Kitten</span>
              </button>

              <button
                onClick={() => {
                  soundscape.playPop();
                  setSelectedTarget('cat-right');
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-sans transition-all ${selectedTarget === 'cat-right'
                    ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                    : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                  }`}
              >
                <span>Ginger Tabby</span>
              </button>
            </div>
          </div>

          {/* Right Actions: Export GLB */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={handleExportGLB}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 hover:bg-white text-chocolate-700 border border-sand-200/80 text-xs font-sans font-medium shadow-xs transition-all active:scale-95 backdrop-blur-md"
              title="Download standard 3D GLB Model"
            >
              <Download className="w-3.5 h-3.5 text-chocolate-500" />
              <span>{isExporting ? 'Exporting...' : 'Export 3D'}</span>
            </button>
          </div>
        </div>

        {/* Left Floating Camera Angles Dock */}
        <div className="absolute left-4 top-24 pointer-events-none z-20 hidden sm:flex flex-col gap-1">
          <div className="pointer-events-auto bg-white/80 p-1.5 rounded-2xl shadow-xs border border-sand-200/80 backdrop-blur-md flex flex-col gap-0.5">
            <span className="text-[10px] font-sans font-semibold text-chocolate-400 px-2 py-1 uppercase tracking-wider text-center">
              View
            </span>
            <button
              onClick={() => setCameraPreset('front')}
              className="px-2.5 py-1 rounded-lg text-xs font-sans text-chocolate-700 hover:bg-sand-100/70 text-left transition-colors"
            >
              Front 0°
            </button>
            <button
              onClick={() => setCameraPreset('threeQuarter')}
              className="px-2.5 py-1 rounded-lg text-xs font-sans text-chocolate-700 hover:bg-sand-100/70 text-left transition-colors"
            >
              3/4 Angle
            </button>
            <button
              onClick={() => setCameraPreset('side')}
              className="px-2.5 py-1 rounded-lg text-xs font-sans text-chocolate-700 hover:bg-sand-100/70 text-left transition-colors"
            >
              Profile 90°
            </button>
            <button
              onClick={() => setCameraPreset('back')}
              className="px-2.5 py-1 rounded-lg text-xs font-sans text-chocolate-700 hover:bg-sand-100/70 text-left transition-colors"
            >
              Back 180°
            </button>
            <button
              onClick={() => setCameraPreset('closeup')}
              className="px-2.5 py-1 rounded-lg text-xs font-sans text-chocolate-700 hover:bg-sand-100/70 text-left transition-colors"
            >
              Close-Up
            </button>
            <div className="w-full h-px bg-sand-200/60 my-0.5" />
            <button
              onClick={() => setCameraPreset('reset')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-sans text-rosewood-500 hover:bg-rosewood-50 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Right Floating Character Profile Card */}
        {selectedTarget !== 'all' && showInfoPanel && (() => {
          const char = charactersData.find(c => c.id === selectedTarget);
          if (!char) return null;

          const currentName = customNames[char.id] || char.defaultName;
          const currentDesc = customDescs[char.id] || char.defaultDescription;
          const count = loveCount[char.id] || 0;

          const handleSaveName = (newName: string) => {
            setCustomNames(prev => ({ ...prev, [char.id]: newName }));
            setIsEditingName(false);
            onUpdateCharacter?.(char.id, { defaultName: newName });
          };

          const handleSaveDesc = (newDesc: string) => {
            setCustomDescs(prev => ({ ...prev, [char.id]: newDesc }));
            setIsEditingDesc(false);
            onUpdateCharacter?.(char.id, { defaultDescription: newDesc });
          };

          const handleSendLove = () => {
            soundscape.playPop();
            if (char.id.startsWith('cat')) {
              soundscape.playPurr();
            } else {
              soundscape.playChime(659.25);
            }
            setLoveCount(prev => ({ ...prev, [char.id]: (prev[char.id] || 0) + 1 }));
            setFloatingHeartEffect(true);
            setTimeout(() => setFloatingHeartEffect(false), 800);
          };

          return (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute right-4 top-24 pointer-events-none z-20 w-64 hidden md:block"
            >
              <div className="pointer-events-auto bg-white/85 p-4 rounded-3xl shadow-sm border border-sand-200/80 backdrop-blur-md relative overflow-hidden">
                {/* Close Button */}
                <button
                  onClick={() => setShowInfoPanel(false)}
                  className="absolute top-3 right-3 w-5 h-5 rounded-full bg-sand-100 hover:bg-sand-200 text-chocolate-400 hover:text-chocolate-800 flex items-center justify-center transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>

                {/* Character Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-sand-200 shrink-0 shadow-xs bg-ivory-100">
                    <img
                      src={char.avatarUrl}
                      alt={char.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 pr-3">
                    <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-rosewood-500 block">
                      {char.defaultRole}
                    </span>
                    {isEditingName ? (
                      <div className="flex items-center gap-1 mt-0.5">
                        <input
                          type="text"
                          defaultValue={currentName}
                          autoFocus
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleSaveName(e.currentTarget.value);
                            if (e.key === 'Escape') setIsEditingName(false);
                          }}
                          onBlur={e => handleSaveName(e.target.value)}
                          className="text-xs font-sans font-semibold text-chocolate-900 bg-sand-100 border border-sand-300 rounded px-1.5 py-0.5 w-full focus:outline-none"
                        />
                        <button onClick={() => setIsEditingName(false)} className="text-chocolate-600">
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => setIsEditingName(true)}
                        className="group/name flex items-center gap-1 cursor-pointer"
                        title="Click to edit name"
                      >
                        <h4 className="text-xs font-sans font-semibold text-chocolate-900 truncate group-hover/name:text-rosewood-600">
                          {currentName}
                        </h4>
                        <Edit3 className="w-2.5 h-2.5 text-chocolate-400 group-hover/name:text-rosewood-500 shrink-0" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="mb-3 text-[11px] text-chocolate-600 leading-relaxed bg-ivory-50/70 p-2.5 rounded-xl border border-sand-200/50">
                  {isEditingDesc ? (
                    <div>
                      <textarea
                        defaultValue={currentDesc}
                        autoFocus
                        rows={3}
                        onBlur={e => handleSaveDesc(e.target.value)}
                        className="w-full text-[11px] bg-white border border-sand-300 rounded p-1 text-chocolate-900 focus:outline-none resize-none"
                      />
                      <button
                        onClick={() => setIsEditingDesc(false)}
                        className="mt-1 text-[10px] text-chocolate-600 font-sans font-semibold"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => setIsEditingDesc(true)}
                      className="group/desc cursor-pointer"
                      title="Click to edit description"
                    >
                      <p className="line-clamp-3">{currentDesc}</p>
                      <span className="text-[9px] text-chocolate-400 font-sans opacity-70 group-hover/desc:opacity-100 flex items-center gap-0.5 mt-1">
                        <Edit3 className="w-2 h-2" /> Edit notes
                      </span>
                    </div>
                  )}
                </div>

                {/* Personality Badges */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {char.personalityPills.slice(0, 3).map((pill, idx) => (
                    <span
                      key={idx}
                      className="text-[9px] px-2 py-0.5 bg-white/70 border border-sand-200/70 rounded-full text-chocolate-600"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                {/* Send Love Reaction Button */}
                <button
                  onClick={handleSendLove}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-full bg-velvet-rose text-white text-xs font-sans font-medium shadow-xs hover:bg-velvet-deep transition-all active:scale-95 cursor-pointer"
                >
                  <motion.span
                    animate={floatingHeartEffect ? { scale: [1, 1.35, 1], filter: ['brightness(1)', 'brightness(1.3)', 'brightness(1)'] } : {}}
                    transition={{ duration: 0.45, ease: EASINGS.editorial }}
                    className="inline-flex items-center"
                  >
                    <Heart className="w-3.5 h-3.5 fill-white" />
                  </motion.span>
                  <span>Send Love {count > 0 && `(${count})`}</span>
                </button>

                {/* Real-Life Photo Button (IRL Reference) */}
                {char.realPhotoUrl && (
                  <button
                    onClick={() => {
                      soundscape.playPop();
                      setPhotoVariant(0);
                      setRealPhotoChar(char);
                    }}
                    className="w-full mt-2 flex items-center justify-center gap-1.5 py-1.5 rounded-full bg-sand-100 hover:bg-sand-200/80 text-chocolate-800 text-xs font-sans font-medium border border-sand-200 transition-all active:scale-95 cursor-pointer shadow-2xs"
                  >
                    <Camera className="w-3.5 h-3.5 text-chocolate-600" />
                    <span>Lihat Foto Asli (IRL)</span>
                  </button>
                )}
              </div>
            </motion.div>
          );
        })()}

        {/* Real-Life Memory Polaroid Modal */}
        <AnimatePresence>
          {realPhotoChar && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATIONS.fast, ease: EASINGS.editorial }}
                onClick={() => setRealPhotoChar(null)}
                className="fixed inset-0 bg-[#352724]/45 backdrop-blur-xs"
              />

              <motion.div
                variants={polaroidModalVariants(false)}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="relative z-10 w-full max-w-sm bg-white p-4 sm:p-5 rounded-3xl shadow-2xl border border-sand-300"
              >
                {/* Close Button */}
                <button
                  onClick={() => setRealPhotoChar(null)}
                  className="absolute top-3 right-3 w-7 h-7 rounded-full bg-sand-100 hover:bg-sand-200 text-chocolate-700 flex items-center justify-center cursor-pointer transition-colors z-20"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Polaroid Photo Frame */}
                <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-sand-100 border border-sand-200 shadow-inner mb-3">
                  <img
                    src={
                      photoVariant === 1 && realPhotoChar.realPhotoSecondary
                        ? realPhotoChar.realPhotoSecondary
                        : realPhotoChar.realPhotoUrl
                    }
                    alt={realPhotoChar.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-sans px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Camera className="w-3 h-3 text-amber-300" />
                    <span>In Real Life</span>
                  </div>
                </div>

                {/* Variant Selector (if available) */}
                {realPhotoChar.realPhotoSecondary && (
                  <div className="flex items-center justify-center gap-2 mb-2.5">
                    <button
                      onClick={() => setPhotoVariant(0)}
                      className={`text-[10px] font-sans px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${photoVariant === 0
                          ? 'bg-velvet-rose text-white border-velvet-rose'
                          : 'bg-sand-100 text-chocolate-700 border-sand-200'
                        }`}
                    >
                      Foto 1
                    </button>
                    <button
                      onClick={() => setPhotoVariant(1)}
                      className={`text-[10px] font-sans px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${photoVariant === 1
                          ? 'bg-velvet-rose text-white border-velvet-rose'
                          : 'bg-sand-100 text-chocolate-700 border-sand-200'
                        }`}
                    >
                      Foto 2
                    </button>
                  </div>
                )}

                {/* Details Note */}
                <div className="text-center px-2">
                  <h4 className="font-display text-base font-bold text-chocolate-900">
                    {realPhotoChar.defaultRole}
                  </h4>
                  <p className="font-sans text-[11px] text-chocolate-600 mt-1 leading-relaxed">
                    {realPhotoChar.realLifeDetails}
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Active Character Identity Badge (Always 100% in sync with selectedTarget) */}
        <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-[#261E1C]/92 text-[#FAF8F5] text-xs px-4 py-1.5 rounded-full shadow-lg backdrop-blur-md flex items-center gap-2.5 border border-white/15 font-sans whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-velvet-rose animate-pulse" />
            <span className="font-medium tracking-wide">
              {selectedTarget === 'all'
                ? hoveredCharId
                  ? `Focus: ${CHARACTERS_DATA.find(c => c.id === hoveredCharId)?.defaultRole} (Click to Spotlight)`
                  : 'Pawrent • Full Ensemble'
                : selectedTarget === 'girl-left'
                  ? 'Yuki'
                  : selectedTarget === 'cat-left'
                    ? 'Hachi'
                    : 'Reru'}
            </span>
            <span className="text-[10px] text-sand-300 uppercase tracking-widest font-mono border-l border-white/20 pl-2">
              {selectedTarget === 'all' ? 'Stage' : isCat ? 'Feline' : 'Humanoid'}
            </span>
          </div>
        </div>

        {/* Bottom Floating Minimal Bar: Pose Selector & Turntable */}
        <div className="absolute bottom-3 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-4 flex items-center justify-between pointer-events-none z-20 flex-wrap gap-2">

          {/* Pose Selector Tabs */}
          <div className="pointer-events-auto flex items-center gap-1 bg-white/85 p-1 rounded-full shadow-xs border border-sand-200/80 backdrop-blur-md overflow-x-auto max-w-full">
            <span className="text-[11px] font-sans font-semibold text-chocolate-400 px-2 hidden sm:inline">
              Pose:
            </span>

            {/* Universal Idle */}
            <button
              onClick={() => {
                soundscape.playPop();
                setActivePose('idle');
              }}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${activePose === 'idle'
                  ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                  : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                }`}
            >
              <Smile className="w-3.5 h-3.5" />
              <span>Idle</span>
            </button>

            {/* Wave (Human hand wave / Cat paw stretch) */}
            <button
              onClick={() => {
                soundscape.playPop();
                setActivePose('wave');
              }}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${activePose === 'wave'
                  ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                  : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                }`}
            >
              <Hand className="w-3.5 h-3.5" />
              <span>Wave</span>
            </button>

            {/* Walk */}
            <button
              onClick={() => {
                soundscape.playPop();
                setActivePose('walk');
              }}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${activePose === 'walk'
                  ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                  : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              <span>Walk</span>
            </button>

            {/* Sit */}
            <button
              onClick={() => {
                soundscape.playPop();
                setActivePose('sit');
              }}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${activePose === 'sit'
                  ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                  : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Sit</span>
            </button>

            {/* Cute / Charm Pose */}
            <button
              onClick={() => {
                soundscape.playPop();
                setActivePose('cute');
              }}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${activePose === 'cute'
                  ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                  : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cute</span>
            </button>

            {/* Cat Specific: Tail Play */}
            {(isCat || selectedTarget === 'all') && (
              <button
                onClick={() => {
                  soundscape.playPurr();
                  setActivePose('tail');
                }}
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${activePose === 'tail'
                    ? 'bg-chocolate-800 text-ivory-50 font-medium shadow-xs'
                    : 'text-chocolate-600 hover:text-chocolate-900 hover:bg-sand-100/60'
                  }`}
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Tail Play</span>
              </button>
            )}
          </div>

          {/* 360 Auto-Rotate Toggle */}
          <div className="pointer-events-auto bg-white/80 p-1 rounded-full shadow-xs border border-sand-200/80 backdrop-blur-md">
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-sans transition-all ${autoRotate
                  ? 'bg-sand-200/90 text-chocolate-900 font-medium'
                  : 'text-chocolate-500 hover:text-chocolate-800'
                }`}
              title="Toggle continuous turntable rotation"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{autoRotate ? '360° On' : 'Manual'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
