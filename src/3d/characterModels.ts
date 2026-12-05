import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { assetUrl } from '../utils/assetUrl';

export interface RiggedCharacter {
  id: string;
  name: string;
  root: THREE.Group;
  update: (time: number, delta: number, pose: string) => void;
  joints: Record<string, THREE.Object3D>;
}

// ============================================================================
// SINGLETON ASSET CACHE FOR HIGH-QUALITY 3D GLTF MODELS
// ============================================================================
let girlGltfCache: any = null;
let catGltfCache: any = null;

let girlLoadingPromise: Promise<any> | null = null;
let catLoadingPromise: Promise<any> | null = null;

const gltfLoader = new GLTFLoader();

function loadGirlModel(): Promise<any> {
  if (girlGltfCache) return Promise.resolve(girlGltfCache);
  if (!girlLoadingPromise) {
    girlLoadingPromise = new Promise((resolve, reject) => {
      gltfLoader.load(
        assetUrl('/assets/model_girl.glb'),
        (gltf) => {
          girlGltfCache = gltf;
          resolve(gltf);
        },
        undefined,
        (err) => {
          console.warn('Failed to load /assets/model_girl.glb:', err);
          reject(err);
        }
      );
    });
  }
  return girlLoadingPromise;
}

function loadCatModel(): Promise<any> {
  if (catGltfCache) return Promise.resolve(catGltfCache);
  if (!catLoadingPromise) {
    catLoadingPromise = new Promise((resolve, reject) => {
      gltfLoader.load(
        assetUrl('/assets/toon_cat.glb'),
        (gltf) => {
          catGltfCache = gltf;
          resolve(gltf);
        },
        undefined,
        (err) => {
          console.warn('Failed to load /assets/toon_cat.glb:', err);
          reject(err);
        }
      );
    });
  }
  return catLoadingPromise;
}

// Start preloading immediately in browser
if (typeof window !== 'undefined') {
  loadGirlModel().catch(() => {});
  loadCatModel().catch(() => {});
}

// ============================================================================
// VRoid Humanoid Bone & Blendshape Map Helper
// ============================================================================
interface HumanoidBones {
  hips?: THREE.Bone;
  spine?: THREE.Bone;
  chest?: THREE.Bone;
  upperChest?: THREE.Bone;
  neck?: THREE.Bone;
  head?: THREE.Bone;
  lShoulder?: THREE.Bone;
  lUpperArm?: THREE.Bone;
  lLowerArm?: THREE.Bone;
  lHand?: THREE.Bone;
  rShoulder?: THREE.Bone;
  rUpperArm?: THREE.Bone;
  rLowerArm?: THREE.Bone;
  rHand?: THREE.Bone;
  lUpperLeg?: THREE.Bone;
  lLowerLeg?: THREE.Bone;
  lFoot?: THREE.Bone;
  rUpperLeg?: THREE.Bone;
  rLowerLeg?: THREE.Bone;
  rFoot?: THREE.Bone;
  hairBones: THREE.Bone[];
  skirtBones: THREE.Bone[];
  faceMesh?: THREE.SkinnedMesh;
  morphDict?: Record<string, number>;
}

function extractHumanoidBones(model: THREE.Object3D): HumanoidBones {
  const bones: HumanoidBones = {
    hairBones: [],
    skirtBones: [],
  };

  model.traverse((child) => {
    if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
      const mesh = child as THREE.SkinnedMesh;
      if (mesh.name.includes('Face') && mesh.morphTargetDictionary) {
        bones.faceMesh = mesh;
        bones.morphDict = mesh.morphTargetDictionary;
      }
    }

    if ((child as THREE.Bone).isBone) {
      const name = child.name;
      if (name.includes('Hips')) bones.hips = child as THREE.Bone;
      else if (name.includes('UpperChest')) bones.upperChest = child as THREE.Bone;
      else if (name.includes('Chest')) bones.chest = child as THREE.Bone;
      else if (name.includes('Spine')) bones.spine = child as THREE.Bone;
      else if (name.includes('Neck')) bones.neck = child as THREE.Bone;
      else if (name.includes('Head')) bones.head = child as THREE.Bone;
      else if (name.includes('L_Shoulder')) bones.lShoulder = child as THREE.Bone;
      else if (name.includes('L_UpperArm')) bones.lUpperArm = child as THREE.Bone;
      else if (name.includes('L_LowerArm')) bones.lLowerArm = child as THREE.Bone;
      else if (name.includes('L_Hand')) bones.lHand = child as THREE.Bone;
      else if (name.includes('R_Shoulder')) bones.rShoulder = child as THREE.Bone;
      else if (name.includes('R_UpperArm')) bones.rUpperArm = child as THREE.Bone;
      else if (name.includes('R_LowerArm')) bones.rLowerArm = child as THREE.Bone;
      else if (name.includes('R_Hand')) bones.rHand = child as THREE.Bone;
      else if (name.includes('L_UpperLeg')) bones.lUpperLeg = child as THREE.Bone;
      else if (name.includes('L_LowerLeg')) bones.lLowerLeg = child as THREE.Bone;
      else if (name.includes('L_Foot')) bones.lFoot = child as THREE.Bone;
      else if (name.includes('R_UpperLeg')) bones.rUpperLeg = child as THREE.Bone;
      else if (name.includes('R_LowerLeg')) bones.rLowerLeg = child as THREE.Bone;
      else if (name.includes('R_Foot')) bones.rFoot = child as THREE.Bone;
      else if (name.includes('Sec_Hair')) bones.hairBones.push(child as THREE.Bone);
      else if (name.includes('SkirtSide')) bones.skirtBones.push(child as THREE.Bone);
    }
  });

  return bones;
}

// ============================================================================
// 1. GIRL 1: Gentle Soul
// Visual Reference: picts/grdr 2026-10-25 210038FFFA11D570E3.JPG
// Identity: Natural long wavy brunette hair with curtain bangs, vintage Queen
// rock band tee in charcoal wash, relaxed contemplative posture, gentle soulful gaze.
// ============================================================================
export const createGirl1Model = (): RiggedCharacter => {
  const root = new THREE.Group();
  root.name = 'Girl1_GentleSoul';

  let humanoid: HumanoidBones = { hairBones: [], skirtBones: [] };
  const joints: Record<string, THREE.Object3D> = {};

  loadGirlModel().then((gltf) => {
    const clone = SkeletonUtils.clone(gltf.scene) as THREE.Group;
    clone.name = 'Girl1_Mesh';

    // Clone materials for individual styling
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
      if (mesh.isMesh && mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else {
          mesh.material = mesh.material.clone();
        }

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m: any) => {
          const matName = m.name || '';
          // Warm rich espresso brunette hair with soft matte sheen
          if (matName.includes('Hair')) {
            m.color = new THREE.Color(0x281D17);
            m.roughness = 0.52;
            m.metalness = 0.05;
          }
          // Warm soulful amber-brown eyes
          else if (matName.includes('EyeIris')) {
            m.color = new THREE.Color(0x6A4630);
          }
          // Vintage rock band graphic tee charcoal wash (Queen band tee in photo)
          else if (matName.includes('Tops')) {
            m.color = new THREE.Color(0x1F1E24);
            m.roughness = 0.88;
          }
          // Relaxed dark charcoal bottoms
          else if (matName.includes('Onepiece')) {
            m.color = new THREE.Color(0x1A191E);
            m.roughness = 0.85;
          }
          // Relaxed vintage dark low-top sneakers
          else if (matName.includes('Shoes')) {
            m.color = new THREE.Color(0x16151A);
            m.roughness = 0.75;
          }
        });
      }
    });

    humanoid = extractHumanoidBones(clone);
    if (humanoid.hips) joints.hips = humanoid.hips;
    if (humanoid.spine) joints.spine = humanoid.spine;
    if (humanoid.head) joints.head = humanoid.head;

    // Sculpt natural long wavy hair volume for Girl 1:
    // Spread lower hair strands outward slightly to create loose wavy cascade
    humanoid.hairBones.forEach((hb) => {
      if (hb.name.includes('_03') || hb.name.includes('_04') || hb.name.includes('_05')) {
        hb.rotation.x = 0.08;
        hb.rotation.z = Math.sin(hb.id) * 0.06;
      }
    });

    root.add(clone);
  });

  // Fluid Humanoid Kinematics Engine
  const update = (time: number, delta: number, pose: string) => {
    if (!humanoid.hips) return;

    const factor = Math.min(1, Math.max(0.06, (delta || 0.016) * 7.5));
    const breath = Math.sin(time * 2.2);

    // Natural periodic blinking loop (~3.8s intervals)
    if (humanoid.faceMesh && humanoid.morphDict) {
      const blinkCycle = time % 3.8;
      let blinkWeight = 0;
      if (blinkCycle < 0.14) {
        blinkWeight = Math.sin((blinkCycle / 0.14) * Math.PI);
      }
      const closeIdx = humanoid.morphDict['Fcl_EYE_Close'];
      if (closeIdx !== undefined) {
        humanoid.faceMesh.morphTargetInfluences![closeIdx] = blinkWeight;
      }
      // Gentle soulful smile
      const joyIdx = humanoid.morphDict['Fcl_MTH_Joy'];
      if (joyIdx !== undefined) {
        humanoid.faceMesh.morphTargetInfluences![joyIdx] = 0.18 + breath * 0.04;
      }
      const eyeJoyIdx = humanoid.morphDict['Fcl_EYE_Joy'];
      if (eyeJoyIdx !== undefined) {
        humanoid.faceMesh.morphTargetInfluences![eyeJoyIdx] = 0.12;
      }
    }

    const {
      hips,
      spine,
      chest,
      head,
      lUpperArm,
      lLowerArm,
      lHand,
      rUpperArm,
      rLowerArm,
      rHand,
      lUpperLeg,
      lLowerLeg,
      rUpperLeg,
      rLowerLeg,
      hairBones,
      skirtBones,
    } = humanoid;

    // Hair secondary motion (sways softly with breathing and movement)
    hairBones.forEach((hb, idx) => {
      const wave = Math.sin(time * 2.2 + idx * 0.4) * 0.035;
      hb.rotation.z += (wave - hb.rotation.z) * 0.1;
    });

    // Skirt subtle sway
    skirtBones.forEach((sb, idx) => {
      const skirtWave = Math.sin(time * 2.2 + idx * 0.5) * 0.015;
      sb.rotation.z += (skirtWave - sb.rotation.z) * 0.1;
    });

    if (pose === 'idle') {
      // Natural Contrapposto: Weight comfortably on left leg
      const sway = Math.sin(time * 0.85);

      if (hips) {
        hips.position.y += (0.005 * breath - hips.position.y) * factor;
        hips.position.x += (sway * 0.018 - hips.position.x) * factor;
        hips.rotation.z += (0.032 + sway * 0.015 - hips.rotation.z) * factor;
      }
      if (spine) {
        spine.rotation.z += (-0.028 - sway * 0.012 - spine.rotation.z) * factor;
      }
      if (chest) {
        chest.rotation.x += (-0.025 + breath * 0.025 - chest.rotation.x) * factor;
      }
      if (head) {
        head.rotation.y += (Math.sin(time * 0.5) * 0.06 - head.rotation.y) * factor;
        head.rotation.z += (0.02 + Math.sin(time * 0.6) * 0.02 - head.rotation.z) * factor;
        head.rotation.x += (-0.03 + breath * 0.015 - head.rotation.x) * factor;
      }

      // NATURAL RESTING ARMS DOWN BY SIDES (NEVER RAISED!)
      // Left arm rests along body (-Z is down for left arm)
      if (lUpperArm) {
        lUpperArm.rotation.z += (-1.28 + breath * 0.015 - lUpperArm.rotation.z) * factor;
        lUpperArm.rotation.x += (0.08 - lUpperArm.rotation.x) * factor;
        lUpperArm.rotation.y += (-0.05 - lUpperArm.rotation.y) * factor;
      }
      if (lLowerArm) {
        lLowerArm.rotation.x += (0.28 - lLowerArm.rotation.x) * factor;
      }
      if (lHand) {
        lHand.rotation.x += (0.1 - lHand.rotation.x) * factor;
      }

      // Right arm rests along body (+Z is down for right arm)
      if (rUpperArm) {
        rUpperArm.rotation.z += (1.28 - breath * 0.015 - rUpperArm.rotation.z) * factor;
        rUpperArm.rotation.x += (0.08 - rUpperArm.rotation.x) * factor;
        rUpperArm.rotation.y += (0.05 - rUpperArm.rotation.y) * factor;
      }
      if (rLowerArm) {
        rLowerArm.rotation.x += (0.28 - rLowerArm.rotation.x) * factor;
      }
      if (rHand) {
        rHand.rotation.x += (0.1 - rHand.rotation.x) * factor;
      }

      // Stance legs
      if (lUpperLeg) lUpperLeg.rotation.x += (-0.08 - lUpperLeg.rotation.x) * factor;
      if (lUpperLeg) lUpperLeg.rotation.z += (-0.03 - lUpperLeg.rotation.z) * factor;
      if (rUpperLeg) rUpperLeg.rotation.x += (-0.08 - rUpperLeg.rotation.x) * factor;
      if (rUpperLeg) rUpperLeg.rotation.z += (0.03 - rUpperLeg.rotation.z) * factor;
      if (lLowerLeg) lLowerLeg.rotation.x += (0.04 - lLowerLeg.rotation.x) * factor;
      if (rLowerLeg) rLowerLeg.rotation.x += (0.04 - rLowerLeg.rotation.x) * factor;

    } else if (pose === 'wave') {
      // Warm, elegant friendly wave
      if (hips) {
        hips.position.x += (-0.02 - hips.position.x) * factor;
        hips.rotation.z += (0.03 - hips.rotation.z) * factor;
      }
      if (head) {
        head.rotation.z += (-0.12 - head.rotation.z) * factor;
        head.rotation.y += (-0.08 - head.rotation.y) * factor;
        head.rotation.x += (-0.02 - head.rotation.x) * factor;
      }

      // Right arm raised gracefully for wave
      const waveCycle = Math.sin(time * 6.0);
      const wristCycle = Math.sin(time * 6.0 - 0.6);

      if (rUpperArm) {
        rUpperArm.rotation.z += (-0.35 - rUpperArm.rotation.z) * factor;
        rUpperArm.rotation.x += (0.65 - rUpperArm.rotation.x) * factor;
        rUpperArm.rotation.y += (0.75 - rUpperArm.rotation.y) * factor;
      }
      if (rLowerArm) {
        rLowerArm.rotation.x += (1.35 - rLowerArm.rotation.x) * factor;
        rLowerArm.rotation.z += (waveCycle * 0.32 - rLowerArm.rotation.z) * factor;
      }
      if (rHand) {
        rHand.rotation.z += (wristCycle * 0.28 - rHand.rotation.z) * factor;
      }

      // Left arm resting naturally down by side
      if (lUpperArm) {
        lUpperArm.rotation.z += (-1.26 - lUpperArm.rotation.z) * factor;
        lUpperArm.rotation.x += (0.10 - lUpperArm.rotation.x) * factor;
      }
      if (lLowerArm) lLowerArm.rotation.x += (0.25 - lLowerArm.rotation.x) * factor;

      if (lUpperLeg) lUpperLeg.rotation.x += (-0.08 - lUpperLeg.rotation.x) * factor;
      if (rUpperLeg) rUpperLeg.rotation.x += (-0.08 - rUpperLeg.rotation.x) * factor;

    } else if (pose === 'walk') {
      // Believable walking cycle with synchronized legs, arms, and pelvic sway
      const walkT = time * 4.6;
      const legSwing = Math.sin(walkT);
      const verticalBob = Math.cos(walkT * 2) * 0.015;

      if (hips) {
        hips.position.y += (verticalBob - hips.position.y) * factor;
        hips.position.x += (legSwing * 0.018 - hips.position.x) * factor;
        hips.rotation.z += (-legSwing * 0.035 - hips.rotation.z) * factor;
        hips.rotation.y += (legSwing * 0.04 - hips.rotation.y) * factor;
      }

      // Left leg stride
      const leftSwing = legSwing * 0.42;
      if (lUpperLeg) lUpperLeg.rotation.x += (-0.08 + leftSwing - lUpperLeg.rotation.x) * factor;
      if (lLowerLeg) lLowerLeg.rotation.x += (Math.max(0, -leftSwing * 1.35 + 0.12) - lLowerLeg.rotation.x) * factor;

      // Right leg stride
      const rightSwing = -legSwing * 0.42;
      if (rUpperLeg) rUpperLeg.rotation.x += (-0.08 + rightSwing - rUpperLeg.rotation.x) * factor;
      if (rLowerLeg) rLowerLeg.rotation.x += (Math.max(0, -rightSwing * 1.35 + 0.12) - rLowerLeg.rotation.x) * factor;

      // Natural counter arm swing (hanging down naturally)
      if (lUpperArm) {
        lUpperArm.rotation.z += (-1.24 - lUpperArm.rotation.z) * factor;
        lUpperArm.rotation.x += (-leftSwing * 0.65 - lUpperArm.rotation.x) * factor;
      }
      if (rUpperArm) {
        rUpperArm.rotation.z += (1.24 - rUpperArm.rotation.z) * factor;
        rUpperArm.rotation.x += (-rightSwing * 0.65 - rUpperArm.rotation.x) * factor;
      }
      if (lLowerArm) lLowerArm.rotation.x += (0.35 - lLowerArm.rotation.x) * factor;
      if (rLowerArm) rLowerArm.rotation.x += (0.35 - rLowerArm.rotation.x) * factor;

    } else if (pose === 'sit') {
      // Graceful sitting posture on the studio pedestal
      if (hips) {
        hips.position.y += (-0.36 - hips.position.y) * factor;
        hips.position.z += (-0.08 - hips.position.z) * factor;
        hips.rotation.x += (0.12 - hips.rotation.x) * factor;
      }
      if (spine) spine.rotation.x += (-0.08 - spine.rotation.x) * factor;
      if (chest) chest.rotation.x += (0.04 - chest.rotation.x) * factor;
      if (head) head.rotation.x += (0.04 - head.rotation.x) * factor;

      // Thighs horizontal
      if (lUpperLeg) lUpperLeg.rotation.x += (-1.55 - lUpperLeg.rotation.x) * factor;
      if (rUpperLeg) rUpperLeg.rotation.x += (-1.52 - rUpperLeg.rotation.x) * factor;
      if (lUpperLeg) lUpperLeg.rotation.z += (-0.08 - lUpperLeg.rotation.z) * factor;
      if (rUpperLeg) rUpperLeg.rotation.z += (0.08 - rUpperLeg.rotation.z) * factor;

      // Knees bent down
      if (lLowerLeg) lLowerLeg.rotation.x += (1.52 - lLowerLeg.rotation.x) * factor;
      if (rLowerLeg) rLowerLeg.rotation.x += (1.50 - rLowerLeg.rotation.x) * factor;

      // Hands resting gently on lap/thighs
      if (lUpperArm) {
        lUpperArm.rotation.z += (-0.95 - lUpperArm.rotation.z) * factor;
        lUpperArm.rotation.x += (0.42 - lUpperArm.rotation.x) * factor;
      }
      if (rUpperArm) {
        rUpperArm.rotation.z += (0.95 - rUpperArm.rotation.z) * factor;
        rUpperArm.rotation.x += (0.42 - rUpperArm.rotation.x) * factor;
      }
      if (lLowerArm) lLowerArm.rotation.x += (1.05 - lLowerArm.rotation.x) * factor;
      if (rLowerArm) rLowerArm.rotation.x += (1.05 - rLowerArm.rotation.x) * factor;

    } else if (pose === 'cute') {
      // Editorial Charm Pose: Gentle hand near cheek, slight head tilt
      if (hips) {
        hips.position.x += (0.038 - hips.position.x) * factor;
        hips.rotation.z += (-0.055 - hips.rotation.z) * factor;
      }
      if (head) {
        head.rotation.z += (0.20 - head.rotation.z) * factor;
        head.rotation.y += (-0.08 - head.rotation.y) * factor;
        head.rotation.x += (-0.03 - head.rotation.x) * factor;
      }

      // Right hand touching cheek gently
      if (rUpperArm) {
        rUpperArm.rotation.z += (-0.22 - rUpperArm.rotation.z) * factor;
        rUpperArm.rotation.x += (0.85 - rUpperArm.rotation.x) * factor;
        rUpperArm.rotation.y += (0.65 - rUpperArm.rotation.y) * factor;
      }
      if (rLowerArm) {
        rLowerArm.rotation.x += (1.85 - rLowerArm.rotation.x) * factor;
      }
      if (rHand) {
        rHand.rotation.z += (-0.35 - rHand.rotation.z) * factor;
      }

      // Left hand resting lightly on hip
      if (lUpperArm) {
        lUpperArm.rotation.z += (-0.92 - lUpperArm.rotation.z) * factor;
        lUpperArm.rotation.x += (-0.15 - lUpperArm.rotation.x) * factor;
      }
      if (lLowerArm) lLowerArm.rotation.x += (1.15 - lLowerArm.rotation.x) * factor;

      if (lUpperLeg) lUpperLeg.rotation.x += (-0.14 - lUpperLeg.rotation.x) * factor;
      if (rUpperLeg) rUpperLeg.rotation.x += (-0.06 - rUpperLeg.rotation.x) * factor;
    }
  };

  return {
    id: 'girl-left',
    name: 'Gentle Soul (Girl 1)',
    root,
    update,
    joints,
  };
};

// ============================================================================
// 3. CALICO KITTEN & GINGER TABBY (Real Articulated 3D Toon Cat Model)
// ============================================================================
function buildToonCatCharacter(isCalico: boolean): RiggedCharacter {
  const root = new THREE.Group();
  root.name = isCalico ? 'Cat1_CalicoKitten' : 'Cat2_GingerTabby';

  let mixer: THREE.AnimationMixer | null = null;
  const joints: Record<string, THREE.Object3D> = {};

  loadCatModel().then((gltf) => {
    const clone = SkeletonUtils.clone(gltf.scene) as THREE.Group;
    clone.name = isCalico ? 'Calico_Mesh' : 'Tabby_Mesh';

    // Scale cartoon cat to realistic feline proportions (Calico baby kitten ~0.26m, Tabby ~0.33m)
    clone.scale.setScalar(isCalico ? 0.00078 : 0.00094);
    clone.position.y = 0;

    // Custom Tint matching picts references:
    // Calico: dark tortoiseshell with ginger split blaze
    // Tabby: bright golden ginger with snowy white muzzle & paws
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
      if (mesh.isMesh && mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else {
          mesh.material = mesh.material.clone();
        }

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m: any) => {
          if (isCalico) {
            // Fluffy Tortoiseshell / Calico kitten
            m.color = new THREE.Color(0x9E6240);
            m.roughness = 0.72;
          } else {
            // Warm Golden Amber Ginger Tabby with bright fur
            m.color = new THREE.Color(0xFFA238);
            m.roughness = 0.68;
          }
        });
      }
    });

    // Extract Bones for custom procedural articulation
    const head = clone.getObjectByName('head_018');
    if (head) joints.head = head;
    const neck = clone.getObjectByName('neck_017');
    if (neck) joints.neck = neck;
    const torso = clone.getObjectByName('torso_02');
    if (torso) joints.body = torso;
    const tail = clone.getObjectByName('tail_07');
    if (tail) joints.tail = tail;
    const tailMid = clone.getObjectByName('tail.02_09');
    if (tailMid) joints.tailMid = tailMid;
    const frontLegL = clone.getObjectByName('leg.upper.F.L_014');
    if (frontLegL) joints.frontLegL = frontLegL;
    const earL = clone.getObjectByName('ear.L_019');
    if (earL) joints.earL = earL;
    const earR = clone.getObjectByName('ear.R_020');
    if (earR) joints.earR = earR;

    // Distinctive Beaded Collar & Bell for Ginger Tabby (Cat 2) as in real-life photo IMG_4320
    if (!isCalico && neck) {
      const collarGroup = new THREE.Group();
      collarGroup.position.set(0, -8, 14);
      collarGroup.scale.setScalar(11);

      // Beaded collar ring
      const collarMesh = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.65, 8, 20),
        new THREE.MeshStandardMaterial({ color: 0x243C5A, roughness: 0.5 })
      );
      collarMesh.rotation.x = Math.PI / 2;
      collarGroup.add(collarMesh);

      // Bell pendant
      const bellMesh = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0x1A202C, metalness: 0.85, roughness: 0.15 })
      );
      bellMesh.position.set(0, -1.6, 2.8);
      collarGroup.add(bellMesh);

      neck.add(collarGroup);
    }

    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(clone);
      const action = mixer.clipAction(gltf.animations[0]);
      action.play();
    }

    root.add(clone);
  });

  const update = (time: number, delta: number, pose: string) => {
    // 1. Advance skeletal animation mixer
    if (mixer) {
      if (pose === 'walk') {
        mixer.update(delta * 1.35);
      } else if (pose === 'tail') {
        mixer.update(delta * 2.0);
      } else if (pose === 'sit') {
        mixer.update(delta * 0.12); // Calm resting posture
      } else if (pose === 'wave') {
        mixer.update(delta * 0.45);
      } else if (pose === 'cute') {
        mixer.update(delta * 0.75);
      } else {
        // Idle: gentle calm breathing
        mixer.update(delta * 0.32);
      }
    }

    // 2. Procedural Bone Articulations for Distinct Feline Poses
    const head = joints.head;
    const tail = joints.tail;
    const tailMid = joints.tailMid;
    const frontLegL = joints.frontLegL;
    const earL = joints.earL;
    const earR = joints.earR;

    if (pose === 'idle') {
      // Gentle breathing head bob & calm tail curl
      if (head) {
        head.rotation.x = Math.sin(time * 1.8) * 0.05;
        head.rotation.y = Math.sin(time * 0.8) * 0.08;
      }
      if (tail) {
        tail.rotation.y = Math.sin(time * 1.5) * 0.35;
        tail.rotation.z = 0.2 + Math.cos(time * 1.5) * 0.15;
      }
      if (tailMid) {
        tailMid.rotation.y = Math.sin(time * 1.5 - 0.5) * 0.25;
      }
    } else if (pose === 'wave') {
      // Playful cat paw swat / stretch
      if (frontLegL) {
        frontLegL.rotation.x = -0.65 + Math.sin(time * 5.0) * 0.25;
      }
      if (head) {
        head.rotation.z = -0.15;
        head.rotation.y = 0.12;
      }
      if (tail) {
        tail.rotation.y = Math.sin(time * 3.5) * 0.5;
      }
    } else if (pose === 'sit') {
      // Relaxed loaf / sitting position with curled tail
      if (head) {
        head.rotation.x = -0.08;
        head.rotation.y = Math.sin(time * 0.6) * 0.05;
      }
      if (tail) {
        tail.rotation.y = 0.8 + Math.sin(time * 0.8) * 0.1;
        tail.rotation.z = -0.3;
      }
    } else if (pose === 'cute' || pose === 'tail') {
      // Joyful cat pose with rapid happy tail wagging & ear twitch
      if (tail) {
        tail.rotation.y = Math.sin(time * 6.5) * 0.65;
        tail.rotation.z = 0.3 + Math.cos(time * 6.5) * 0.25;
      }
      if (tailMid) {
        tailMid.rotation.y = Math.sin(time * 6.5 - 0.4) * 0.45;
      }
      if (head) {
        head.rotation.z = Math.sin(time * 2.2) * 0.18;
      }
      if (earL) earL.rotation.z = Math.sin(time * 3.5) * 0.12;
      if (earR) earR.rotation.z = -Math.sin(time * 3.5) * 0.12;
    }
  };

  return {
    id: isCalico ? 'cat-left' : 'cat-right',
    name: isCalico ? 'Calico Kitten (Cat 1)' : 'Ginger Tabby (Cat 2)',
    root,
    update,
    joints,
  };
}

export const createCatCalicoModel = (): RiggedCharacter => {
  return buildToonCatCharacter(true);
};

export const createCatTabbyModel = (): RiggedCharacter => {
  return buildToonCatCharacter(false);
};
