"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  RotateCcw,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Move,
} from "lucide-react";

interface Matrix3DSpaceViewerProps {
  matrixA: number[][]; // 3x3
  tProgress: number; // 0 to 1
  applyIdentityPulse?: boolean;
}

// 3D Perspective Projection for WebGL-disabled fallback
function project3DFallback(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  scale: number,
  originX: number,
  originY: number
) {
  // Rotate around Y axis (yaw)
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = x * cosY + z * sinY;
  const y1 = y;
  const z1 = -x * sinY + z * cosY;

  // Rotate around X axis (pitch)
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const x2 = x1;
  const y2 = y1 * cosP - z1 * sinP;
  const z2 = y1 * sinP + z1 * cosP;

  // True perspective camera division
  const cameraDist = 8;
  const persp = cameraDist / Math.max(1, cameraDist + z2);

  return {
    sx: originX + x2 * scale * persp,
    sy: originY - y2 * scale * persp,
    depth: z2,
  };
}

export default function Matrix3DSpaceViewer({
  matrixA,
  tProgress,
  applyIdentityPulse = false,
}: Matrix3DSpaceViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Dynamic 3D Meshes for Three.js
  const meshGroupRef = useRef<THREE.Group | null>(null);
  const pulseMeshRef = useRef<THREE.Mesh | null>(null);

  // UI state toggles
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showGhost, setShowGhost] = useState<boolean>(true);
  const [showAxes, setShowAxes] = useState<boolean>(true);

  // WebGL Availability and Fallback state
  const [useFallback, setUseFallback] = useState<boolean>(false);

  // Fallback 3D Canvas Orbit State
  const [fallbackYaw, setFallbackYaw] = useState<number>(0.68);
  const [fallbackPitch, setFallbackPitch] = useState<number>(0.36);
  const [isDraggingFallback, setIsDraggingFallback] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number }>({
    x: 0,
    y: 0,
    yaw: 0.68,
    pitch: 0.36,
  });

  // 1. Initialize Three.js Scene Safely
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 700;
    const height = 450;

    // Check if WebGL context can be created before calling Three.js
    let glSupported = false;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (gl) glSupported = true;
    } catch {
      glSupported = false;
    }

    if (!glSupported) {
      setUseFallback(true);
      return;
    }

    // Try initializing Three.js WebGLRenderer
    let renderer: THREE.WebGLRenderer;
    let controls: OrbitControls;
    let animId: number;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "default",
        failIfMajorPerformanceCaveat: false,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      container.innerHTML = "";
      container.appendChild(renderer.domElement);
      rendererRef.current = renderer;
    } catch (err) {
      console.warn("WebGL initialization failed, activating 3D fallback mode:", err);
      setUseFallback(true);
      return;
    }

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120); // Deep slate space
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.8, 3.9, 5.8);
    cameraRef.current = camera;

    // 3. OrbitControls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0.6, 0.6, 0.6);
    controls.minDistance = 2;
    controls.maxDistance = 18;
    controlsRef.current = controls;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight1.position.set(6, 10, 8);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00a890, 0.7);
    dirLight2.position.set(-6, -4, -6);
    scene.add(dirLight2);

    // 5. Mesh group for transformed parallelepiped & vectors
    const meshGroup = new THREE.Group();
    scene.add(meshGroup);
    meshGroupRef.current = meshGroup;

    // 6. Ground Grid Helper (XZ plane)
    const gridHelper = new THREE.GridHelper(10, 20, 0x00a890, 0x1e293b);
    gridHelper.position.y = 0;
    gridHelper.name = "gridHelper";
    scene.add(gridHelper);

    // 7. Custom 3D Coordinate Axes (Thick shaded cylinders with cones)
    const axisGroup = new THREE.Group();
    axisGroup.name = "axisGroup";

    const createAxisVector = (dir: THREE.Vector3, color: number, length: number) => {
      const g = new THREE.Group();
      const shaftGeo = new THREE.CylinderGeometry(0.024, 0.024, length, 16);
      const shaftMat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.2 });
      const shaft = new THREE.Mesh(shaftGeo, shaftMat);
      shaft.position.y = length / 2;
      g.add(shaft);

      const coneGeo = new THREE.ConeGeometry(0.08, 0.22, 16);
      const coneMat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.2 });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.y = length;
      g.add(cone);

      const up = new THREE.Vector3(0, 1, 0);
      g.quaternion.setFromUnitVectors(up, dir.clone().normalize());
      return g;
    };

    axisGroup.add(createAxisVector(new THREE.Vector3(1, 0, 0), 0xef4444, 3.4)); // +X (Red)
    axisGroup.add(createAxisVector(new THREE.Vector3(0, 1, 0), 0x10b981, 3.4)); // +Y (Green)
    axisGroup.add(createAxisVector(new THREE.Vector3(0, 0, 1), 0x3b82f6, 3.4)); // +Z (Blue)
    scene.add(axisGroup);

    // 8. Ghost Unit Cube (Standard Space at t=0)
    const ghostGroup = new THREE.Group();
    ghostGroup.name = "ghostGroup";
    const ghostBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    const ghostEdges = new THREE.EdgesGeometry(ghostBoxGeo);
    const ghostLine = new THREE.LineSegments(
      ghostEdges,
      new THREE.LineDashedMaterial({ color: 0x94a3b8, dashSize: 0.08, gapSize: 0.05 })
    );
    ghostLine.computeLineDistances();
    ghostLine.position.set(0.5, 0.5, 0.5);
    ghostGroup.add(ghostLine);

    const ghostFaceMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    });
    const ghostMesh = new THREE.Mesh(ghostBoxGeo, ghostFaceMat);
    ghostMesh.position.set(0.5, 0.5, 0.5);
    ghostGroup.add(ghostMesh);
    scene.add(ghostGroup);

    // 9. Animation Loop
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (controls) controls.update();
      if (renderer && scene && camera) {
        renderer.render(scene, camera);
      }
    };
    animate();

    // 10. Resize Observer
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newW = entry.contentRect.width;
        if (newW > 0 && camera && renderer) {
          camera.aspect = newW / height;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, height);
        }
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      if (controls) controls.dispose();
      if (renderer) renderer.dispose();
    };
  }, []);

  // Update Visibility Toggles in WebGL scene
  useEffect(() => {
    if (!sceneRef.current) return;
    const grid = sceneRef.current.getObjectByName("gridHelper");
    if (grid) grid.visible = showGrid;
    const ghost = sceneRef.current.getObjectByName("ghostGroup");
    if (ghost) ghost.visible = showGhost;
    const axes = sceneRef.current.getObjectByName("axisGroup");
    if (axes) axes.visible = showAxes;
  }, [showGrid, showGhost, showAxes]);

  // Update Three.js Geometry & Parallelepiped whenever matrixA or tProgress changes
  useEffect(() => {
    if (!meshGroupRef.current) return;
    const group = meshGroupRef.current;

    // Clear previous children
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if ((obj as any).geometry) (obj as any).geometry.dispose();
      if ((obj as any).material) {
        if (Array.isArray((obj as any).material)) {
          (obj as any).material.forEach((m: any) => m.dispose());
        } else {
          (obj as any).material.dispose();
        }
      }
    }

    // Normalization scale factor so large numbers fit comfortably in viewport
    let maxMagnitude = 1;
    for (let c = 0; c < 3; c++) {
      const len = Math.sqrt(
        matrixA[0][c] * matrixA[0][c] + matrixA[1][c] * matrixA[1][c] + matrixA[2][c] * matrixA[2][c]
      );
      if (len > maxMagnitude) maxMagnitude = len;
    }
    const scaleNorm = maxMagnitude > 2.8 ? 2.5 / maxMagnitude : 1.0;

    const t = tProgress;

    // Three basis vectors at interpolation t
    const v1 = new THREE.Vector3(
      ((1 - t) * 1 + t * matrixA[0][0]) * scaleNorm,
      ((1 - t) * 0 + t * matrixA[1][0]) * scaleNorm,
      ((1 - t) * 0 + t * matrixA[2][0]) * scaleNorm
    );
    const v2 = new THREE.Vector3(
      ((1 - t) * 0 + t * matrixA[0][1]) * scaleNorm,
      ((1 - t) * 1 + t * matrixA[1][1]) * scaleNorm,
      ((1 - t) * 0 + t * matrixA[2][1]) * scaleNorm
    );
    const v3 = new THREE.Vector3(
      ((1 - t) * 0 + t * matrixA[0][2]) * scaleNorm,
      ((1 - t) * 0 + t * matrixA[1][2]) * scaleNorm,
      ((1 - t) * 1 + t * matrixA[2][2]) * scaleNorm
    );

    // 8 vertices of the parallelepiped
    const p0 = new THREE.Vector3(0, 0, 0);
    const p1 = v1.clone();
    const p2 = v1.clone().add(v2);
    const p3 = v2.clone();
    const p4 = v3.clone();
    const p5 = v1.clone().add(v3);
    const p6 = v1.clone().add(v2).add(v3);
    const p7 = v2.clone().add(v3);

    // 12 triangles (2 per each of 6 faces)
    const positions = new Float32Array([
      // Bottom face (y=0 plane at t=0): p0, p1, p2, p3
      p0.x, p0.y, p0.z,  p1.x, p1.y, p1.z,  p2.x, p2.y, p2.z,
      p0.x, p0.y, p0.z,  p2.x, p2.y, p2.z,  p3.x, p3.y, p3.z,
      // Top face: p4, p6, p5 and p4, p7, p6
      p4.x, p4.y, p4.z,  p5.x, p5.y, p5.z,  p6.x, p6.y, p6.z,
      p4.x, p4.y, p4.z,  p6.x, p6.y, p6.z,  p7.x, p7.y, p7.z,
      // Front face: p0, p5, p1 and p0, p4, p5
      p0.x, p0.y, p0.z,  p1.x, p1.y, p1.z,  p5.x, p5.y, p5.z,
      p0.x, p0.y, p0.z,  p5.x, p5.y, p5.z,  p4.x, p4.y, p4.z,
      // Back face: p3, p6, p2 and p3, p7, p6
      p3.x, p3.y, p3.z,  p2.x, p2.y, p2.z,  p6.x, p6.y, p6.z,
      p3.x, p3.y, p3.z,  p6.x, p6.y, p6.z,  p7.x, p7.y, p7.z,
      // Left face: p0, p7, p4 and p0, p3, p7
      p0.x, p0.y, p0.z,  p4.x, p4.y, p4.z,  p7.x, p7.y, p7.z,
      p0.x, p0.y, p0.z,  p7.x, p7.y, p7.z,  p3.x, p3.y, p3.z,
      // Right face: p1, p6, p5 and p1, p2, p6
      p1.x, p1.y, p1.z,  p5.x, p5.y, p5.z,  p6.x, p6.y, p6.z,
      p1.x, p1.y, p1.z,  p6.x, p6.y, p6.z,  p2.x, p2.y, p2.z,
    ]);

    const polyGeo = new THREE.BufferGeometry();
    polyGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    polyGeo.computeVertexNormals();

    const polyMat = new THREE.MeshStandardMaterial({
      color: 0x00a890,
      transparent: true,
      opacity: 0.42,
      roughness: 0.25,
      metalness: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const polyMesh = new THREE.Mesh(polyGeo, polyMat);
    polyMesh.name = "polyMesh";
    group.add(polyMesh);
    pulseMeshRef.current = polyMesh;

    // High-contrast glowing wireframe edges
    const wireEdges = new THREE.EdgesGeometry(polyGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      linewidth: 2,
      transparent: true,
      opacity: 0.9,
    });
    const wireMesh = new THREE.LineSegments(wireEdges, wireMat);
    group.add(wireMesh);

    // Dynamic 3D Basis Vectors (a1 = Red, a2 = Emerald, a3 = Blue)
    const addVectorArrow = (origin: THREE.Vector3, target: THREE.Vector3, color: number) => {
      const dir = target.clone().sub(origin);
      const len = dir.length();
      if (len < 0.05) return;

      const arrowGroup = new THREE.Group();
      const shaftGeo = new THREE.CylinderGeometry(0.026, 0.026, len, 16);
      const shaftMat = new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.4 });
      const shaft = new THREE.Mesh(shaftGeo, shaftMat);
      shaft.position.y = len / 2;
      arrowGroup.add(shaft);

      const coneGeo = new THREE.ConeGeometry(0.09, 0.25, 16);
      const coneMat = new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.4 });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.y = len;
      arrowGroup.add(cone);

      const up = new THREE.Vector3(0, 1, 0);
      arrowGroup.quaternion.setFromUnitVectors(up, dir.clone().normalize());
      arrowGroup.position.copy(origin);
      group.add(arrowGroup);
    };

    addVectorArrow(p0, v1, 0xf87171); // a1 (Red)
    addVectorArrow(p0, v2, 0x34d399); // a2 (Emerald)
    addVectorArrow(p0, v3, 0x60a5fa); // a3 (Blue)
  }, [matrixA, tProgress]);

  // Pulse effect when identity operator button is clicked
  useEffect(() => {
    if (!applyIdentityPulse || !pulseMeshRef.current) return;
    const mat = pulseMeshRef.current.material as THREE.MeshStandardMaterial;
    const origColor = mat.color.getHex();
    const origEmissive = mat.emissive.getHex();
    const origOpacity = mat.opacity;

    mat.color.setHex(0x10b981);
    mat.emissive.setHex(0x34d399);
    mat.emissiveIntensity = 0.8;
    mat.opacity = 0.75;

    const timeout = setTimeout(() => {
      mat.color.setHex(origColor);
      mat.emissive.setHex(origEmissive);
      mat.emissiveIntensity = 0;
      mat.opacity = origOpacity;
    }, 700);

    return () => clearTimeout(timeout);
  }, [applyIdentityPulse]);

  // Reset Camera View
  const handleResetCamera = () => {
    if (!useFallback) {
      if (!cameraRef.current || !controlsRef.current) return;
      cameraRef.current.position.set(4.8, 3.9, 5.8);
      controlsRef.current.target.set(0.6, 0.6, 0.6);
      controlsRef.current.update();
    } else {
      setFallbackYaw(0.68);
      setFallbackPitch(0.36);
    }
  };

  // --- FALLBACK 3D PROJECTION ENGINE (when WebGL is disabled) ---
  const fallbackOrigin = { x: 380, y: 220 };
  const fallbackScale = 85;

  const v1Fallback = [
    (1 - tProgress) * 1 + tProgress * matrixA[0][0],
    (1 - tProgress) * 0 + tProgress * matrixA[1][0],
    (1 - tProgress) * 0 + tProgress * matrixA[2][0],
  ];
  const v2Fallback = [
    (1 - tProgress) * 0 + tProgress * matrixA[0][1],
    (1 - tProgress) * 1 + tProgress * matrixA[1][1],
    (1 - tProgress) * 0 + tProgress * matrixA[2][1],
  ];
  const v3Fallback = [
    (1 - tProgress) * 0 + tProgress * matrixA[0][2],
    (1 - tProgress) * 0 + tProgress * matrixA[1][2],
    (1 - tProgress) * 1 + tProgress * matrixA[2][2],
  ];

  const cubeVertices = useMemo(() => {
    const pts: [number, number, number][] = [
      [0, 0, 0],
      [v1Fallback[0], v1Fallback[1], v1Fallback[2]],
      [v1Fallback[0] + v2Fallback[0], v1Fallback[1] + v2Fallback[1], v1Fallback[2] + v2Fallback[2]],
      [v2Fallback[0], v2Fallback[1], v2Fallback[2]],
      [v3Fallback[0], v3Fallback[1], v3Fallback[2]],
      [v1Fallback[0] + v3Fallback[0], v1Fallback[1] + v3Fallback[1], v1Fallback[2] + v3Fallback[2]],
      [v1Fallback[0] + v2Fallback[0] + v3Fallback[0], v1Fallback[1] + v2Fallback[1] + v3Fallback[2], v1Fallback[2] + v2Fallback[2] + v3Fallback[2]],
      [v2Fallback[0] + v3Fallback[0], v2Fallback[1] + v3Fallback[1], v2Fallback[2] + v3Fallback[2]],
    ];
    return pts.map(([x, y, z]) =>
      project3DFallback(x, y, z, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y)
    );
  }, [v1Fallback, v2Fallback, v3Fallback, fallbackYaw, fallbackPitch]);

  const ghostVertices = useMemo(() => {
    const pts: [number, number, number][] = [
      [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
      [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
    ];
    return pts.map(([x, y, z]) =>
      project3DFallback(x, y, z, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y)
    );
  }, [fallbackYaw, fallbackPitch]);

  const fallbackFaces = useMemo(() => {
    const faceList = [
      { id: "bottom", idx: [0, 1, 2, 3], fill: "rgba(13, 148, 136, 0.35)", stroke: "#0d9488" },
      { id: "top", idx: [4, 5, 6, 7], fill: "rgba(20, 184, 166, 0.45)", stroke: "#14b8a6" },
      { id: "front", idx: [0, 1, 5, 4], fill: "rgba(2, 132, 199, 0.35)", stroke: "#0284c7" },
      { id: "back", idx: [3, 2, 6, 7], fill: "rgba(59, 130, 246, 0.30)", stroke: "#3b82f6" },
      { id: "left", idx: [0, 3, 7, 4], fill: "rgba(245, 158, 11, 0.32)", stroke: "#f59e0b" },
      { id: "right", idx: [1, 2, 6, 5], fill: "rgba(234, 88, 12, 0.35)", stroke: "#ea580c" },
    ];
    return faceList
      .map((f) => {
        const avgDepth =
          (cubeVertices[f.idx[0]].depth +
            cubeVertices[f.idx[1]].depth +
            cubeVertices[f.idx[2]].depth +
            cubeVertices[f.idx[3]].depth) /
          4;
        const pts = f.idx.map((i) => `${cubeVertices[i].sx.toFixed(1)},${cubeVertices[i].sy.toFixed(1)}`).join(" ");
        return { ...f, avgDepth, pts };
      })
      .sort((a, b) => a.avgDepth - b.avgDepth);
  }, [cubeVertices]);

  // Fallback Axes and Heads
  const axisOrigin = project3DFallback(0, 0, 0, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
  const axisX = project3DFallback(3.2, 0, 0, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
  const axisY = project3DFallback(0, 3.2, 0, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
  const axisZ = project3DFallback(0, 0, 3.2, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);

  const headV1 = project3DFallback(v1Fallback[0], v1Fallback[1], v1Fallback[2], fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
  const headV2 = project3DFallback(v2Fallback[0], v2Fallback[1], v2Fallback[2], fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
  const headV3 = project3DFallback(v3Fallback[0], v3Fallback[1], v3Fallback[2], fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);

  // Fallback mouse/touch drag handlers
  const handleFallbackMouseDown = (e: React.MouseEvent) => {
    setIsDraggingFallback(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: fallbackYaw,
      pitch: fallbackPitch,
    };
  };

  const handleFallbackMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingFallback) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setFallbackYaw(dragStartRef.current.yaw + dx * 0.009);
    setFallbackPitch(Math.max(-1.1, Math.min(1.1, dragStartRef.current.pitch + dy * 0.009)));
  };

  const handleFallbackMouseUp = () => {
    setIsDraggingFallback(false);
  };

  return (
    <div className="relative w-full rounded-3xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl">
      {/* 1. WebGL Three.js Container */}
      {!useFallback ? (
        <div
          ref={containerRef}
          className="w-full h-[440px] sm:h-[480px] cursor-grab active:cursor-grabbing relative select-none"
        />
      ) : (
        /* 2. Resilient Interactive 3D Fallback Engine (Active when WebGL is disabled) */
        <div
          onMouseDown={handleFallbackMouseDown}
          onMouseMove={handleFallbackMouseMove}
          onMouseUp={handleFallbackMouseUp}
          onMouseLeave={handleFallbackMouseUp}
          className="w-full h-[440px] sm:h-[480px] cursor-grab active:cursor-grabbing relative select-none overflow-hidden"
        >
          <svg viewBox="0 0 760 450" className="w-full h-full">
            <defs>
              <marker id="fallback-arrow-x" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
              </marker>
              <marker id="fallback-arrow-y" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
              </marker>
              <marker id="fallback-arrow-z" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
              </marker>
            </defs>

            {/* Ground Grid lines */}
            {showGrid && (
              <g opacity="0.22" stroke="#00a890" strokeWidth="1">
                {[-3, -2, -1, 0, 1, 2, 3].map((g) => {
                  const pA = project3DFallback(g, 0, -3, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
                  const pB = project3DFallback(g, 0, 3, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
                  const pC = project3DFallback(-3, 0, g, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
                  const pD = project3DFallback(3, 0, g, fallbackYaw, fallbackPitch, fallbackScale, fallbackOrigin.x, fallbackOrigin.y);
                  return (
                    <React.Fragment key={g}>
                      <line x1={pA.sx} y1={pA.sy} x2={pB.sx} y2={pB.sy} />
                      <line x1={pC.sx} y1={pC.sy} x2={pD.sx} y2={pD.sy} />
                    </React.Fragment>
                  );
                })}
              </g>
            )}

            {/* Coordinate Axes */}
            {showAxes && (
              <g opacity="0.8">
                <line x1={axisOrigin.sx} y1={axisOrigin.sy} x2={axisX.sx} y2={axisX.sy} stroke="#ef4444" strokeWidth="2.5" markerEnd="url(#fallback-arrow-x)" />
                <line x1={axisOrigin.sx} y1={axisOrigin.sy} x2={axisY.sx} y2={axisY.sy} stroke="#10b981" strokeWidth="2.5" markerEnd="url(#fallback-arrow-y)" />
                <line x1={axisOrigin.sx} y1={axisOrigin.sy} x2={axisZ.sx} y2={axisZ.sy} stroke="#3b82f6" strokeWidth="2.5" markerEnd="url(#fallback-arrow-z)" />
                <text x={axisX.sx + 8} y={axisX.sy + 4} fill="#ef4444" fontSize="12" fontFamily="monospace" fontWeight="bold">+X</text>
                <text x={axisY.sx} y={axisY.sy - 8} fill="#10b981" fontSize="12" fontFamily="monospace" fontWeight="bold">+Y</text>
                <text x={axisZ.sx + 8} y={axisZ.sy + 4} fill="#3b82f6" fontSize="12" fontFamily="monospace" fontWeight="bold">+Z</text>
              </g>
            )}

            {/* Ghost Reference Cube */}
            {showGhost && tProgress > 0.05 && (
              <g opacity="0.25" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" fill="none">
                <polygon points={`${ghostVertices[0].sx},${ghostVertices[0].sy} ${ghostVertices[1].sx},${ghostVertices[1].sy} ${ghostVertices[2].sx},${ghostVertices[2].sy} ${ghostVertices[3].sx},${ghostVertices[3].sy}`} />
                <polygon points={`${ghostVertices[4].sx},${ghostVertices[4].sy} ${ghostVertices[5].sx},${ghostVertices[5].sy} ${ghostVertices[6].sx},${ghostVertices[6].sy} ${ghostVertices[7].sx},${ghostVertices[7].sy}`} />
                <line x1={ghostVertices[0].sx} y1={ghostVertices[0].sy} x2={ghostVertices[4].sx} y2={ghostVertices[4].sy} />
                <line x1={ghostVertices[1].sx} y1={ghostVertices[1].sy} x2={ghostVertices[5].sx} y2={ghostVertices[5].sy} />
                <line x1={ghostVertices[2].sx} y1={ghostVertices[2].sy} x2={ghostVertices[6].sx} y2={ghostVertices[6].sy} />
                <line x1={ghostVertices[3].sx} y1={ghostVertices[3].sy} x2={ghostVertices[7].sx} y2={ghostVertices[7].sy} />
              </g>
            )}

            {/* Parallelepiped Faces (Depth Sorted) */}
            <g>
              {fallbackFaces.map((f) => (
                <polygon
                  key={f.id}
                  points={f.pts}
                  fill={applyIdentityPulse ? "rgba(16, 185, 129, 0.65)" : f.fill}
                  stroke={applyIdentityPulse ? "#34d399" : f.stroke}
                  strokeWidth={applyIdentityPulse ? "2.5" : "1.5"}
                  className="transition-colors duration-300"
                />
              ))}
            </g>

            {/* Basis Vectors from Origin */}
            <g>
              <line x1={axisOrigin.sx} y1={axisOrigin.sy} x2={headV1.sx} y2={headV1.sy} stroke="#f87171" strokeWidth="3" markerEnd="url(#fallback-arrow-x)" />
              <text x={headV1.sx + 8} y={headV1.sy} fill="#fca5a5" fontSize="11" fontFamily="monospace" fontWeight="bold">
                a₁ = [{v1Fallback[0].toFixed(1)}, {v1Fallback[1].toFixed(1)}, {v1Fallback[2].toFixed(1)}]
              </text>

              <line x1={axisOrigin.sx} y1={axisOrigin.sy} x2={headV2.sx} y2={headV2.sy} stroke="#34d399" strokeWidth="3" markerEnd="url(#fallback-arrow-y)" />
              <text x={headV2.sx + 8} y={headV2.sy - 4} fill="#6ee7b7" fontSize="11" fontFamily="monospace" fontWeight="bold">
                a₂ = [{v2Fallback[0].toFixed(1)}, {v2Fallback[1].toFixed(1)}, {v2Fallback[2].toFixed(1)}]
              </text>

              <line x1={axisOrigin.sx} y1={axisOrigin.sy} x2={headV3.sx} y2={headV3.sy} stroke="#60a5fa" strokeWidth="3" markerEnd="url(#fallback-arrow-z)" />
              <text x={headV3.sx + 8} y={headV3.sy + 6} fill="#93c5fd" fontSize="11" fontFamily="monospace" fontWeight="bold">
                a₃ = [{v3Fallback[0].toFixed(1)}, {v3Fallback[1].toFixed(1)}, {v3Fallback[2].toFixed(1)}]
              </text>

              <circle cx={axisOrigin.sx} cy={axisOrigin.sy} r="4" fill="#f8fafc" />
            </g>
          </svg>
        </div>
      )}

      {/* Top Floating Controls */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 z-10">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-1 flex items-center gap-1 shadow-lg text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setShowGrid(!showGrid)}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              showGrid ? "bg-teal-500/20 text-teal-300 font-bold border border-teal-500/40" : "text-slate-400 hover:text-white"
            }`}
          >
            Grid
          </button>
          <button
            type="button"
            onClick={() => setShowAxes(!showAxes)}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              showAxes ? "bg-teal-500/20 text-teal-300 font-bold border border-teal-500/40" : "text-slate-400 hover:text-white"
            }`}
          >
            Axes (XYZ)
          </button>
          <button
            type="button"
            onClick={() => setShowGhost(!showGhost)}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              showGhost ? "bg-teal-500/20 text-teal-300 font-bold border border-teal-500/40" : "text-slate-400 hover:text-white"
            }`}
          >
            Ghost Cube
          </button>
        </div>

        {useFallback && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 rounded-xl text-[10px] font-mono text-amber-300">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            <span>Hardware WebGL Disabled • 3D Fallback Active</span>
          </div>
        )}
      </div>

      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={handleResetCamera}
          className="bg-slate-900/90 hover:bg-slate-800 backdrop-blur-md border border-slate-800 text-slate-300 hover:text-white rounded-xl px-2.5 py-1.5 text-[11px] font-mono transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-teal-400" />
          <span>Reset Camera</span>
        </button>
      </div>

      {/* Bottom Status Ribbon */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-10 pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-slate-300 flex items-center gap-2 pointer-events-auto shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
          <span>
            {tProgress === 0
              ? "Space State: Standard Identity Lattice (Unit Cube)"
              : tProgress === 1
              ? "Space State: Transformed Parallelepiped (Volume = |det(A)|)"
              : `Space Morphing: t = ${(tProgress * 100).toFixed(0)}%`}
          </span>
        </div>

        {/* 3D Basis Vectors Legend */}
        <div className="hidden sm:flex items-center gap-2.5 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono pointer-events-auto shadow-lg">
          <span className="text-red-400 flex items-center gap-1 font-bold">
            <span className="w-2 h-2 rounded-full bg-red-400" /> a₁ (X)
          </span>
          <span className="text-emerald-400 flex items-center gap-1 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> a₂ (Y)
          </span>
          <span className="text-blue-400 flex items-center gap-1 font-bold">
            <span className="w-2 h-2 rounded-full bg-blue-400" /> a₃ (Z)
          </span>
        </div>
      </div>
    </div>
  );
}
