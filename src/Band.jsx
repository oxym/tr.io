import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import { features } from './audio.js';

const CREAM = '#fbf8f1';
const INK = '#1d1b18';

const lerp = (a, b, t) => a + (b - a) * t;

// flat fill + inverted-hull ink outline (drei Outlines)
function Part({ color = CREAM, outline = 0.04, children, ...props }) {
  return (
    <mesh {...props}>
      {children}
      <meshBasicMaterial color={color} toneMapped={false} />
      <Outlines thickness={outline} color={INK} />
    </mesh>
  );
}

function Head({ hat = '#2c2a26' }) {
  return (
    <group>
      <Part>
        <sphereGeometry args={[0.17, 16, 16]} />
      </Part>
      <Part position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.03, 16]} />
      </Part>
      <Part position={[0, 0.21, 0]} color={hat}>
        <cylinderGeometry args={[0.15, 0.17, 0.16, 16]} />
      </Part>
    </group>
  );
}

function Leg({ position }) {
  return (
    <Part position={position} color="#2a2a2a" outline={0.03}>
      <cylinderGeometry args={[0.07, 0.06, 0.6, 8]} />
    </Part>
  );
}

function Blob({ color, position, r }) {
  return (
    <mesh position={position}>
      <circleGeometry args={[r, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} toneMapped={false} />
    </mesh>
  );
}

function Shadow({ position, r = 1 }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position}>
      <circleGeometry args={[r, 32]} />
      <meshBasicMaterial color="#000000" transparent opacity={0.12} depthWrite={false} />
    </mesh>
  );
}

function Bassist() {
  const root = useRef();
  const sway = useRef();
  const rArm = useRef();
  const env = useRef(0);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    env.current = lerp(env.current, features.low, 0.25);
    const breath = Math.sin(t * 1.3) * 0.02;
    if (sway.current) sway.current.rotation.z = breath + Math.sin(t * 1.4) * (0.03 + features.rms * 0.06);
    if (rArm.current) rArm.current.rotation.x = 0.9 + env.current * 0.55 + features.onset * 0.15;
    if (root.current) root.current.position.y = env.current * 0.04;
  });
  return (
    <group ref={root} position={[-2.4, 0, 0.2]}>
      <Leg position={[-0.09, 0.3, 0]} />
      <Leg position={[0.09, 0.3, 0]} />
      <group ref={sway}>
        <Part position={[0, 0.92, 0]} color="#f2efe6">
          <cylinderGeometry args={[0.16, 0.22, 0.64, 12]} />
        </Part>
        <group position={[0, 1.42, 0]}>
          <Head hat="#33312c" />
        </group>
      </group>
      {/* upright bass */}
      <group position={[0.34, 0, 0.18]} rotation={[0, 0, -0.12]}>
        <Part position={[0, 0.75, 0]} color="#e9c9a0" scale={[0.7, 1.25, 0.45]}>
          <sphereGeometry args={[0.42, 16, 16]} />
        </Part>
        <Part position={[0, 1.7, 0]} color="#6b4a2e">
          <boxGeometry args={[0.07, 1.05, 0.07]} />
        </Part>
        <Part position={[0, 2.25, 0]} color="#6b4a2e">
          <sphereGeometry args={[0.09, 12, 12]} />
        </Part>
      </group>
      {/* arms */}
      <group position={[-0.16, 1.18, 0.05]} rotation={[0.2, 0, -0.9]}>
        <Part position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.05, 0.045, 0.5, 8]} />
        </Part>
      </group>
      <group ref={rArm} position={[0.16, 1.18, 0.05]} rotation={[0.9, 0, 0.5]}>
        <Part position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.05, 0.045, 0.5, 8]} />
        </Part>
      </group>
    </group>
  );
}

function Drummer() {
  const lArm = useRef();
  const rArm = useRef();
  const cymL = useRef();
  const cymR = useRef();
  const hitL = useRef(0);
  const hitR = useRef(0);
  const which = useRef(false);
  const lastOnset = useRef(0);
  useFrame((_, dt) => {
    // alternate hands on each onset rising edge
    if (features.onset > 0.6 && lastOnset.current <= 0.6) {
      which.current = !which.current;
      if (which.current) hitR.current = 1;
      else hitL.current = 1;
    }
    lastOnset.current = features.onset;
    hitL.current = Math.max(0, hitL.current - dt * 6);
    hitR.current = Math.max(0, hitR.current - dt * 6);
    if (lArm.current) lArm.current.rotation.x = -0.4 - hitL.current * 0.9 - features.mid * 0.15;
    if (rArm.current) rArm.current.rotation.x = -0.4 - hitR.current * 0.9 - features.mid * 0.15;
    if (cymL.current) cymL.current.rotation.x = features.high * 0.4;
    if (cymR.current) cymR.current.rotation.x = features.high * 0.3;
  });
  return (
    <group position={[0, 0, -0.4]}>
      <Part position={[0, 0.5, 0]} color="#33312c">
        <cylinderGeometry args={[0.22, 0.22, 0.12, 14]} />
      </Part>
      <Part position={[0, 0.92, 0]} color="#eceae0">
        <cylinderGeometry args={[0.16, 0.22, 0.5, 12]} />
      </Part>
      <group position={[0, 1.32, 0]}>
        <Head hat="#2c2a26" />
      </group>
      {/* kit */}
      <Part position={[0, 0.34, 0.62]} rotation={[Math.PI / 2, 0, 0]} color="#f2efe6">
        <cylinderGeometry args={[0.34, 0.34, 0.5, 18]} />
      </Part>
      <Part position={[-0.42, 0.78, 0.4]} color="#f2efe6">
        <cylinderGeometry args={[0.2, 0.2, 0.16, 16]} />
      </Part>
      <Part position={[0.1, 0.95, 0.5]} color="#f2efe6">
        <cylinderGeometry args={[0.17, 0.17, 0.16, 16]} />
      </Part>
      <group ref={cymL} position={[-0.7, 1.25, 0.35]}>
        <Part rotation={[0, 0, 0.12]} color="#e8b84a">
          <cylinderGeometry args={[0.32, 0.32, 0.015, 20]} />
        </Part>
      </group>
      <group ref={cymR} position={[0.7, 1.15, 0.35]}>
        <Part rotation={[0, 0, -0.12]} color="#e8b84a">
          <cylinderGeometry args={[0.32, 0.32, 0.015, 20]} />
        </Part>
      </group>
      {/* arms with sticks */}
      <group ref={lArm} position={[-0.15, 1.14, 0.1]}>
        <Part position={[0, -0.23, 0]}>
          <cylinderGeometry args={[0.05, 0.045, 0.46, 8]} />
        </Part>
        <Part position={[0, -0.46, 0.2]} rotation={[-1.0, 0, 0]} color="#8a6a45">
          <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
        </Part>
      </group>
      <group ref={rArm} position={[0.15, 1.14, 0.1]}>
        <Part position={[0, -0.23, 0]}>
          <cylinderGeometry args={[0.05, 0.045, 0.46, 8]} />
        </Part>
        <Part position={[0, -0.46, 0.2]} rotation={[-1.0, 0, 0]} color="#8a6a45">
          <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
        </Part>
      </group>
    </group>
  );
}

function Trumpeter() {
  const root = useRef();
  const sway = useRef();
  const trumpet = useRef();
  const env = useRef(0);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    env.current = lerp(env.current, Math.max(features.high, features.centroid * 0.7), 0.2);
    const breath = Math.sin(t * 1.1) * 0.02;
    if (sway.current) sway.current.rotation.z = breath - Math.sin(t * 1.6) * (0.03 + features.rms * 0.05);
    if (trumpet.current) {
      trumpet.current.rotation.z = 0.5 - env.current * 0.14;
      trumpet.current.position.y = 1.28 + env.current * 0.04;
    }
    if (root.current) root.current.position.y = Math.abs(Math.sin(t * 1.6)) * features.rms * 0.05;
  });
  return (
    <group ref={root} position={[2.4, 0, 0.2]} rotation={[0, -0.15, 0]}>
      <Leg position={[-0.09, 0.3, 0]} />
      <Leg position={[0.09, 0.3, 0]} />
      <group ref={sway}>
        <Part position={[0, 0.9, 0]} color="#f2efe6">
          <cylinderGeometry args={[0.16, 0.22, 0.6, 12]} />
        </Part>
        <group position={[0, 1.4, 0]}>
          <Head hat="#2c2a26" />
        </group>
      </group>
      {/* trumpet */}
      <group ref={trumpet} position={[0.12, 1.28, 0.2]} rotation={[0, 0, 0.5]}>
        <Part rotation={[0, 0, Math.PI / 2]} color="#e8b84a">
          <cylinderGeometry args={[0.04, 0.04, 0.5, 10]} />
        </Part>
        <Part position={[0.34, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#e8b84a">
          <cylinderGeometry args={[0.13, 0.04, 0.18, 14]} />
        </Part>
      </group>
      {/* arms */}
      <group position={[-0.16, 1.16, 0.05]} rotation={[-1.1, 0, -0.35]}>
        <Part position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.05, 0.045, 0.5, 8]} />
        </Part>
      </group>
      <group position={[0.16, 1.16, 0.05]} rotation={[-0.95, 0, 0.35]}>
        <Part position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.05, 0.045, 0.5, 8]} />
        </Part>
      </group>
    </group>
  );
}

export function Band() {
  return (
    <group>
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[40, 48]} />
        <meshBasicMaterial color="#ece4d4" toneMapped={false} />
      </mesh>

      {/* riso color blobs behind the players */}
      <Blob color="#ff5a4d" position={[-2.4, 1.7, -2.6]} r={1.25} />
      <Blob color="#f4b63a" position={[0, 1.5, -2.6]} r={1.15} />
      <Blob color="#2bb6b0" position={[2.4, 1.8, -2.6]} r={1.3} />

      <Shadow position={[-2.4, 0.01, 0.2]} r={1.0} />
      <Shadow position={[0, 0.01, -0.1]} r={1.2} />
      <Shadow position={[2.4, 0.01, 0.2]} r={1.0} />

      <Bassist />
      <Drummer />
      <Trumpeter />
    </group>
  );
}
