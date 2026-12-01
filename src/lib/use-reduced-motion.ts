"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/visual/state";

/** 動きを減らす設定(OS の prefers-reduced-motion と、画面のスイッチ data-motion)の変化を購読する */
function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"],
  });
  return () => {
    media.removeEventListener("change", onChange);
    observer.disconnect();
  };
}

/**
 * 動きを減らす設定か(設定が変わると描き直す)。描画中に動きの有無を決める部品(SVG の animateMotion など)で使う。
 * サーバー描画・水和の最初の描画は true(動かさない側に倒す。水和のあとで実際の設定に合わせる)。
 * 効果の中で一度だけ確かめればよいとき(FLIP など)は prefersReducedMotion() をそのまま使う。
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => true);
}
