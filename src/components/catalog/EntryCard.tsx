"use client";

import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import styles from "./EntryCard.module.css";
import { MasteryBadgeChip } from "@/components/badge/MasteryBadgeChip";
import { AnimatedBadge } from "@/components/badge/AnimatedBadge";
import { StepPreview } from "@/components/visual/StepPreview";
import { VisualThumb } from "@/components/visual-frame/VisualThumb";
import { usableVisual } from "@/lib/visual/schema";
import { useInView } from "@/lib/use-in-view";
import { isAnimated } from "@/lib/is-animated";
import type { FoundationsMeta } from "@/lib/content/foundations";

export type EntryView = "grid" | "list";

type EntryCardProps = {
  entry: FoundationsMeta;
  view: EntryView;
  showCategory?: boolean;
  style?: CSSProperties;
  /** 出現演出(1 回きり)をかけるか */
  enter?: boolean;
  /** 検索語。名前と一言の中の一致した語を強調する */
  query?: string;
  /** 「まずはここから」の読む順(1 から)。あると、図の左上に番号の丸を付ける */
  order?: number;
};

/** 検索語(空白区切りの AND)に一致した部分を <mark> で囲む。一致が無ければ元の文字列のまま。 */
function highlight(text: string, query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return text;
  const lower = text.toLowerCase();
  const ranges: [number, number][] = [];
  for (const term of terms) {
    let from = 0;
    for (;;) {
      const at = lower.indexOf(term, from);
      if (at < 0) break;
      ranges.push([at, at + term.length]);
      from = at + term.length;
    }
  }
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  const out: React.ReactNode[] = [];
  let pos = 0;
  merged.forEach(([a, b], i) => {
    if (a > pos) out.push(<Fragment key={`t${i}`}>{text.slice(pos, a)}</Fragment>);
    out.push(<mark key={`m${i}`} className={styles.hit}>{text.slice(a, b)}</mark>);
    pos = b;
  });
  if (pos < text.length) out.push(<Fragment key="end">{text.slice(pos)}</Fragment>);
  return out;
}

/**
 * 一覧の 1 件。グリッド表示は「プレビュー枠 → 名前 → 一言 → 習得バッジ・アニメ対応の印」のカード。
 * プレビュー(StepPreview)は、画面(上下 240px)に入っている間だけマウントする。1000 件を一度に描かない。
 * 枠の高さは固定なので、マウント/アンマウントでレイアウトは動かない。
 * 静止している間は最初の段階が点灯し、カードのホバー/フォーカス(または「プレビューを動かす」ON)でループ再生する。
 * 図(frontmatter の visual)のある章は、StepPreview の代わりに図の最後の段の縮小静止コマ(VisualThumb)を出す。
 * 動きを減らす設定では StepPreview 側が再生しない。リスト表示はプレビューを出さない(密度を優先)。
 */
export function EntryCard({ entry, view, showCategory = false, style, enter = false, query = "", order }: EntryCardProps) {
  const [mediaRef, inView] = useInView<HTMLDivElement>();
  const isGrid = view === "grid";
  const animated = isAnimated(entry);
  // 図(visual)のある章は最後の段の縮小コマ、ない章は手順の縮小(StepPreview)
  const visual = isGrid ? usableVisual(entry.visual, entry.operationSteps?.length ?? 0) : undefined;
  return (
    <li
      className={`${styles.card} ${isGrid ? styles.grid : styles.list} ${enter ? styles.enter : ""}`}
      style={style}
      data-step-preview-host
    >
      {isGrid ? (
        <div ref={mediaRef} className={styles.media}>
          {inView ? (
            visual ? (
              <VisualThumb spec={visual} />
            ) : (
              <StepPreview steps={entry.operationSteps} bespoke={entry.hasVisualizer} variant="tile" />
            )
          ) : null}
          {order !== undefined ? (
            <span className={`${styles.order} bp-balloon`} data-tabular aria-label={`${order}番目`}>
              {String(order).padStart(2, "0")}
            </span>
          ) : null}
        </div>
      ) : null}
      <div className={styles.body}>
        <h3 className={styles.name}>
          <Link href={`/foundations/${entry.id}`} className={styles.link}>
            {highlight(entry.name, query)}
          </Link>
        </h3>
        <p className={styles.summary}>{highlight(entry.summary, query)}</p>
        <div className={styles.meta}>
          {showCategory ? (
            <span className={styles.category}>
              {entry.category} ・ {entry.subcategory}
            </span>
          ) : null}
          {entry.masteryBadge ? <MasteryBadgeChip badge={entry.masteryBadge} /> : null}
          {animated ? <AnimatedBadge /> : null}
        </div>
      </div>
    </li>
  );
}
