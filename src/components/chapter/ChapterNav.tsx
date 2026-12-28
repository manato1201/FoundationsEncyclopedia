"use client";

import Link from "next/link";
import { ListLink, useNeighborKeys, useNeighbors, type Neighbor, type Neighbors } from "@/components/nav/BackBar";
import { Icon } from "@/components/icons/Icon";
import { toggleFavorite, useFavorites } from "@/lib/favorites-store";
import styles from "./ChapterDetail.module.css";

/** 全章をカテゴリ順に並べたときの前後と位置(1 始まり) */
export type WholeOrder = Omit<Neighbors, "listLabel">;

type ChapterNavProps = {
  id: string;
  name: string;
  whole: WholeOrder;
};

/** 入力中・タブ列・スライダーなど、矢印キーを自分で使う所では章を移らない */
function ownsArrowKeys(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.closest("input, textarea, select")) return true;
  return target.closest('[role="tablist"], [role="group"], [role="slider"], [role="radiogroup"], [aria-keyshortcuts]') !== null;
}

const hrefOf = (id: string): string => `/foundations/${id}`;
const pickSide = (event: KeyboardEvent): "previous" | "next" | null => {
  if (event.shiftKey || ownsArrowKeys(event.target)) return null;
  return event.key === "ArrowLeft" ? "previous" : event.key === "ArrowRight" ? "next" : null;
};

function StepButton({ side, target }: { side: "previous" | "next"; target: Neighbor | null }) {
  const icon = <Icon name={side === "previous" ? "step-back" : "step-forward"} size={16} />;
  const word = side === "previous" ? "前の章" : "次の章";
  return target ? (
    <Link
      href={hrefOf(target.id)}
      replace
      className={styles.navButton}
      aria-label={`${word}: ${target.name}(${side === "previous" ? "←" : "→"})`}
      title={`${word}: ${target.name}`}
    >
      {icon}
    </Link>
  ) : (
    <span className={`${styles.navButton} ${styles.navButtonOff}`} role="link" aria-disabled="true" aria-label={`${word}はありません`}>
      {icon}
    </span>
  );
}

/** 本文の下の「前の章・次の章」(名前つき)。並びは ChapterNav と同じ */
export function ChapterPager({
  id,
  whole,
  classNames,
}: {
  id: string;
  whole: WholeOrder;
  classNames: { pager: string; link: string; next: string };
}) {
  const { previous, next, listLabel } = useNeighbors("/", id, whole);
  return (
    <nav className={classNames.pager} aria-label={`前後の章(${listLabel ?? "カテゴリ順"})`}>
      {previous ? (
        <Link href={hrefOf(previous.id)} replace className={classNames.link}>
          <Icon name="arrow-left" size={14} />
          <span>{previous.name}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={hrefOf(next.id)} replace className={`${classNames.link} ${classNames.next}`}>
          <span>{next.name}</span>
          <Icon name="arrow-right" size={14} />
        </Link>
      ) : null}
    </nav>
  );
}

/**
 * 詳細画面の ITEM パネルの操作列(シェーダー・3Dモーション図鑑と同じ並び): 前の章 · n / N · 次の章 …… お気に入り · 一覧へ。
 * 前後はカテゴリ順(カタログの並び)で全章をたどり、端では反対の端へ回る。← / → キーでも移れる。
 * 絞り込んだ一覧から開いたときは、その一覧の並びをたどる。移っても履歴は増えず、「戻る」で一覧へ戻れる。
 */
export function ChapterNav({ id, name, whole }: ChapterNavProps) {
  const neighbors = useNeighbors("/", id, whole);
  const { index, total, listLabel } = neighbors;
  useNeighborKeys(neighbors, hrefOf, pickSide);
  const favorites = useFavorites();
  const isFavorite = favorites.has(id);

  return (
    <nav className={styles.nav} aria-label="章の移動">
      <StepButton side="previous" target={neighbors.previous} />
      <span className={styles.navPos} data-tabular aria-label={`${listLabel ?? "カテゴリ順"}で ${total} 章中 ${index} 番目`}>
        {index} / {total}
      </span>
      <StepButton side="next" target={neighbors.next} />
      <span className={styles.navGrow}>{listLabel}</span>
      <button
        type="button"
        className={`${styles.navButton} ${isFavorite ? styles.navButtonOn : ""}`}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `お気に入りから外す: ${name}` : `お気に入りに入れる: ${name}`}
        title={isFavorite ? "お気に入りから外す" : "お気に入りに入れる"}
        onClick={() => toggleFavorite(id)}
      >
        <Icon name="star" size={16} fill={isFavorite ? "currentColor" : "none"} />
      </button>
      <ListLink listPath="/" href="/" className={`${styles.navButton} ${styles.navBack}`} aria-label="一覧へ戻る" title="一覧へ戻る">
        <Icon name="close" size={16} />
        <span className={styles.navBackText}>一覧へ</span>
      </ListLink>
    </nav>
  );
}
