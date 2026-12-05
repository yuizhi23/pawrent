import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FastForward } from 'lucide-react';
import { soundscape } from '../audio/soundscape';
import { EASINGS, DURATIONS } from '../motion/transitions';
import { assetUrl } from '../utils/assetUrl';

interface DrawingRevealProps {
  onComplete: () => void;
  isReplay?: boolean;
}

type StrokePoint = [number, number]; // [xPercent, yPercent]
type Stroke = StrokePoint[];

interface StrokeDataset {
  gesture?: Stroke[];
  girl1_contour?: Stroke[];
  girl1_hair?: Stroke[];
  girl1_face?: Stroke[];
  girl1_body?: Stroke[];
  cat1_calico?: Stroke[];
  cat2_tabby?: Stroke[];
  details?: Stroke[];
}

export const DrawingReveal: React.FC<DrawingRevealProps> = ({ onComplete, isReplay = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stylusRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState('Skilled artist sketching continuous contours...');
  const [chapterTag, setChapterTag] = useState('Swift Gestures');
  const [isFinalArtComplete, setIsFinalArtComplete] = useState(false);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);

  const isFinishedRef = useRef(false);
  const animFrameIdRef = useRef<number | null>(null);

  // Fast & Fluid Artistic Chapters (~4.8 seconds total duration)
  const phases = [
    { threshold: 0.18, tag: 'Swift Gestures', text: 'Rapid gesture lines & proportions...' },
    { threshold: 0.42, tag: 'Hair & Silhouette', text: 'Curtain bangs & wavy hair cascading...' },
    { threshold: 0.65, tag: 'Facial Expressions', text: 'Detailing tender gaze & expression...' },
    { threshold: 0.82, tag: 'Feline Companions', text: 'Curved feline spines, kitten paws & tails...' },
    { threshold: 0.92, tag: 'Clothing & Texture', text: 'Refining sweater knit, jacket & shading...' },
    { threshold: 1.00, tag: 'Watercolor Bloom', text: 'Warm hearts, soft paws, one little world.' },
  ];

  useEffect(() => {
    isFinishedRef.current = false;
    setIsFinalArtComplete(false);
    let isCancelled = false;

    fetch(assetUrl('/assets/sketch_strokes_fluid.json'))
      .then(res => res.json())
      .then((data: StrokeDataset) => {
        if (isCancelled) return;

        // Assemble in swift master artist sequence:
        const strokeSequence: Stroke[] = [
          ...(data.gesture || []),
          ...(data.girl1_contour || []),
          ...(data.girl1_hair || []),
          ...(data.girl1_face || []),
          ...(data.cat1_calico || []),
          ...(data.cat2_tabby || []),
          ...(data.girl1_body || []),
          ...(data.details || []),
        ].filter(s => s && s.length >= 2);

        startContinuousDrawing(strokeSequence);
      })
      .catch(err => {
        console.warn('Could not load fluid strokes, using fallback:', err);
        startFallbackLoop();
      });

    return () => {
      isCancelled = true;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [isReplay]);

  // Ultra-Fluid Continuous Real-Time Drawing Engine
  const startContinuousDrawing = (strokes: Stroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 1. Calculate cumulative lengths for every stroke
    const strokeLengths: number[] = [];
    let totalLength = 0;

    for (const s of strokes) {
      let len = 0;
      for (let i = 0; i < s.length - 1; i++) {
        const dx = s[i + 1][0] - s[i][0];
        const dy = s[i + 1][1] - s[i][1];
        len += Math.hypot(dx, dy);
      }
      strokeLengths.push(len);
      totalLength += len;
    }

    const duration = 4800; // 4.8 seconds total
    const startTime = performance.now();

    let currentStrokeIdx = 0;
    let currentPtIdx = 0;
    let lastPenX = strokes[0][0][0];
    let lastPenY = strokes[0][0][1];
    let currentAngle = -45;
    let lastSoundTime = 0;
    let lastStateUpdateTime = 0;

    // Track active path on canvas
    let pathStarted = false;

    const render = (now: number) => {
      if (isFinishedRef.current) return;

      const elapsed = now - startTime;
      const u = Math.min(Math.max(elapsed / duration, 0), 1);

      // Throttled React state updates (every 60ms) to ensure solid 60-120 FPS
      if (now - lastStateUpdateTime > 60 || u >= 1) {
        setProgress(u);
        lastStateUpdateTime = now;

        for (const ph of phases) {
          if (u <= ph.threshold) {
            setStatusText(ph.text);
            setChapterTag(ph.tag);
            break;
          }
        }
      }

      // Target cumulative distance along the entire drawing
      const targetDist = u * totalLength;

      // Advance drawing smoothly up to targetDist
      let accumulatedDist = 0;
      for (let s = 0; s < currentStrokeIdx; s++) {
        accumulatedDist += strokeLengths[s];
      }

      let activeContacts = 0;

      while (currentStrokeIdx < strokes.length) {
        const stroke = strokes[currentStrokeIdx];

        // Style based on stroke layer
        const isGesture = currentStrokeIdx < 20;
        const isFace = currentStrokeIdx >= 80 && currentStrokeIdx < 140;
        const alpha = isGesture ? 0.38 : isFace ? 0.85 : 0.70;
        const lineWidth = isGesture ? 1.4 : isFace ? 1.8 : 2.0;

        ctx.strokeStyle = `rgba(38, 28, 24, ${alpha})`;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = lineWidth;

        // If starting a new stroke
        if (!pathStarted) {
          ctx.beginPath();
          const startX = (stroke[0][0] / 100) * w;
          const startY = (stroke[0][1] / 100) * h;
          ctx.moveTo(startX, startY);
          currentPtIdx = 0;
          pathStarted = true;
          lastPenX = stroke[0][0];
          lastPenY = stroke[0][1];
        }

        // Draw points along the current stroke
        let strokeFinished = false;
        while (currentPtIdx < stroke.length - 1) {
          const pA = stroke[currentPtIdx];
          const pB = stroke[currentPtIdx + 1];
          const segDist = Math.hypot(pB[0] - pA[0], pB[1] - pA[1]);

          const currTotal = accumulatedDist + segDist;

          if (currTotal <= targetDist) {
            // Draw full segment
            const midX = ((pA[0] + pB[0]) * 0.5 / 100) * w;
            const midY = ((pA[1] + pB[1]) * 0.5 / 100) * h;
            const endX = (pB[0] / 100) * w;
            const endY = (pB[1] / 100) * h;

            ctx.quadraticCurveTo(midX, midY, endX, endY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(endX, endY);

            accumulatedDist += segDist;
            lastPenX = pB[0];
            lastPenY = pB[1];
            currentPtIdx++;
            activeContacts++;
          } else {
            // Sub-segment interpolation (point-by-point progress)
            const remain = targetDist - accumulatedDist;
            const ratio = segDist > 0 ? Math.min(Math.max(remain / segDist, 0), 1) : 1;
            const interpX = pA[0] + (pB[0] - pA[0]) * ratio;
            const interpY = pA[1] + (pB[1] - pA[1]) * ratio;

            const endX = (interpX / 100) * w;
            const endY = (interpY / 100) * h;
            ctx.lineTo(endX, endY);
            ctx.stroke();

            lastPenX = interpX;
            lastPenY = interpY;
            activeContacts++;
            break; // Stop here for this frame
          }
        }

        if (currentPtIdx >= stroke.length - 1) {
          strokeFinished = true;
        }

        if (strokeFinished) {
          currentStrokeIdx++;
          pathStarted = false;
          // Check if next stroke is within budget
          if (accumulatedDist >= targetDist) {
            break;
          }
        } else {
          break; // Still drawing active stroke
        }
      }

      // Smooth direct DOM update of artist stylus (ZERO React lag!)
      if (stylusRef.current) {
        // Calculate dynamic tilt angle from motion
        if (currentStrokeIdx < strokes.length) {
          const stroke = strokes[currentStrokeIdx];
          const nextPt = stroke[Math.min(currentPtIdx + 1, stroke.length - 1)];
          const dx = nextPt[0] - lastPenX;
          const dy = nextPt[1] - lastPenY;
          if (Math.hypot(dx, dy) > 0.05) {
            const targetAngle = Math.atan2(dy, dx) * (180 / Math.PI) - 70;
            currentAngle += (targetAngle - currentAngle) * 0.22;
          }
        }

        stylusRef.current.style.left = `${lastPenX}%`;
        stylusRef.current.style.top = `${lastPenY}%`;
        stylusRef.current.style.transform = `translate(-15%, -85%) rotate(${currentAngle}deg)`;
        stylusRef.current.style.opacity = u >= 0.94 ? '0' : '1';
      }

      // Realistic tactile sketching sound while actively contacting paper
      if (activeContacts > 0 && now - lastSoundTime > 120) {
        soundscape.playPencilStroke();
        lastSoundTime = now;

        // Subtle micro-sparkles
        if (Math.random() < 0.2) {
          setSparkles(prev => [
            ...prev.slice(-3),
            { id: Date.now() + Math.random(), x: lastPenX, y: lastPenY },
          ]);
        }
      }

      if (u < 1) {
        animFrameIdRef.current = requestAnimationFrame(render);
      } else {
        finishDrawing();
      }
    };

    animFrameIdRef.current = requestAnimationFrame(render);
  };

  const startFallbackLoop = () => {
    let p = 0;
    const interval = setInterval(() => {
      p += 0.04;
      setProgress(p);
      if (p >= 1) {
        clearInterval(interval);
        finishDrawing();
      }
    }, 150);
  };

  const finishDrawing = () => {
    isFinishedRef.current = true;
    setProgress(1);
    setIsFinalArtComplete(true);
    soundscape.playChime(659.25);
    setTimeout(() => {
      onComplete();
    }, 850);
  };

  const handleSkip = () => {
    isFinishedRef.current = true;
    if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    setProgress(1);
    setIsFinalArtComplete(true);
    soundscape.playChime(784);
    onComplete();
  };

  // Organic watercolor wash blooming smoothly out from pencil lines
  const watercolorOpacity = progress > 0.70 ? Math.min((progress - 0.70) / 0.24, 1) : 0;

  return (
    <div className="relative w-full max-w-5xl mx-auto px-4 py-6 sm:py-8 flex flex-col items-center select-none">
      {/* Editorial Title & Subtitle Banner */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATIONS.slow, ease: EASINGS.editorial }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 mb-2.5 text-[11px] uppercase tracking-[0.25em] text-chocolate-600 bg-sand-100/90 rounded-full font-sans font-semibold border border-sand-200/70 shadow-xs min-h-[28px]">
          <span className="text-chocolate-400">Chapter One •</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={chapterTag}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: EASINGS.editorial }}
              className="text-chocolate-800"
            >
              {chapterTag}
            </motion.span>
          </AnimatePresence>
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-display text-chocolate-900 tracking-tight">
          Pawrent
        </h1>
        <p className="font-sans text-xs sm:text-sm text-chocolate-500 mt-2 font-medium tracking-wide">
          Warm hearts, soft paws, one little world.
        </p>
      </motion.div>

      {/* Main Drawing Easel Canvas */}
      <div className="relative w-full aspect-[4/3] max-w-3xl bg-[#FAF8F5] rounded-3xl p-3 sm:p-5 shadow-paper border border-sand-200/80 overflow-hidden group">

        {/* Subtle Paper Grain Texture */}
        <div className="absolute inset-0 paper-grain pointer-events-none z-10 opacity-30" />

        {/* Drawing Canvas Frame */}
        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-[#FAF8F5] flex items-center justify-center border border-sand-200/50">

          {/* Layer 1: Real-Time Hand-Drawn Stroke Canvas */}
          <canvas
            ref={canvasRef}
            width={1600}
            height={1200}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none z-20"
          />

          {/* Layer 2: Soft Watercolor Pigment Wash (Blooms organically outward) */}
          <div
            className="absolute inset-0 transition-opacity duration-700 ease-out pointer-events-none z-25"
            style={{
              opacity: watercolorOpacity,
              filter: progress < 0.95 ? 'saturate(95%) contrast(102%)' : 'none',
              maskImage:
                progress >= 0.94
                  ? 'none'
                  : `radial-gradient(circle at 50% 50%, black ${Math.max(0, (progress - 0.70) * 350)}%, transparent ${Math.max(0, (progress - 0.70) * 350 + 20)}%)`,
              WebkitMaskImage:
                progress >= 0.94
                  ? 'none'
                  : `radial-gradient(circle at 50% 50%, black ${Math.max(0, (progress - 0.70) * 350)}%, transparent ${Math.max(0, (progress - 0.70) * 350 + 20)}%)`,
            }}
          >
            <img
              src={assetUrl('/assets/original.jpg')}
              alt="Watercolor wash blooming on paper"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Layer 3: 100% Completed Untouched Original Artwork */}
          <div
            className="absolute inset-0 transition-opacity duration-700 ease-in-out z-30 pointer-events-none"
            style={{
              opacity: isFinalArtComplete ? 1 : 0,
            }}
          >
            <img
              src={assetUrl('/assets/original.jpg')}
              alt="Original artwork completed"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Real-Time Fast Artist Stylus Tip (Direct DOM Manipulation for 60-120fps) */}
          <div
            ref={stylusRef}
            className="absolute pointer-events-none z-40 transition-opacity duration-300"
            style={{
              left: '28%',
              top: '18%',
              transform: 'translate(-15%, -85%) rotate(-45deg)',
              willChange: 'transform, left, top',
            }}
          >
            <div className="relative">
              {/* Sharp Graphite Point */}
              <div className="w-2.5 h-2.5 rounded-full bg-chocolate-900 border border-amber-300 shadow-[0_0_8px_#D97706]" />

              {/* Wooden Artist Stylus Shaft */}
              <div className="w-1.5 h-10 bg-gradient-to-t from-chocolate-800 via-amber-200 to-chocolate-600 rounded-full -mt-0.5 ml-0.5 shadow-sm" />

              {/* Dynamic Pencil Contact Glint */}
              <div className="w-1.5 h-1.5 rounded-full bg-amber-300 blur-xs absolute -top-0.5 -left-0.5 animate-pulse" />
            </div>
          </div>

          {/* Delicate Trailing Graphite Sparkles */}
          {sparkles.map(s => (
            <div
              key={s.id}
              className="absolute pointer-events-none z-30 text-[11px] text-amber-500 animate-sparkle"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
              }}
            >
              ✦
            </div>
          ))}

          {/* Soft Watercolor Bloom Flash */}
          <AnimatePresence>
            {progress >= 0.88 && progress < 0.98 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.3, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9 }}
                className="absolute inset-0 bg-gradient-to-tr from-amber-100/30 via-white/50 to-velvet-soft/20 pointer-events-none z-35 mix-blend-overlay"
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Progress & Live Storybook Caption */}
      <div className="w-full max-w-xl mt-5 flex flex-col items-center">
        {/* Minimal Editorial Progress Ribbon */}
        <div className="w-full h-1.5 bg-sand-200/80 rounded-full overflow-hidden relative shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-chocolate-700 via-velvet-rose to-chocolate-600 transition-all duration-100 rounded-full"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        <div className="w-full flex items-center justify-between mt-3 text-xs text-chocolate-600 font-sans min-h-[22px]">
          <span className="flex items-center gap-2 font-medium text-xs text-chocolate-800">
            <span className="w-2 h-2 rounded-full bg-velvet-rose animate-pulse" />
            <AnimatePresence mode="wait">
              <motion.span
                key={statusText}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.22, ease: EASINGS.editorial }}
              >
                {statusText}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="font-mono text-xs opacity-75 font-semibold text-chocolate-700">
            {Math.round(progress * 100)}%
          </span>
        </div>

        {/* Skip to Complete Art Button */}
        <div className="flex items-center gap-4 mt-4">
          <button
            onClick={handleSkip}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-sans font-medium text-chocolate-700 hover:text-chocolate-900 bg-white/80 hover:bg-white border border-sand-200/80 shadow-xs transition-all active:scale-95 cursor-pointer"
            title="Reveal complete illustration now"
          >
            <FastForward className="w-3.5 h-3.5 text-chocolate-500" />
            <span>Skip to Complete Art</span>
          </button>
        </div>
      </div>
    </div>
  );
};
