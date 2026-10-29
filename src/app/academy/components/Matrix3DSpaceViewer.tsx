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
  Maximize2,
  Split,
  Box,
  Grid,
  ZoomIn,
  ZoomOut,
  Crosshair,
} from "lucide-react";

interface Matrix3DSpaceViewerProps {
  matrixA: number[][]; // 3x3 primary
  matrixB?: number[][]; // 3x3 secondary (optional comparison or operand)
  tProgress?: number; // 0 to 1
  applyIdentityPulse?: boolean;
  mode?: "single" | "comparison" | "difference";
  labelA?: string;
  labelB?: string;
  subtitle?: string;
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
  matrixB,
  tProgress = 1,
  applyIdentityPulse = false,
  mode = "single",
  labelA = "Matrix A",
  labelB = "Matrix B",
  subtitle,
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
  const [activeOverlay, setActiveOverlay] = useState<"both" | "a" | "b">("both");
  const [viewDimension, setViewDimension] = useState<"3d" | "2d">("3d");
  const [planarPlane, setPlanarPlane] = useState<"xy" | "xz" | "yz">("xy");

  // Flat 2D Plan View Pan & Zoom State
  const [pan2D, setPan2D] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom2D, setZoom2D] = useState<number>(1);
  const [isPanning2D, setIsPanning2D] = useState<boolean>(false);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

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
    const height = 460;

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
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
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

  // Update Three.js Geometry & Parallelepiped whenever matrices change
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

    // Normalization scale factor
    let maxMagnitude = 1;
    for (let c = 0; c < 3; c++) {
      const lenA = Math.sqrt(
        matrixA[0][c] * matrixA[0][c] + matrixA[1][c] * matrixA[1][c] + matrixA[2][c] * matrixA[2][c]
      );
      if (lenA > maxMagnitude) maxMagnitude = lenA;
      if (matrixB) {
        const lenB = Math.sqrt(
          matrixB[0][c] * matrixB[0][c] + matrixB[1][c] * matrixB[1][c] + matrixB[2][c] * matrixB[2][c]
        );
        if (lenB > maxMagnitude) maxMagnitude = lenB;
      }
    }
    const scaleNorm = maxMagnitude > 2.8 ? 2.5 / maxMagnitude : 1.0;

    const t = tProgress;

    // Helper to build a parallelepiped group
    const buildParallelepiped = (
      mat: number[][],
      fillColor: number,
      wireColor: number,
      opacity: number,
      vectorColors: [number, number, number],
      isPrimary = true
    ) => {
      const subGroup = new THREE.Group();

      const v1 = new THREE.Vector3(
        ((1 - t) * 1 + t * mat[0][0]) * scaleNorm,
        ((1 - t) * 0 + t * mat[1][0]) * scaleNorm,
        ((1 - t) * 0 + t * mat[2][0]) * scaleNorm
      );
      const v2 = new THREE.Vector3(
        ((1 - t) * 0 + t * mat[0][1]) * scaleNorm,
        ((1 - t) * 1 + t * mat[1][1]) * scaleNorm,
        ((1 - t) * 0 + t * mat[2][1]) * scaleNorm
      );
      const v3 = new THREE.Vector3(
        ((1 - t) * 0 + t * mat[0][2]) * scaleNorm,
        ((1 - t) * 0 + t * mat[1][2]) * scaleNorm,
        ((1 - t) * 1 + t * mat[2][2]) * scaleNorm
      );

      // 8 vertices
      const p0 = new THREE.Vector3(0, 0, 0);
      const p1 = v1.clone();
      const p2 = v1.clone().add(v2);
      const p3 = v2.clone();
      const p4 = v3.clone();
      const p5 = v1.clone().add(v3);
      const p6 = v1.clone().add(v2).add(v3);
      const p7 = v2.clone().add(v3);

      const positions = new Float32Array([
        p0.x, p0.y, p0.z,  p1.x, p1.y, p1.z,  p2.x, p2.y, p2.z,
        p0.x, p0.y, p0.z,  p2.x, p2.y, p2.z,  p3.x, p3.y, p3.z,
        p4.x, p4.y, p4.z,  p5.x, p5.y, p5.z,  p6.x, p6.y, p6.z,
        p4.x, p4.y, p4.z,  p6.x, p6.y, p6.z,  p7.x, p7.y, p7.z,
        p0.x, p0.y, p0.z,  p1.x, p1.y, p1.z,  p5.x, p5.y, p5.z,
        p0.x, p0.y, p0.z,  p5.x, p5.y, p5.z,  p4.x, p4.y, p4.z,
        p3.x, p3.y, p3.z,  p2.x, p2.y, p2.z,  p6.x, p6.y, p6.z,
        p3.x, p3.y, p3.z,  p6.x, p6.y, p6.z,  p7.x, p7.y, p7.z,
        p0.x, p0.y, p0.z,  p4.x, p4.y, p4.z,  p7.x, p7.y, p7.z,
        p0.x, p0.y, p0.z,  p7.x, p7.y, p7.z,  p3.x, p3.y, p3.z,
        p1.x, p1.y, p1.z,  p5.x, p5.y, p5.z,  p6.x, p6.y, p6.z,
        p1.x, p1.y, p1.z,  p6.x, p6.y, p6.z,  p2.x, p2.y, p2.z,
      ]);

      const polyGeo = new THREE.BufferGeometry();
      polyGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      polyGeo.computeVertexNormals();

      const polyMat = new THREE.MeshStandardMaterial({
        color: fillColor,
        transparent: true,
        opacity,
        roughness: 0.25,
        metalness: 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const polyMesh = new THREE.Mesh(polyGeo, polyMat);
      subGroup.add(polyMesh);
      if (isPrimary) pulseMeshRef.current = polyMesh;

      // Wireframe edges
      const wireEdges = new THREE.EdgesGeometry(polyGeo);
      const wireMat = new THREE.LineBasicMaterial({
        color: wireColor,
        linewidth: 2,
        transparent: true,
        opacity: 0.9,
      });
      const wireMesh = new THREE.LineSegments(wireEdges, wireMat);
      subGroup.add(wireMesh);

      // Basis Vectors
      const addVectorArrow = (origin: THREE.Vector3, target: THREE.Vector3, col: number) => {
        const dir = target.clone().sub(origin);
        const len = dir.length();
        if (len < 0.05) return;

        const arrowGroup = new THREE.Group();
        const shaftGeo = new THREE.CylinderGeometry(0.026, 0.026, len, 16);
        const shaftMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.2, metalness: 0.4 });
        const shaft = new THREE.Mesh(shaftGeo, shaftMat);
        shaft.position.y = len / 2;
        arrowGroup.add(shaft);

        const coneGeo = new THREE.ConeGeometry(0.09, 0.25, 16);
        const coneMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.2, metalness: 0.4 });
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.y = len;
        arrowGroup.add(cone);

        const up = new THREE.Vector3(0, 1, 0);
        arrowGroup.quaternion.setFromUnitVectors(up, dir.clone().normalize());
        arrowGroup.position.copy(origin);
        subGroup.add(arrowGroup);
      };

      addVectorArrow(p0, v1, vectorColors[0]);
      addVectorArrow(p0, v2, vectorColors[1]);
      addVectorArrow(p0, v3, vectorColors[2]);

      return subGroup;
    };

    // Render Mesh A
    if (activeOverlay === "both" || activeOverlay === "a") {
      const groupA = buildParallelepiped(matrixA, 0x00a890, 0x2dd4bf, 0.38, [0xf87171, 0x34d399, 0x60a5fa], true);
      group.add(groupA);
    }

    // Render Mesh B (if in comparison mode)
    if (matrixB && (mode === "comparison" || mode === "difference")) {
      if (activeOverlay === "both" || activeOverlay === "b") {
        const groupB = buildParallelepiped(matrixB, 0xf43f5e, 0xfb7185, 0.32, [0xfca5a5, 0xf472b6, 0xec4899], false);
        group.add(groupB);
      }
    }
  }, [matrixA, matrixB, tProgress, mode, activeOverlay]);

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

  // Switch between 3D Orbit and 2D Planar Projection
  const handleSetDimension = (dim: "3d" | "2d", plane: "xy" | "xz" | "yz" = planarPlane) => {
    setViewDimension(dim);
    setPlanarPlane(plane);

    if (!useFallback) {
      if (!cameraRef.current || !controlsRef.current) return;
      const camera = cameraRef.current;
      const controls = controlsRef.current;

      if (dim === "3d") {
        // Return to 3D perspective
        camera.position.set(4.8, 3.9, 5.8);
        camera.up.set(0, 1, 0);
        controls.target.set(0.6, 0.6, 0.6);
        controls.enableRotate = true; // Unlock 3D orbit
        controls.update();
      }
    } else {
      if (dim === "3d") {
        setFallbackYaw(0.68);
        setFallbackPitch(0.36);
      }
    }
  };

  // Reset Camera View
  const handleResetCamera = () => {
    handleSetDimension(viewDimension, planarPlane);
  };

  // 2D Flat Plan Pan & Zoom Handlers
  const handlePan2DMouseDown = (e: React.MouseEvent) => {
    setIsPanning2D(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan2D.x,
      panY: pan2D.y,
    };
  };

  const handlePan2DMouseMove = (e: React.MouseEvent) => {
    if (!isPanning2D) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    setPan2D({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy,
    });
  };

  const handlePan2DMouseUp = () => {
    setIsPanning2D(false);
  };

  const handlePan2DWheel = (e: React.WheelEvent) => {
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    setZoom2D((prev) => Math.max(0.4, Math.min(3.5, prev * factor)));
  };

  const handleReset2D = () => {
    setPan2D({ x: 0, y: 0 });
    setZoom2D(1);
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

  // 2D Vector extraction for Flat Plan
  const planVectors = useMemo(() => {
    const idxHoriz = planarPlane === "xy" ? 0 : planarPlane === "xz" ? 0 : 1;
    const idxVert = planarPlane === "xy" ? 1 : planarPlane === "xz" ? 2 : 2;

    const u = [v1Fallback[idxHoriz], v1Fallback[idxVert]]; // a1
    const v = [v2Fallback[idxHoriz], v2Fallback[idxVert]]; // a2
    const w = [v3Fallback[idxHoriz], v3Fallback[idxVert]]; // a3

    // 2D Determinant (signed area of u and v)
    const area2D = u[0] * v[1] - u[1] * v[0];

    const labelHoriz = planarPlane === "xy" ? "X" : planarPlane === "xz" ? "X" : "Y";
    const labelVert = planarPlane === "xy" ? "Y" : planarPlane === "xz" ? "Z" : "Z";

    return { u, v, w, area2D, labelHoriz, labelVert };
  }, [v1Fallback, v2Fallback, v3Fallback, planarPlane]);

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
    if (!isDraggingFallback || viewDimension === "2d") return;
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
      {/* 1. Flat 2D Plan Canvas (Active when viewDimension === "2d") */}
      {viewDimension === "2d" && (
        <div
          onMouseDown={handlePan2DMouseDown}
          onMouseMove={handlePan2DMouseMove}
          onMouseUp={handlePan2DMouseUp}
          onMouseLeave={handlePan2DMouseUp}
          onWheel={handlePan2DWheel}
          className="w-full h-[520px] sm:h-[580px] md:h-[620px] cursor-grab active:cursor-grabbing relative select-none overflow-hidden bg-slate-950"
        >
          <svg viewBox="0 0 920 540" className="w-full h-full">
            <defs>
              <marker id="plan-arrow-x" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
              </marker>
              <marker id="plan-arrow-y" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
              </marker>
              <marker id="plan-arrow-u" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#f87171" />
              </marker>
              <marker id="plan-arrow-v" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
              </marker>
              <marker id="plan-arrow-w" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#60a5fa" />
              </marker>
            </defs>

            {/* Flat Cartesian Coordinate Grid */}
            {(() => {
              const originX = 460 + pan2D.x;
              const originY = 270 + pan2D.y;
              const scale = 80 * zoom2D;
              const to2D = (x: number, y: number) => ({ sx: originX + x * scale, sy: originY - y * scale });

              const origin = to2D(0, 0);
              const pU = to2D(planVectors.u[0], planVectors.u[1]);
              const pV = to2D(planVectors.v[0], planVectors.v[1]);
              const pW = to2D(planVectors.w[0], planVectors.w[1]);
              const pUV = to2D(planVectors.u[0] + planVectors.v[0], planVectors.u[1] + planVectors.v[1]);

              const ghost0 = to2D(0, 0);
              const ghost1 = to2D(1, 0);
              const ghost2 = to2D(1, 1);
              const ghost3 = to2D(0, 1);

              const ticks = [-8, -6, -4, -2, -1, 1, 2, 4, 6, 8];

              return (
                <g>
                  {/* Grid Lines */}
                  {showGrid && (
                    <g opacity="0.22" stroke="#00a890" strokeWidth="1">
                      {Array.from({ length: 35 }, (_, i) => i - 17).map((val) => {
                        const hStart = to2D(-30, val);
                        const hEnd = to2D(30, val);
                        const vStart = to2D(val, -30);
                        const vEnd = to2D(val, 30);
                        return (
                          <React.Fragment key={val}>
                            <line x1={hStart.sx} y1={hStart.sy} x2={hEnd.sx} y2={hEnd.sy} />
                            <line x1={vStart.sx} y1={vStart.sy} x2={vEnd.sx} y2={vEnd.sy} />
                          </React.Fragment>
                        );
                      })}
                    </g>
                  )}

                  {/* Axis Ticks & Labels */}
                  {showGrid && (
                    <g opacity="0.65" fill="#94a3b8" fontSize="12" fontFamily="monospace" textAnchor="middle">
                      {ticks.map((t) => {
                        const ptX = to2D(t, 0);
                        const ptY = to2D(0, t);
                        return (
                          <React.Fragment key={t}>
                            <text x={ptX.sx} y={origin.sy + 16} fontWeight="bold">{t}</text>
                            <text x={origin.sx - 15} y={ptY.sy + 4} fontWeight="bold">{t}</text>
                            <line x1={ptX.sx} y1={origin.sy - 4} x2={ptX.sx} y2={origin.sy + 4} stroke="#94a3b8" strokeWidth="1.5" />
                            <line x1={origin.sx - 4} y1={ptY.sy} x2={origin.sx + 4} y2={ptY.sy} stroke="#94a3b8" strokeWidth="1.5" />
                          </React.Fragment>
                        );
                      })}
                    </g>
                  )}

                  {/* Primary Coordinate Axes */}
                  {showAxes && (
                    <g opacity="0.9">
                      <line x1={origin.sx - 1600} y1={origin.sy} x2={origin.sx + 1600} y2={origin.sy} stroke="#ef4444" strokeWidth="2.5" markerEnd="url(#plan-arrow-x)" />
                      <line x1={origin.sx} y1={origin.sy + 1600} x2={origin.sx} y2={origin.sy - 1600} stroke="#10b981" strokeWidth="2.5" markerEnd="url(#plan-arrow-y)" />
                      <rect x={origin.sx + 380} y={origin.sy - 22} width="46" height="22" rx="5" fill="#0B1120" stroke="#ef4444" strokeWidth="1" />
                      <text x={origin.sx + 403} y={origin.sy - 7} fill="#ef4444" fontSize="13" fontFamily="monospace" fontWeight="bold" textAnchor="middle">+{planVectors.labelHoriz}</text>
                      <rect x={origin.sx + 8} y={origin.sy - 220} width="46" height="22" rx="5" fill="#0B1120" stroke="#10b981" strokeWidth="1" />
                      <text x={origin.sx + 31} y={origin.sy - 205} fill="#10b981" fontSize="13" fontFamily="monospace" fontWeight="bold" textAnchor="middle">+{planVectors.labelVert}</text>
                    </g>
                  )}

                  {/* Ghost 2D Unit Square */}
                  {showGhost && (
                    <g opacity="0.35" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" fill="rgba(56, 189, 248, 0.1)">
                      <polygon points={`${ghost0.sx},${ghost0.sy} ${ghost1.sx},${ghost1.sy} ${ghost2.sx},${ghost2.sy} ${ghost3.sx},${ghost3.sy}`} />
                      <text x={ghost2.sx + 6} y={ghost2.sy - 6} fill="#94a3b8" fontSize="11" fontFamily="monospace" fontWeight="bold">Unit Area (1.0)</text>
                    </g>
                  )}

                  {/* Transformed 2D Parallelogram */}
                  <g>
                    <polygon
                      points={`${origin.sx},${origin.sy} ${pU.sx},${pU.sy} ${pUV.sx},${pUV.sy} ${pV.sx},${pV.sy}`}
                      fill="rgba(0, 168, 144, 0.28)"
                      stroke="#00a890"
                      strokeWidth="3"
                    />
                    <g transform={`translate(${(origin.sx + pUV.sx) / 2}, ${(origin.sy + pUV.sy) / 2})`}>
                      <rect x="-80" y="-15" width="160" height="30" rx="8" fill="#090D16" stroke="#00a890" strokeWidth="2" opacity="0.95" />
                      <text x="0" y="5" fill="#5eead4" fontSize="13" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                        2D Area: |{Math.abs(planVectors.area2D).toFixed(2)}|
                      </text>
                    </g>
                  </g>

                  {/* Projected 2D Vectors with High-Contrast Badges */}
                  <g>
                    <line x1={origin.sx} y1={origin.sy} x2={pU.sx} y2={pU.sy} stroke="#f87171" strokeWidth="3.5" markerEnd="url(#plan-arrow-u)" />
                    <g transform={`translate(${pU.sx + 10}, ${pU.sy - 12})`}>
                      <rect x="-4" y="-12" width="138" height="22" rx="6" fill="#0B1120" stroke="#f87171" strokeWidth="1.5" opacity="0.95" />
                      <text x="5" y="3" fill="#fca5a5" fontSize="12" fontFamily="monospace" fontWeight="bold">
                        a₁ = ({planVectors.u[0].toFixed(1)}, {planVectors.u[1].toFixed(1)})
                      </text>
                    </g>

                    <line x1={origin.sx} y1={origin.sy} x2={pV.sx} y2={pV.sy} stroke="#34d399" strokeWidth="3.5" markerEnd="url(#plan-arrow-v)" />
                    <g transform={`translate(${pV.sx + 10}, ${pV.sy - 12})`}>
                      <rect x="-4" y="-12" width="138" height="22" rx="6" fill="#0B1120" stroke="#34d399" strokeWidth="1.5" opacity="0.95" />
                      <text x="5" y="3" fill="#6ee7b7" fontSize="12" fontFamily="monospace" fontWeight="bold">
                        a₂ = ({planVectors.v[0].toFixed(1)}, {planVectors.v[1].toFixed(1)})
                      </text>
                    </g>

                    {/* Vector a3 in 2D projection */}
                    <line x1={origin.sx} y1={origin.sy} x2={pW.sx} y2={pW.sy} stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="4 3" markerEnd="url(#plan-arrow-w)" opacity="0.9" />
                    <g transform={`translate(${pW.sx + 10}, ${pW.sy + 10})`}>
                      <rect x="-4" y="-12" width="138" height="22" rx="6" fill="#0B1120" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.95" />
                      <text x="5" y="3" fill="#93c5fd" fontSize="12" fontFamily="monospace" fontWeight="bold">
                        a₃ = ({planVectors.w[0].toFixed(1)}, {planVectors.w[1].toFixed(1)})
                      </text>
                    </g>

                    {/* Origin Dot */}
                    <circle cx={origin.sx} cy={origin.sy} r="6" fill="#f8fafc" stroke="#00a890" strokeWidth="2.5" />
                    <text x={origin.sx - 18} y={origin.sy + 22} fill="#f8fafc" fontSize="12" fontFamily="monospace" fontWeight="bold">(0,0)</text>
                  </g>
                </g>
              );
            })()}
          </svg>
        </div>
      )}

      {/* 2. WebGL Three.js Container (Active when viewDimension === "3d" and WebGL supported) */}
      <div
        ref={containerRef}
        className={
          viewDimension === "3d" && !useFallback
            ? "w-full h-[520px] sm:h-[580px] md:h-[620px] cursor-grab active:cursor-grabbing relative select-none"
            : "hidden"
        }
      />

      {/* 3. Resilient Interactive 3D Fallback Engine (Active when WebGL is disabled and viewDimension === "3d") */}
      {useFallback && viewDimension === "3d" && (
        <div
          onMouseDown={handleFallbackMouseDown}
          onMouseMove={handleFallbackMouseMove}
          onMouseUp={handleFallbackMouseUp}
          onMouseLeave={handleFallbackMouseUp}
          className="w-full h-[520px] sm:h-[580px] md:h-[620px] cursor-grab active:cursor-grabbing relative select-none overflow-hidden"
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
        {/* 2D / 3D Dimension Switcher */}
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-1 flex items-center gap-1 shadow-lg text-[11px] font-mono">
          <button
            type="button"
            onClick={() => handleSetDimension("3d")}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              viewDimension === "3d"
                ? "bg-[#00A890] text-white font-bold shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D View</span>
          </button>
          <button
            type="button"
            onClick={() => handleSetDimension("2d", "xy")}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              viewDimension === "2d"
                ? "bg-[#00A890] text-white font-bold shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Flat Plan View</span>
          </button>
        </div>

        {/* 2D Sub-Plane Selector (when in 2D mode) */}
        {viewDimension === "2d" && (
          <div className="bg-slate-900/90 backdrop-blur-md border border-teal-500/40 rounded-xl p-1 flex items-center gap-1 shadow-lg text-[10px] font-mono animate-in fade-in-50 duration-150">
            <button
              type="button"
              onClick={() => handleSetDimension("2d", "xy")}
              className={`px-2 py-0.5 rounded-md cursor-pointer transition-all ${
                planarPlane === "xy"
                  ? "bg-teal-500/25 text-teal-300 font-bold border border-teal-500/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              XY (Front)
            </button>
            <button
              type="button"
              onClick={() => handleSetDimension("2d", "xz")}
              className={`px-2 py-0.5 rounded-md cursor-pointer transition-all ${
                planarPlane === "xz"
                  ? "bg-teal-500/25 text-teal-300 font-bold border border-teal-500/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              XZ (Ground)
            </button>
            <button
              type="button"
              onClick={() => handleSetDimension("2d", "yz")}
              className={`px-2 py-0.5 rounded-md cursor-pointer transition-all ${
                planarPlane === "yz"
                  ? "bg-teal-500/25 text-teal-300 font-bold border border-teal-500/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              YZ (Side)
            </button>
          </div>
        )}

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
            Axes ({viewDimension === "2d" ? "2D" : "XYZ"})
          </button>
          <button
            type="button"
            onClick={() => setShowGhost(!showGhost)}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
              showGhost ? "bg-teal-500/20 text-teal-300 font-bold border border-teal-500/40" : "text-slate-400 hover:text-white"
            }`}
          >
            {viewDimension === "2d" ? "Unit Square" : "Ghost Cube"}
          </button>
        </div>

        {/* Dual Parallelepiped Overlay Selector (if matrixB present) */}
        {matrixB && mode === "comparison" && (
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-1 flex items-center gap-1 shadow-lg text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setActiveOverlay("both")}
              className={`px-2 py-1 rounded-lg cursor-pointer transition-all ${
                activeOverlay === "both" ? "bg-slate-800 text-white font-bold" : "text-slate-400"
              }`}
            >
              Overlay Both
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay("a")}
              className={`px-2 py-1 rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                activeOverlay === "a" ? "bg-teal-500/20 text-teal-300 font-bold border border-teal-500/40" : "text-slate-400"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-teal-400 inline-block" />
              <span>{labelA}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay("b")}
              className={`px-2 py-1 rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                activeOverlay === "b" ? "bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40" : "text-slate-400"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />
              <span>{labelB}</span>
            </button>
          </div>
        )}

        {useFallback && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 rounded-xl text-[10px] font-mono text-amber-300">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            <span>Hardware WebGL Disabled • 3D Fallback Active</span>
          </div>
        )}
      </div>

      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        {viewDimension === "2d" ? (
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-1 flex items-center gap-1 shadow-lg text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setZoom2D((z) => Math.min(3.5, z * 1.2))}
              title="Zoom In"
              className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5 text-teal-400" />
            </button>
            <button
              type="button"
              onClick={() => setZoom2D((z) => Math.max(0.4, z / 1.2))}
              title="Zoom Out"
              className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5 text-teal-400" />
            </button>
            <button
              type="button"
              onClick={handleReset2D}
              title="Center & Reset Pan"
              className="px-2.5 py-1 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer flex items-center gap-1 text-[11px]"
            >
              <Crosshair className="w-3.5 h-3.5 text-teal-400" />
              <span>Center</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleResetCamera}
            className="bg-slate-900/90 hover:bg-slate-800 backdrop-blur-md border border-slate-800 text-slate-300 hover:text-white rounded-xl px-2.5 py-1.5 text-[11px] font-mono transition-all shadow-lg flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-teal-400" />
            <span>Reset Camera</span>
          </button>
        )}
      </div>

      {/* Bottom Status Ribbon */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-10 pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-slate-300 flex items-center gap-2 pointer-events-auto shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
          {viewDimension === "2d" && (
            <span className="px-1.5 py-0.5 rounded-md bg-teal-500/20 text-teal-300 text-[10px] font-bold border border-teal-500/30">
              2D ({planarPlane.toUpperCase()})
            </span>
          )}
          <span>
            {subtitle
              ? subtitle
              : mode === "comparison" && matrixB
              ? `Dual Transformation Compare: ${labelA} (Cyan) vs ${labelB} (Rose)`
              : tProgress === 0
              ? "Space State: Standard Identity Lattice (Unit Cube)"
              : tProgress === 1
              ? `Space State: Transformed Parallelepiped (${labelA})`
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
