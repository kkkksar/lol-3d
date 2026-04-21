import { useAnimations } from '@react-three/drei';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'meshoptimizer';

type HeroModelProps = {
  modelPath: string;
  isNearby: boolean;
  lightColor: string;
  modelRotationY?: number;
  modelOffsetX?: number;
  modelOffsetZ?: number;
  modelHeight?: number;
  animationClip?: string;
};

function HeroModel({
  modelPath,
  isNearby,
  lightColor,
  modelRotationY = Math.PI,
  modelOffsetX = 0,
  modelOffsetZ = 0,
  modelHeight = 4.4,
  animationClip,
}: HeroModelProps) {
  const gl = useThree((state) => state.gl);
  const wrapperRef = useRef<THREE.Group>(null);

  const gltf = useLoader(GLTFLoader, modelPath, (loader) => {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/gltf/');
    loader.setDRACOLoader(dracoLoader);

    loader.setMeshoptDecoder(MeshoptDecoder);

    const ktx2Loader = new KTX2Loader();
    ktx2Loader.setTranscoderPath('/basis/');
    ktx2Loader.detectSupport(gl);
    loader.setKTX2Loader(ktx2Loader);
  });

  const preparedScene = useMemo(() => {
    const clonedScene = skeletonClone(gltf.scene) as THREE.Group;
    const boundsBox = new THREE.Box3();
    const workingBox = new THREE.Box3();
    const visibleMeshes: THREE.Object3D[] = [];

    clonedScene.traverse((child) => {
      const mesh = child as THREE.Mesh;

      if (!mesh.isMesh && !(mesh as THREE.SkinnedMesh).isSkinnedMesh) {
        return;
      }

      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;

      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const clonedMaterials = materials.map((material) => material.clone());

      clonedMaterials.forEach((material, index) => {
        const sourceMaterial = materials[index] as THREE.Material & {
          alphaMap?: THREE.Texture | null;
          transparent?: boolean;
          alphaTest?: number;
          opacity?: number;
          side?: THREE.Side;
        };
        const materialName = (material.name ?? '').toLowerCase();
        const typedMaterial = material as THREE.Material & {
          map?: THREE.Texture | null;
          alphaMap?: THREE.Texture | null;
          transparent?: boolean;
          alphaTest?: number;
          depthWrite?: boolean;
          side?: THREE.Side;
          premultipliedAlpha?: boolean;
          opacity?: number;
        };

        if (typedMaterial.map) {
          typedMaterial.depthWrite = true;
          typedMaterial.premultipliedAlpha = false;
          typedMaterial.map.colorSpace = THREE.SRGBColorSpace;
          typedMaterial.map.needsUpdate = true;
        }

        const usesCutoutAlpha =
          Boolean(sourceMaterial.alphaMap) ||
          Boolean(sourceMaterial.transparent) ||
          (sourceMaterial.alphaTest ?? 0) > 0 ||
          ['hair', 'cape', 'cloak', 'wing', 'feather', 'fx', 'vfx'].some((keyword) =>
            materialName.includes(keyword),
          );

        if (usesCutoutAlpha) {
          typedMaterial.transparent = Boolean(sourceMaterial.transparent ?? true);
          typedMaterial.alphaTest = Math.max(sourceMaterial.alphaTest ?? 0, 0.02);
          typedMaterial.side = THREE.DoubleSide;
          typedMaterial.depthWrite = true;
        } else {
          // Keep opaque body/armor materials opaque so they do not disappear from depth sorting.
          typedMaterial.transparent = false;
          typedMaterial.alphaTest = 0;
          typedMaterial.side = sourceMaterial.side ?? THREE.FrontSide;
          typedMaterial.depthWrite = true;
          if (typedMaterial.opacity !== undefined) {
            typedMaterial.opacity = 1;
          }
        }

        if ('metalness' in material) {
          const standardMaterial = material as THREE.MeshStandardMaterial;
          standardMaterial.metalness = Math.min(1, (standardMaterial.metalness ?? 0.22) + 0.08);
          standardMaterial.roughness = Math.max(0.08, (standardMaterial.roughness ?? 0.5) - 0.08);
        }
      });

      mesh.material = Array.isArray(mesh.material) ? clonedMaterials : clonedMaterials[0];
      visibleMeshes.push(mesh);
    });

    boundsBox.makeEmpty();
    visibleMeshes.forEach((object) => {
      workingBox.setFromObject(object);
      if (!workingBox.isEmpty()) {
        boundsBox.union(workingBox);
      }
    });

    if (boundsBox.isEmpty()) {
      boundsBox.setFromObject(clonedScene);
    }

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    boundsBox.getCenter(center);
    boundsBox.getSize(size);

    const safeHeight = size.y > 0 ? size.y : 1;
    const scale = modelHeight / safeHeight;

    clonedScene.scale.setScalar(scale);
    clonedScene.position.set(-center.x * scale, -boundsBox.min.y * scale, -center.z * scale);

    return clonedScene;
  }, [gltf.scene, modelHeight]);

  const { actions, names } = useAnimations(gltf.animations, preparedScene);
  const activeAnimationName = useMemo(() => {
    if (names.length === 0) {
      return null;
    }

    if (animationClip) {
      const exact = names.find((name) => name === animationClip);
      if (exact) {
        return exact;
      }

      const fuzzy = names.find((name) => name.toLowerCase().includes(animationClip.toLowerCase()));
      if (fuzzy) {
        return fuzzy;
      }
    }

    const idle = names.find((name) => name.toLowerCase().includes('idle'));
    return idle ?? names[0];
  }, [animationClip, names]);
  const hasNativeAnimation = Boolean(activeAnimationName);

  useEffect(() => {
    if (!activeAnimationName) {
      return;
    }

    Object.values(actions).forEach((action) => {
      action?.stop();
      action?.reset();
    });

    const activeAction = actions[activeAnimationName];
    if (!activeAction) {
      return;
    }

    activeAction.reset();
    activeAction.enabled = true;
    activeAction.setLoop(THREE.LoopRepeat, Infinity);
    activeAction.fadeIn(0.25);
    activeAction.play();

    return () => {
      activeAction.fadeOut(0.2);
      activeAction.stop();
    };
  }, [actions, activeAnimationName]);

  useFrame(({ clock }) => {
    if (!wrapperRef.current) {
      return;
    }

    const elapsed = clock.getElapsedTime();
    wrapperRef.current.position.x = modelOffsetX;
    wrapperRef.current.position.z = modelOffsetZ;

    if (hasNativeAnimation) {
      // Let the imported animation drive the model to avoid visible jitter.
      wrapperRef.current.rotation.y = modelRotationY;
      wrapperRef.current.position.y = 0.98;
      return;
    }

    wrapperRef.current.rotation.y = modelRotationY + Math.sin(elapsed * 0.22) * 0.04;
    wrapperRef.current.position.y = 0.98 + Math.sin(elapsed * 0.88) * 0.03;
  });

  return (
    <group ref={wrapperRef}>
      <primitive object={preparedScene} />

      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.95, 1.18, 64]} />
        <meshStandardMaterial
          color={lightColor}
          emissive={lightColor}
          emissiveIntensity={isNearby ? 3.2 : 1.6}
          transparent
          opacity={0.58}
        />
      </mesh>
    </group>
  );
}

export default HeroModel;
