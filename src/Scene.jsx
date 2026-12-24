import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { MathUtils, PCFShadowMap } from "three";
import { makeRoom } from "./model";

function Miniature({ index, angle, scale, onReady }) {
  const ref = useRef();
  const room = useMemo(() => makeRoom(index), [index]);
  const { size, invalidate } = useThree();
  useEffect(() => {
    let frame = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => {
      cancelAnimationFrame(frame);
      room.geometry.dispose();
      room.material.dispose();
    };
  }, [room, onReady]);
  const factor = Math.min(size.width / 11.2, size.height / 8.1) / 65;
  useEffect(() => {
    invalidate();
  }, [angle, scale, factor, invalidate]);
  useFrame((state, delta) => {
    const group = ref.current;
    const gap = angle - group.rotation.y;
    const target = factor * scale;
    const speed = MathUtils.clamp(delta * 13, 0.1, 1);
    group.rotation.y += gap * speed;
    group.scale.setScalar(MathUtils.lerp(group.scale.x, target, speed));
    if (Math.abs(gap) > 0.001 || Math.abs(group.scale.x - target) > 0.0005)
      invalidate();
  });
  return (
    <group ref={ref} rotation={[0, -0.66, 0]} scale={factor}>
      <primitive
        object={room}
        position={[0, -1.45, 0]}
        castShadow
        receiveShadow
      />
    </group>
  );
}
export default function Scene({ fail, ...props }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 7, 13], zoom: 65, near: 0.1, far: 65 }}
      frameloop="demand"
      shadows={{ type: PCFShadowMap }}
      dpr={[1, 1.7]}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", fail, { once: true })
      }
    >
      <hemisphereLight args={["#fff6eb", "#f7c299", 1.72]} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={2.25}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.00035}
        shadow-normalBias={0.027}
        shadow-radius={4}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight position={[-6, 3, -4]} intensity={1.2} />
      <Miniature {...props} />
    </Canvas>
  );
}
