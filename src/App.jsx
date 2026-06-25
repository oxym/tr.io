import { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { KeyboardControls, PointerLockControls, useKeyboardControls } from '@react-three/drei';
import * as THREE from 'three';
import { Band } from './Band.jsx';
import { startAudio, tickAudio } from './audio.js';

const PAPER = '#f3ede0';

const keyMap = [
  { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
  { name: 'backward', keys: ['KeyS', 'ArrowDown'] },
  { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
  { name: 'right', keys: ['KeyD', 'ArrowRight'] },
];

function Player() {
  const [, get] = useKeyboardControls();
  const dir = useRef(new THREE.Vector3());
  const strafe = useRef(new THREE.Vector3());
  const move = useRef(new THREE.Vector3());

  useFrame((state, dt) => {
    const { forward, backward, left, right } = get();
    const cam = state.camera;
    const speed = 3.4 * dt;

    cam.getWorldDirection(dir.current);
    dir.current.y = 0;
    dir.current.normalize();
    strafe.current.crossVectors(cam.up, dir.current).normalize();

    move.current.set(0, 0, 0);
    if (forward) move.current.add(dir.current);
    if (backward) move.current.sub(dir.current);
    if (left) move.current.add(strafe.current);
    if (right) move.current.sub(strafe.current);

    if (move.current.lengthSq() > 0) {
      move.current.normalize().multiplyScalar(speed);
      cam.position.add(move.current);
    }
    cam.position.y = 1.6;
    cam.position.x = THREE.MathUtils.clamp(cam.position.x, -11, 11);
    cam.position.z = THREE.MathUtils.clamp(cam.position.z, -11, 11);
  });

  return null;
}

function Conductor() {
  useFrame((_, dt) => tickAudio(dt));
  return null;
}

export default function App() {
  const [locked, setLocked] = useState(false);

  return (
    <>
      <KeyboardControls map={keyMap}>
        <Canvas camera={{ position: [0, 1.6, 6.5], fov: 60, near: 0.1, far: 100 }}>
          <color attach="background" args={[PAPER]} />
          <fog attach="fog" args={[PAPER, 14, 30]} />
          <Band />
          <Player />
          <Conductor />
          <PointerLockControls
            selector="#overlay"
            onLock={() => {
              setLocked(true);
              startAudio('/clip.mp3');
            }}
            onUnlock={() => setLocked(false)}
          />
        </Canvas>
      </KeyboardControls>

      <div id="overlay" className={locked ? 'hidden' : ''}>
        <div className="card">
          <h1>line-band</h1>
          <p>
            A 3-piece line-art band playing a smooth-jazz set, live. Walk in, get any angle,
            and watch them move to the music.
          </p>
          <div className="keys">
            <p>
              <b>WASD</b> move &nbsp; <b>mouse</b> look &nbsp; <b>Esc</b> release
            </p>
          </div>
          <div className="go">click to enter the room ▸</div>
        </div>
      </div>

      <div id="hud">{locked ? '● live set  ·  WASD move · mouse look · Esc to release' : ''}</div>
    </>
  );
}
