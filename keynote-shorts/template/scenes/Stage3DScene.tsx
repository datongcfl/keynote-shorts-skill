import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import {
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { enterSpring, SPRING_CRISP, SPRING_SMOOTH } from "../motion";
import {
  FONT_MONO,
  FONT_SANS,
  PAPER_PALETTE,
  RADIUS,
  type AccentTokens,
} from "../theme";
import type { Stage3DSceneData } from "../types";

interface Stage3DSceneProps {
  scene: Stage3DSceneData;
  accent: AccentTokens;
}

const CANVAS_W = 864;
const CANVAS_H = 660;

/**
 * Procedural studio equirectangular environment texture so metallic/glass
 * materials catch rich Apple-style specular ribbons without external HDR assets.
 */
const useStudioEnvTexture = (accentHex: string): THREE.CanvasTexture => {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const bg = ctx.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0, "#10182E");
      bg.addColorStop(0.45, "#0B0D14");
      bg.addColorStop(1, "#18223D");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 256);

      // Soft studio key light strip
      const keyStrip = ctx.createRadialGradient(140, 75, 8, 140, 75, 130);
      keyStrip.addColorStop(0, "rgba(255,255,255,0.95)");
      keyStrip.addColorStop(0.45, "rgba(180,215,255,0.45)");
      keyStrip.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = keyStrip;
      ctx.fillRect(0, 0, 512, 256);

      // Accent rim ribbon
      const rim = ctx.createRadialGradient(385, 165, 10, 385, 165, 150);
      rim.addColorStop(0, accentHex);
      rim.addColorStop(0.5, `${accentHex}55`);
      rim.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, 512, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [accentHex]);
};

/**
 * Loads a local .glb / .gltf asset from public/ in the DOM React tree
 * (more reliable with Remotion delayRender than inside R3F's reconciler).
 */
const useLoadedGltf = (
  modelSrc: string | undefined,
  studioEnv: THREE.Texture,
): THREE.Group | null => {
  const [sceneObj, setSceneObj] = useState<THREE.Group | null>(null);
  const [handle] = useState<number | null>(() =>
    modelSrc ? delayRender(`Loading 3D model ${modelSrc}`) : null,
  );

  useEffect(() => {
    if (!modelSrc) {
      setSceneObj(null);
      return;
    }
    let cancelled = false;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(staticFile("draco/"));
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    const resolved = modelSrc.startsWith("http")
      ? modelSrc
      : staticFile(modelSrc);

    loader.load(
      resolved,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene.clone(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const normScale = 3.2 / maxDim;

        root.position.set(
          -center.x * normScale,
          -center.y * normScale,
          -center.z * normScale,
        );
        root.scale.setScalar(normScale);

        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.material) {
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            for (const mat of mats) {
              if (mat instanceof THREE.MeshStandardMaterial) {
                mat.envMap = studioEnv;
                mat.envMapIntensity = 1.6;
                mat.needsUpdate = true;
              }
            }
          }
        });

        setSceneObj(root);
        setTimeout(() => {
          if (!cancelled && handle !== null) {
            continueRender(handle);
          }
        }, 120);
      },
      undefined,
      (err) => {
        console.error("GLTFLoader error:", err);
        if (!cancelled && handle !== null) {
          continueRender(handle);
        }
      },
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, [modelSrc, studioEnv, handle]);

  return sceneObj;
};

interface Inner3DWorldProps {
  preset: "device" | "orb" | "prism";
  loadedModel: THREE.Group | null;
  studioEnv: THREE.Texture;
  accentHex: string;
  dark: boolean;
  frame: number;
  fps: number;
}

const Inner3DWorld: React.FC<Inner3DWorldProps> = ({
  preset,
  loadedModel,
  studioEnv,
  accentHex,
  dark,
  frame,
  fps,
}) => {
  const enter = enterSpring(frame, fps, 0.08, SPRING_SMOOTH);
  const t = frame / fps;
  const spinY = interpolate(t, [0, 8], [-0.45, Math.PI * 1.15]);
  const floatY = Math.sin(t * 2.1) * 0.14;
  const scale = 0.68 + enter * 0.32;

  return (
    <>
      <ambientLight intensity={dark ? 0.55 : 0.95} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#FFFFFF" />
      <pointLight position={[-4, -2, 3]} intensity={2.8} color={accentHex} />
      <pointLight position={[3, 2, -4]} intensity={1.8} color="#9CC4FF" />

      <group position={[0, floatY, 0]} scale={[scale, scale, scale]}>
        {loadedModel ? (
          <group rotation={[0.32, spinY * 0.75, 0]}>
            <primitive object={loadedModel} />
          </group>
        ) : null}

        {!loadedModel && preset === "device" ? (
          <group rotation={[0.14, spinY * 0.42, -0.06]}>
            {/* Sleek Apple-like anodized titanium frame */}
            <mesh>
              <boxGeometry args={[2.18, 3.72, 0.2]} />
              <meshPhysicalMaterial
                envMap={studioEnv}
                envMapIntensity={1.6}
                color="#262A34"
                metalness={0.85}
                roughness={0.18}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>
            {/* Dark glass display bezel */}
            <mesh position={[0, 0, 0.105]}>
              <boxGeometry args={[2.0, 3.52, 0.02]} />
              <meshPhysicalMaterial
                envMap={studioEnv}
                color="#0B0E17"
                metalness={0.15}
                roughness={0.06}
                clearcoat={1}
              />
            </mesh>
            {/* Dynamic glowing UI header card inside 3D screen */}
            <mesh position={[0, 1.02, 0.125]}>
              <boxGeometry args={[1.66, 0.72, 0.02]} />
              <meshPhysicalMaterial
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={0.45}
                roughness={0.14}
                clearcoat={0.9}
              />
            </mesh>
            {/* Two floating UI rows inside 3D screen */}
            <mesh position={[0, 0.08, 0.125]}>
              <boxGeometry args={[1.66, 0.56, 0.02]} />
              <meshStandardMaterial
                color="#1E263B"
                emissive="#3A4B78"
                emissiveIntensity={0.35}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0, -0.66, 0.125]}>
              <boxGeometry args={[1.66, 0.56, 0.02]} />
              <meshStandardMaterial
                color="#1E263B"
                emissive="#3A4B78"
                emissiveIntensity={0.28}
                roughness={0.22}
              />
            </mesh>
            {/* Bottom accent pill */}
            <mesh position={[0, -1.32, 0.125]}>
              <boxGeometry args={[0.96, 0.24, 0.02]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#FFFFFF"
                emissiveIntensity={0.45}
              />
            </mesh>
            {/* Orbiting metallic accent halo */}
            <mesh rotation={[Math.PI / 2.3, 0.28, t * 0.75]}>
              <torusGeometry args={[2.42, 0.03, 24, 96]} />
              <meshPhysicalMaterial
                envMap={studioEnv}
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={0.45}
                metalness={0.75}
                roughness={0.18}
              />
            </mesh>
          </group>
        ) : null}

        {!loadedModel && preset === "orb" ? (
          <group>
            {/* Liquid-chrome iridescent sculpted knot core */}
            <mesh rotation={[t * 0.32, spinY, t * 0.18]}>
              <torusKnotGeometry args={[0.92, 0.3, 180, 36, 2, 3]} />
              <meshPhysicalMaterial
                envMap={studioEnv}
                envMapIntensity={1.9}
                color="#DCE8FF"
                metalness={0.94}
                roughness={0.08}
                clearcoat={1}
                clearcoatRoughness={0.04}
                iridescence={1}
                iridescenceIOR={1.45}
                iridescenceThicknessRange={[180, 520]}
              />
            </mesh>
            {/* Frosted-glass outer refractive sphere */}
            <mesh rotation={[-t * 0.2, spinY * 0.5, 0]}>
              <sphereGeometry args={[1.66, 64, 64]} />
              <meshPhysicalMaterial
                envMap={studioEnv}
                envMapIntensity={1.4}
                color="#E6F0FF"
                metalness={0.08}
                roughness={0.08}
                transmission={0.78}
                transparent
                opacity={0.42}
                ior={1.45}
                thickness={0.8}
                clearcoat={1}
              />
            </mesh>
            {/* Primary tilted metallic orbital ring */}
            <mesh rotation={[1.15, 0.35, t * 0.75]}>
              <torusGeometry args={[2.22, 0.036, 24, 120]} />
              <meshPhysicalMaterial
                envMap={studioEnv}
                color={accentHex}
                emissive={accentHex}
                emissiveIntensity={0.42}
                metalness={0.7}
                roughness={0.18}
              />
            </mesh>
            {/* Secondary counter-tilted thin ring */}
            <mesh rotation={[-0.78, -0.5, -t * 0.55]}>
              <torusGeometry args={[2.45, 0.02, 20, 120]} />
              <meshPhysicalMaterial
                envMap={studioEnv}
                color="#B8D4FF"
                metalness={0.9}
                roughness={0.14}
              />
            </mesh>
            {/* Orbiting glowing satellite node */}
            <mesh
              position={[
                Math.cos(t * 1.4) * 2.22,
                Math.sin(t * 1.4) * 0.95,
                Math.sin(t * 1.4) * 1.95,
              ]}
            >
              <sphereGeometry args={[0.11, 24, 24]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive={accentHex}
                emissiveIntensity={1.6}
              />
            </mesh>
          </group>
        ) : null}

        {!loadedModel && preset === "prism" ? (
          <group rotation={[0.35, spinY, 0.2]}>
            <mesh>
              <octahedronGeometry args={[1.65, 0]} />
              <meshPhysicalMaterial
                color={accentHex}
                metalness={0.25}
                roughness={0.12}
                transmission={0.35}
                clearcoat={1}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, t * 0.6]}>
              <torusGeometry args={[2.25, 0.028, 20, 96]} />
              <meshStandardMaterial
                color={dark ? "#FFFFFF" : "#111113"}
                metalness={0.7}
                roughness={0.2}
              />
            </mesh>
          </group>
        ) : null}
      </group>
    </>
  );
};

export const Stage3DScene: React.FC<Stage3DSceneProps> = ({
  scene,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isDark = Boolean(scene.darkMode);
  const studioEnv = useStudioEnvTexture(accent.primary);
  const loadedModel = useLoadedGltf(scene.modelSrc, studioEnv);

  const headP = enterSpring(frame, fps, 0.04, SPRING_CRISP);
  const cardP = enterSpring(frame, fps, 0.14, SPRING_SMOOTH);
  const pillP = enterSpring(frame, fps, 0.36, SPRING_CRISP);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        paddingTop: 44,
        paddingRight: 88,
        gap: 22,
        fontFamily: FONT_SANS,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          opacity: headP,
          transform: `translateY(${(1 - headP) * 22}px)`,
        }}
      >
        {scene.kicker ? (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: accent.primary,
              textTransform: "uppercase",
            }}
          >
            {scene.kicker}
          </div>
        ) : null}
        <div
          style={{
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            color: isDark ? PAPER_PALETTE.inkOnDark : PAPER_PALETTE.ink,
          }}
        >
          {scene.title}
        </div>
        {scene.subtitle ? (
          <div
            style={{
              fontSize: 29,
              fontWeight: 500,
              color: isDark
                ? PAPER_PALETTE.inkMutedOnDark
                : PAPER_PALETTE.inkMuted,
            }}
          >
            {scene.subtitle}
          </div>
        ) : null}
      </div>

      {/* 3D WebGL Viewport Card */}
      <div
        style={{
          position: "relative",
          width: CANVAS_W,
          height: CANVAS_H,
          borderRadius: RADIUS.lg,
          backgroundColor: isDark
            ? PAPER_PALETTE.surfaceDarkElevated
            : PAPER_PALETTE.surface,
          border: `1.5px solid ${
            isDark ? PAPER_PALETTE.hairlineOnDark : PAPER_PALETTE.hairlineStrong
          }`,
          boxShadow: PAPER_PALETTE.shadowFloat,
          overflow: "hidden",
          opacity: cardP,
          transform: `translateY(${(1 - cardP) * 32}px) scale(${0.96 + cardP * 0.04})`,
        }}
      >
        <ThreeCanvas
          width={CANVAS_W}
          height={CANVAS_H}
          camera={{ position: [0, 0, 6.2], fov: 42 }}
        >
          <Inner3DWorld
            preset={scene.preset ?? "orb"}
            loadedModel={loadedModel}
            studioEnv={studioEnv}
            accentHex={accent.primary}
            dark={isDark}
            frame={frame}
            fps={fps}
          />
        </ThreeCanvas>

        {scene.centerLabel ? (
          <div
            style={{
              position: "absolute",
              left: 32,
              bottom: 32,
              padding: "16px 24px",
              borderRadius: RADIUS.md,
              backgroundColor: isDark
                ? "rgba(20, 20, 22, 0.86)"
                : "rgba(255, 255, 255, 0.90)",
              border: `1.5px solid ${
                isDark ? PAPER_PALETTE.hairlineOnDark : PAPER_PALETTE.hairline
              }`,
              boxShadow: PAPER_PALETTE.shadowCard,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              opacity: pillP,
              transform: `translateY(${(1 - pillP) * 16}px)`,
            }}
          >
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: isDark ? PAPER_PALETTE.inkOnDark : PAPER_PALETTE.ink,
              }}
            >
              {scene.centerLabel}
            </div>
            {scene.centerSublabel ? (
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 500,
                  color: isDark
                    ? PAPER_PALETTE.inkMutedOnDark
                    : PAPER_PALETTE.inkSecondary,
                }}
              >
                {scene.centerSublabel}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};
