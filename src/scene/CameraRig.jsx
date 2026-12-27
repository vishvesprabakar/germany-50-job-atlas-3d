import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_WAYPOINTS } from './layoutCoords.js';

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

export function CameraRig({
  scrollProgressRef,
  isMobile,
  reducedMotion,
  keyLightRef,
  rimLightRef,
  ambientLightRef,
  pointerLightRef,
}) {
  const { camera, scene, pointer } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const currentTarget = useMemo(() => new THREE.Vector3(0.35, -0.05, 0), []);
  const smoothedPointer = useRef({ x: 0, y: 0 });

  const colorTemp = useMemo(
    () => ({
      bgA: new THREE.Color(),
      bgB: new THREE.Color(),
      bgOut: new THREE.Color(),
      fogA: new THREE.Color(),
      fogB: new THREE.Color(),
      fogOut: new THREE.Color(),
      keyA: new THREE.Color(),
      keyB: new THREE.Color(),
      keyOut: new THREE.Color(),
      rimA: new THREE.Color(),
      rimB: new THREE.Color(),
      rimOut: new THREE.Color(),
    }),
    []
  );

  // Adjust FOV adaptively for mobile portrait viewports
  useEffect(() => {
    camera.fov = isMobile ? 58 : 44;
    camera.updateProjectionMatrix();
  }, [camera, isMobile]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const maxSeg = CAMERA_WAYPOINTS.length - 1;
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current ?? 0, 0, 1);
    const scaled = progress * maxSeg;
    const idx = Math.min(Math.floor(scaled), maxSeg - 1);
    const localT = smoothstep(scaled - idx);

    const wpA = CAMERA_WAYPOINTS[idx];
    const wpB = CAMERA_WAYPOINTS[idx + 1];

    // Pointer tracking (instant responsiveness without motion sickness)
    const pFactor = reducedMotion ? 0 : isMobile ? 0.15 : 1.0;
    const lerpRate = reducedMotion ? 1.0 : 1 - Math.exp(-delta * 6.5);
    smoothedPointer.current.x = THREE.MathUtils.lerp(
      smoothedPointer.current.x,
      pointer.x * pFactor,
      lerpRate
    );
    smoothedPointer.current.y = THREE.MathUtils.lerp(
      smoothedPointer.current.y,
      pointer.y * pFactor,
      lerpRate
    );

    const parallaxX = smoothedPointer.current.x * 0.65;
    const parallaxY = smoothedPointer.current.y * 0.42;

    desiredPos.set(
      THREE.MathUtils.lerp(wpA.pos[0], wpB.pos[0], localT) + parallaxX,
      THREE.MathUtils.lerp(wpA.pos[1], wpB.pos[1], localT) + parallaxY,
      THREE.MathUtils.lerp(wpA.pos[2], wpB.pos[2], localT) + (isMobile ? 2.1 : 0)
    );

    // Keep mobile view centered horizontally so hero & sculptures stay framed
    const mobileCenterScale = isMobile ? 0.18 : 1.0;
    desiredTarget.set(
      THREE.MathUtils.lerp(wpA.target[0], wpB.target[0], localT) * mobileCenterScale +
        smoothedPointer.current.x * 0.18,
      THREE.MathUtils.lerp(wpA.target[1], wpB.target[1], localT) +
        (isMobile ? 0.4 : 0) +
        smoothedPointer.current.y * 0.12,
      THREE.MathUtils.lerp(wpA.target[2], wpB.target[2], localT)
    );

    const camLerp = reducedMotion ? 1 : 1 - Math.exp(-delta * 4.8);
    camera.position.lerp(desiredPos, camLerp);
    currentTarget.lerp(desiredTarget, camLerp);
    targetVec.copy(currentTarget);
    camera.lookAt(targetVec);

    // Morph scene background, fog, and lighting moods smoothly by chapter
    colorTemp.bgA.set(wpA.bg);
    colorTemp.bgB.set(wpB.bg);
    colorTemp.bgOut.copy(colorTemp.bgA).lerp(colorTemp.bgB, localT);

    if (scene.background && scene.background.isColor) {
      scene.background.lerp(colorTemp.bgOut, camLerp);
    } else {
      scene.background = colorTemp.bgOut.clone();
    }

    if (scene.fog) {
      colorTemp.fogA.set(wpA.fog);
      colorTemp.fogB.set(wpB.fog);
      colorTemp.fogOut.copy(colorTemp.fogA).lerp(colorTemp.fogB, localT);
      scene.fog.color.lerp(colorTemp.fogOut, camLerp);
    }

    if (keyLightRef.current) {
      colorTemp.keyA.set(wpA.keyColor);
      colorTemp.keyB.set(wpB.keyColor);
      colorTemp.keyOut.copy(colorTemp.keyA).lerp(colorTemp.keyB, localT);
      keyLightRef.current.color.lerp(colorTemp.keyOut, camLerp);
      keyLightRef.current.position.set(
        camera.position.x + 5.5,
        camera.position.y + 4.5,
        camera.position.z - 2
      );
    }

    if (rimLightRef.current) {
      colorTemp.rimA.set(wpA.rimColor);
      colorTemp.rimB.set(wpB.rimColor);
      colorTemp.rimOut.copy(colorTemp.rimA).lerp(colorTemp.rimB, localT);
      rimLightRef.current.color.lerp(colorTemp.rimOut, camLerp);
      rimLightRef.current.position.set(
        camera.position.x - 5.5,
        camera.position.y - 2.2,
        camera.position.z - 9
      );
    }

    if (ambientLightRef.current) {
      const targetAmbient = THREE.MathUtils.lerp(wpA.ambient, wpB.ambient, localT);
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        ambientLightRef.current.intensity,
        targetAmbient,
        camLerp
      );
    }

    // Real-time cursor-following specular glint light
    if (pointerLightRef.current) {
      pointerLightRef.current.position.set(
        currentTarget.x + smoothedPointer.current.x * 5.2,
        currentTarget.y + smoothedPointer.current.y * 3.4,
        currentTarget.z + 4.4
      );
    }
  });

  return null;
}
