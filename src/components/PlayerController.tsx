import { PointerLockControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

type MovementState = {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
};

type PlayerControllerProps = {
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  onPositionChange: (position: THREE.Vector3) => void;
};

const MOVE_SPEED = 3.2;
const MOUSE_SENSITIVITY = 0.45;
const PLAYER_HEIGHT = 1.65;
// Start from the front center of the trapezoid layout for a straight-on opening shot.
const INITIAL_CAMERA_POSITION: [number, number, number] = [0, 2.65, 17.6];
const INITIAL_LOOK_AT: [number, number, number] = [0, 2.35, -0.25];

function PlayerController({ bounds, onPositionChange }: PlayerControllerProps) {
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();
  const movement = useRef<MovementState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });
  const lastReported = useRef(new THREE.Vector3());

  useEffect(() => {
    camera.position.set(...INITIAL_CAMERA_POSITION);
    camera.lookAt(...INITIAL_LOOK_AT);
    onPositionChange(camera.position.clone());
    lastReported.current.copy(camera.position);
  }, [camera, onPositionChange]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.pointerSpeed = MOUSE_SENSITIVITY;
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
          movement.current.forward = true;
          break;
        case 'KeyS':
          movement.current.backward = true;
          break;
        case 'KeyA':
          movement.current.left = true;
          break;
        case 'KeyD':
          movement.current.right = true;
          break;
        default:
          break;
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
          movement.current.forward = false;
          break;
        case 'KeyS':
          movement.current.backward = false;
          break;
        case 'KeyA':
          movement.current.left = false;
          break;
        case 'KeyD':
          movement.current.right = false;
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const forward = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const moveDirection = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    moveDirection.set(0, 0, 0);
    camera.getWorldDirection(forward);
    forward.y = 0;

    if (forward.lengthSq() > 0) {
      forward.normalize();
    }

    right.crossVectors(forward, camera.up).normalize();

    if (movement.current.forward) {
      moveDirection.add(forward);
    }
    if (movement.current.backward) {
      moveDirection.sub(forward);
    }
    if (movement.current.right) {
      moveDirection.add(right);
    }
    if (movement.current.left) {
      moveDirection.sub(right);
    }

    if (moveDirection.lengthSq() > 0) {
      moveDirection.normalize().multiplyScalar(MOVE_SPEED * delta);
      camera.position.add(moveDirection);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, bounds.minX, bounds.maxX);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, bounds.minZ, bounds.maxZ);
      camera.position.y = PLAYER_HEIGHT;
    }

    if (camera.position.distanceToSquared(lastReported.current) > 0.0016) {
      lastReported.current.copy(camera.position);
      onPositionChange(camera.position.clone());
    }
  });

  return <PointerLockControls ref={controlsRef} />;
}

export default PlayerController;
