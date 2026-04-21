import { Canvas } from '@react-three/fiber';
import { ContactShadows, Html, Preload, Stars } from '@react-three/drei';
import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import Exhibit from './Exhibit';
import PlayerController from './PlayerController';
import { heroData } from '../data/heroData';

type MuseumSceneProps = {
  nearbyExhibitId: string | null;
  onNearbyExhibitChange: (id: string | null) => void;
  onSelectHero: (id: string) => void;
};

const INTERACTION_DISTANCE = 4.8;
const ROOM_BOUNDS = {
  minX: -12,
  maxX: 12,
  minZ: -18,
  maxZ: 18,
};

function MuseumScene({ nearbyExhibitId, onNearbyExhibitChange, onSelectHero }: MuseumSceneProps) {
  const lastNearbyRef = useRef<string | null>(null);

  const handlePlayerMove = useCallback(
    (position: THREE.Vector3) => {
      let closestId: string | null = null;
      let closestDistance = Number.POSITIVE_INFINITY;

      heroData.forEach((hero) => {
        const heroPosition = new THREE.Vector3(hero.position[0], 1.6, hero.position[2]);
        const distance = position.distanceTo(heroPosition);

        if (distance < INTERACTION_DISTANCE && distance < closestDistance) {
          closestDistance = distance;
          closestId = hero.id;
        }
      });

      if (closestId !== lastNearbyRef.current) {
        lastNearbyRef.current = closestId;
        onNearbyExhibitChange(closestId);
      }
    },
    [onNearbyExhibitChange],
  );

  return (
    <div className="museum-canvas-shell">
      <Canvas shadows camera={{ fov: 60, near: 0.1, far: 100 }}>
        <color attach="background" args={['#0a1525']} />
        <fog attach="fog" args={['#0a1525', 16, 36]} />

        <ambientLight intensity={1.02} color="#c4d9ff" />
        <hemisphereLight intensity={0.92} color="#e4efff" groundColor="#182745" />
        <directionalLight
          position={[7.5, 11.5, 7.5]}
          intensity={1.85}
          color="#f2f7ff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <CenterScatteringLight />

        <MuseumShell />

        <Suspense fallback={<SceneLoadingMarker />}>
          {heroData.map((hero) => (
            <HeroLightRig key={`${hero.id}-light`} hero={hero} active={nearbyExhibitId === hero.id} />
          ))}

          {heroData.map((hero) => (
            <Exhibit
              key={hero.id}
              data={hero}
              position={hero.position}
              isNearby={nearbyExhibitId === hero.id}
              onSelect={onSelectHero}
            />
          ))}

          <Preload all />
        </Suspense>

        <ContactShadows position={[0, 0.02, 0]} opacity={0.68} scale={34} blur={3} far={22} />
        <Stars radius={68} depth={28} count={1100} factor={3} saturation={0.18} fade speed={0.28} />

        <PlayerController bounds={ROOM_BOUNDS} onPositionChange={handlePlayerMove} />
      </Canvas>
    </div>
  );
}

function MuseumShell() {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 34]} />
        <meshStandardMaterial color="#0d1828" metalness={0.38} roughness={0.72} />
      </mesh>

      <mesh position={[0, 6, -16]} receiveShadow>
        <boxGeometry args={[34, 12, 0.7]} />
        <meshStandardMaterial color="#18253a" emissive="#17345f" emissiveIntensity={0.26} metalness={0.2} roughness={0.76} />
      </mesh>

      <mesh position={[-16.5, 6, 0]} receiveShadow>
        <boxGeometry args={[0.7, 12, 34]} />
        <meshStandardMaterial color="#122036" emissive="#17345f" emissiveIntensity={0.22} metalness={0.22} roughness={0.8} />
      </mesh>

      <mesh position={[16.5, 6, 0]} receiveShadow>
        <boxGeometry args={[0.7, 12, 34]} />
        <meshStandardMaterial color="#122036" emissive="#17345f" emissiveIntensity={0.22} metalness={0.22} roughness={0.8} />
      </mesh>

      <mesh position={[0, 12, 0]} receiveShadow>
        <boxGeometry args={[34, 0.6, 34]} />
        <meshStandardMaterial color="#0a131f" emissive="#1b3766" emissiveIntensity={0.2} metalness={0.24} roughness={0.88} />
      </mesh>

      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.2, 90]} />
        <meshStandardMaterial color="#17325a" emissive="#1f4b98" emissiveIntensity={0.95} transparent opacity={0.95} />
      </mesh>

      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.3, 3.9, 120]} />
        <meshBasicMaterial color="#9ed0ff" />
      </mesh>

      <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[10.6, 10.82, 160]} />
        <meshBasicMaterial color="#376ed3" />
      </mesh>

      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[14.2, 14.36, 160]} />
        <meshBasicMaterial color="#1d407f" />
      </mesh>

      <GlowStrip position={[0, 3.3, -15.65]} scale={[21, 0.22, 0.22]} />
      <GlowStrip position={[-15.65, 3.3, 0]} rotation={[0, Math.PI / 2, 0]} scale={[21, 0.22, 0.22]} />
      <GlowStrip position={[15.65, 3.3, 0]} rotation={[0, Math.PI / 2, 0]} scale={[21, 0.22, 0.22]} />
    </group>
  );
}

function SceneLoadingMarker() {
  return (
    <Html center>
      <div
        style={{
          padding: '12px 18px',
          borderRadius: '999px',
          border: '1px solid rgba(136, 182, 255, 0.28)',
          background: 'rgba(8, 16, 31, 0.84)',
          color: '#e7f1ff',
          fontSize: '14px',
          letterSpacing: '0.08em',
          boxShadow: '0 0 32px rgba(64, 126, 255, 0.18)',
          whiteSpace: 'nowrap',
        }}
      >
        正在同步加载四位英雄模型...
      </div>
    </Html>
  );
}

function CenterScatteringLight() {
  return (
    <>
      <pointLight position={[0, 10.4, 0]} intensity={52} distance={34} color="#d7e6ff" />
      <pointLight position={[0, 8.2, 0]} intensity={28} distance={24} color="#9fc8ff" />
      <spotLight
        position={[0, 11.2, 0]}
        angle={0.96}
        penumbra={0.96}
        intensity={34}
        distance={32}
        color="#dbe9ff"
      />
    </>
  );
}

function GlowStrip({
  position,
  rotation = [0, 0, 0],
  scale,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale: [number, number, number];
}) {
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#7fc3ff" emissive="#7fc3ff" emissiveIntensity={1.8} />
    </mesh>
  );
}

function HeroLightRig({
  hero,
  active,
}: {
  hero: (typeof heroData)[number];
  active: boolean;
}) {
  return (
    <>
      <ExhibitSpotLight
        position={[hero.position[0], 8.4, hero.position[2] + 0.4]}
        target={hero.position}
        intensity={active ? 92 : 70}
        angle={0.33}
        distance={16}
        color="#f2f7ff"
      />
      <pointLight
        position={[hero.position[0], 1.4, hero.position[2] + 1.7]}
        intensity={active ? 15 : 10}
        distance={8}
        color="#dce9ff"
      />
      <pointLight
        position={[hero.position[0], 0.9, hero.position[2]]}
        intensity={active ? 13 : 9}
        distance={6}
        color={hero.themeColor}
      />
    </>
  );
}

function ExhibitSpotLight({
  position,
  target,
  intensity,
  color,
  angle,
  distance,
}: {
  position: [number, number, number];
  target: [number, number, number];
  intensity: number;
  color: string;
  angle: number;
  distance: number;
}) {
  const lightRef = useRef<THREE.SpotLight>(null);
  const targetObject = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!lightRef.current) {
      return;
    }

    targetObject.position.set(target[0], 2.4, target[2]);
    targetObject.updateMatrixWorld();
    lightRef.current.target = targetObject;
  }, [target, targetObject]);

  return (
    <>
      <spotLight
        ref={lightRef}
        position={position}
        angle={angle}
        penumbra={0.88}
        intensity={intensity}
        distance={distance}
        color={color}
        castShadow
      />
      <primitive object={targetObject} />
    </>
  );
}

export default MuseumScene;
