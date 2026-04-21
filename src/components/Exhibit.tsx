import { Float, Html } from '@react-three/drei';
import { useFrame, type GroupProps, type ThreeEvent } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { HeroExhibit } from '../data/heroData';
import HeroModel from './HeroModel';

type ExhibitProps = GroupProps & {
  data: HeroExhibit;
  isNearby: boolean;
  onSelect: (id: string) => void;
};

function Exhibit({ data, isNearby, onSelect, ...props }: ExhibitProps) {
  const sculptureRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const pulseMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: data.lightColor,
        emissive: data.lightColor,
        emissiveIntensity: isNearby ? 2.2 : 1.2,
        transparent: true,
        opacity: 0.34,
        metalness: 0.18,
        roughness: 0.22,
      }),
    [data.lightColor, isNearby],
  );

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const pulse = 0.78 + Math.sin(elapsed * 1.45 + data.position[0]) * 0.16;

    pulseMaterial.emissiveIntensity = isNearby ? 2.7 + pulse * 0.8 : 1.1 + pulse * 0.25;
    pulseMaterial.opacity = isNearby ? 0.42 + pulse * 0.08 : 0.18 + pulse * 0.04;

    if (sculptureRef.current) {
      sculptureRef.current.rotation.y = Math.sin(elapsed * 0.24 + data.position[2]) * 0.035;
    }

    if (pulseRef.current) {
      pulseRef.current.scale.setScalar(1 + Math.sin(elapsed * 1.1 + data.position[0]) * 0.025);
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (isNearby) {
      onSelect(data.id);
    }
  };

  return (
    <group {...props}>
      <mesh position={[0, 0.38, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.6, 1.95, 0.76, 44]} />
        <meshStandardMaterial color="#121826" metalness={0.85} roughness={0.24} />
      </mesh>

      <mesh position={[0, 0.78, 0]} receiveShadow>
        <cylinderGeometry args={[1.34, 1.46, 0.1, 44]} />
        <meshStandardMaterial
          color={data.themeColor}
          emissive={data.lightColor}
          emissiveIntensity={isNearby ? 2.2 : 0.95}
          metalness={0.56}
          roughness={0.12}
        />
      </mesh>

      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} ref={pulseRef}>
        <ringGeometry args={[1.8, 2.12, 72]} />
        <primitive object={pulseMaterial} attach="material" />
      </mesh>

      <mesh position={[0, 2.7, 0]} onClick={handleClick}>
        <cylinderGeometry args={[1.6, 1.6, 5.2, 18]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <Float speed={0.8} rotationIntensity={0.04} floatIntensity={0.12}>
        <group ref={sculptureRef}>
          {data.modelPath ? (
            <HeroModel
              modelPath={data.modelPath}
              isNearby={isNearby}
              lightColor={data.lightColor}
              modelRotationY={data.modelRotationY}
              modelOffsetX={data.modelOffsetX}
              modelOffsetZ={data.modelOffsetZ}
              modelHeight={data.modelHeight}
              animationClip={data.animationClip}
            />
          ) : (
            <FallbackSculpture color={data.themeColor} lightColor={data.lightColor} />
          )}
        </group>
      </Float>

      <Html position={[0, 5.25, 0]} center distanceFactor={10}>
        <div className={`exhibit-label ${isNearby ? 'active' : ''}`}>
          <span className="exhibit-label__title">{data.title}</span>
          <strong>{data.name}</strong>
        </div>
      </Html>
    </group>
  );
}

type FallbackProps = {
  color: string;
  lightColor: string;
};

function FallbackSculpture({ color, lightColor }: FallbackProps) {
  return (
    <group position={[0, 2.2, 0]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.45, 1.8, 10, 18]} />
        <meshStandardMaterial color={color} emissive={lightColor} emissiveIntensity={0.7} metalness={0.65} roughness={0.18} />
      </mesh>
      <mesh castShadow position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.22, 2.2, 0.1]} />
        <meshStandardMaterial color="#e9f0ff" emissive={lightColor} emissiveIntensity={0.8} metalness={0.9} roughness={0.08} />
      </mesh>
    </group>
  );
}

export default Exhibit;
