"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { MeshSpec, Tone } from "@/lib/visual/schema";
import { meshEdgeKey, meshEdges } from "@/lib/visual/schema";
import { legendMap, meshState } from "@/lib/visual/state";
import styles from "./MeshView.module.css";

type Mesh3DProps = {
  spec: MeshSpec;
  step: number;
  /** WebGL が使えない・初期化に失敗したとき(呼び出し側が SVG に戻す) */
  onFail: () => void;
};

/** CSS の色(製図のトークン)を three の色にする */
function cssColor(
  element: HTMLElement,
  name: string,
  fallback: string,
): THREE.Color {
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  try {
    return new THREE.Color(value || fallback);
  } catch {
    return new THREE.Color(fallback);
  }
}

/**
 * mesh の 3D(view: 3d)。同じ verts・faces・steps から、面(平らな陰影)・辺・頂点を three.js で描く。
 * - ドラッグで回転・ホイールで拡大縮小(OrbitControls)。描画は「段が変わった・視点が動いた・テーマが変わった」ときだけ(常時のループなし)。
 * - 選択は琥珀(選んだ面は輪郭の辺も)、凡例の状態はそのトーンの色。地の色は製図の面(--vz-panel)に合わせる。
 * - アンマウントでジオメトリ・素材・レンダラーを解放する。
 * - WebGL が作れない・途中で失われた(GPU のリセット・コンテキストの上限)ときは onFail で SVG に戻す。
 */
export function Mesh3D({ spec, step, onFail }: Mesh3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ setStep: (step: number) => void } | null>(null);

  useEffect(() => {
    apiRef.current?.setStep(step);
  }, [step]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      onFail();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.appendChild(renderer.domElement);
    // 途中でコンテキストが失われると、キャンバスは黒いまま描けなくなる
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onFail();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 44 / 30, 0.01, 1000);
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(3, 5, 4);
    scene.add(ambient, sun);

    // 全段の頂点の範囲から、視点の距離と中心を決める
    const box = new THREE.Box3();
    for (let i = 0; i < spec.steps.length; i += 1) {
      Object.values(meshState(spec, i).verts).forEach((p) =>
        box.expandByPoint(new THREE.Vector3(...p)),
      );
    }
    const center = box.getCenter(new THREE.Vector3());
    const radius = Math.max(box.getSize(new THREE.Vector3()).length() / 2, 0.5);
    camera.position
      .copy(center)
      .add(
        new THREE.Vector3(1.15, 0.5, 1.5).normalize().multiplyScalar(radius * 3.4),
      );
    camera.lookAt(center);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(center);
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.update();

    let group = new THREE.Group();
    scene.add(group);
    let current = step;

    const dispose = (g: THREE.Group) => {
      g.traverse((object) => {
        const o = object as THREE.Mesh;
        o.geometry?.dispose();
        const material = o.material as
          THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
    };

    const render = () => renderer.render(scene, camera);

    const build = () => {
      scene.remove(group);
      dispose(group);
      group = new THREE.Group();
      const s = meshState(spec, current);
      const legend = legendMap(spec);
      const panel = cssColor(host, "--vz-panel", "#0a2340");
      const text = cssColor(host, "--color-text", "#e8f0ff");
      const amber = cssColor(host, "--vz-amber-ink", "#ffd27a");
      const tone = (t: Tone) => cssColor(host, `--vz-${t}-ink`, "#8fd0ff");
      const base = panel.clone().lerp(text, 0.28);

      // 面(扇形に三角形へ分割。面ごとに色)
      const positions: number[] = [];
      const colors: number[] = [];
      const selFaces = new Set(s.select.faces);
      for (const [id, list] of Object.entries(s.faces)) {
        const pts = list.map((v) => s.verts[v]).filter(Boolean);
        if (pts.length < 3) continue;
        const entry = s.state[id] ? legend.get(s.state[id]) : undefined;
        const color = selFaces.has(id)
          ? panel.clone().lerp(amber, 0.85)
          : entry
            ? panel.clone().lerp(tone(entry.tone), 0.65)
            : base;
        for (let i = 1; i < pts.length - 1; i += 1) {
          for (const p of [pts[0], pts[i], pts[i + 1]]) {
            positions.push(...p);
            colors.push(color.r, color.g, color.b);
          }
        }
      }
      if (positions.length > 0) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(positions, 3),
        );
        geometry.setAttribute(
          "color",
          new THREE.Float32BufferAttribute(colors, 3),
        );
        geometry.computeVertexNormals();
        const material = new THREE.MeshStandardMaterial({
          vertexColors: true,
          flatShading: true,
          side: THREE.DoubleSide,
          roughness: 0.85,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        });
        group.add(new THREE.Mesh(geometry, material));
      }

      // 辺(選択は琥珀の太線の代わりに別の色の線で描く)
      const line = (pairs: [string, string][], color: THREE.Color) => {
        const pts: number[] = [];
        for (const [a, b] of pairs)
          if (s.verts[a] && s.verts[b]) pts.push(...s.verts[a], ...s.verts[b]);
        if (pts.length === 0) return;
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(pts, 3),
        );
        group.add(
          new THREE.LineSegments(
            geometry,
            new THREE.LineBasicMaterial({ color }),
          ),
        );
      };
      const edges = meshEdges(s.faces, spec.lines ?? []);
      line(
        edges.filter(([a, b]) => !s.selEdges.has(meshEdgeKey(a, b))),
        text,
      );
      line(
        edges.filter(([a, b]) => s.selEdges.has(meshEdgeKey(a, b))),
        amber,
      );

      // 頂点
      const point = (ids: string[], color: THREE.Color, size: number) => {
        const pts: number[] = [];
        for (const id of ids) if (s.verts[id]) pts.push(...s.verts[id]);
        if (pts.length === 0) return;
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(pts, 3),
        );
        group.add(
          new THREE.Points(
            geometry,
            new THREE.PointsMaterial({ color, size, sizeAttenuation: false }),
          ),
        );
      };
      const selVerts = new Set(s.select.verts);
      point(
        Object.keys(s.verts).filter((id) => !selVerts.has(id)),
        text,
        5,
      );
      point([...selVerts], amber, 9);

      scene.add(group);
      render();
    };

    const resize = () => {
      const width = host.clientWidth || 440;
      const height = host.clientHeight || 300;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    build();
    resize();
    controls.addEventListener("change", render);
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const themeObserver = new MutationObserver(build);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    apiRef.current = {
      setStep: (next) => {
        current = next;
        build();
      },
    };

    return () => {
      apiRef.current = null;
      // 後片付けの forceContextLoss で onFail が呼ばれないよう、先に外す
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      observer.disconnect();
      themeObserver.disconnect();
      controls.removeEventListener("change", render);
      controls.dispose();
      scene.remove(group);
      dispose(group);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    // spec が変わったら作り直す(段の変化は setStep で伝える)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec]);

  return (
    <div className={styles.wrap}>
      <div
        ref={hostRef}
        className={styles.stage3d}
        role="img"
        aria-label={`${spec.question}(3D。ドラッグで回転・ホイールで拡大縮小)`}
      >
        <span className={styles.hint} aria-hidden="true">
          ドラッグで回転・ホイールで拡大縮小
        </span>
      </div>
    </div>
  );
}
