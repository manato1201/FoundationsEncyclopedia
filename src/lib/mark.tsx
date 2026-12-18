// サイトのマーク(製図の図面枠 + 表題欄に「F」。琥珀・橙の線が表題欄の記入)。icon.svg と同じ図形を、ImageResponse(apple-icon・PWA・OGP)でも使う。
// 図形を変えるときは icon.svg も同じにする(DESIGN.md「アイコン」)。

export const MARK_COLORS = { tile: "#0b2240", ink: "#ecf5ff", accent: "#ffd27a" } as const;

/**
 * 32x32 の格子で描いたマーク。`rx` はタイルの角丸(図面なので既定は 0)。
 * `inset` は、全面を塗るアイコン(iOS・maskable)で、マークを内側へ縮める割合(0〜0.3)。
 */
export function MarkSvg({
  size,
  rx = 0,
  inset = 0,
  colors = MARK_COLORS,
}: {
  size: number;
  rx?: number;
  inset?: number;
  colors?: { tile: string; ink: string; accent: string };
}) {
  const s = 1 - inset * 2;
  const t = 16 * (1 - s);
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx={rx} fill={colors.tile} />
      <g transform={`translate(${t} ${t}) scale(${s})`}>
        <rect x="2.5" y="2.5" width="27" height="27" fill="none" stroke={colors.ink} strokeWidth="1.2" />
        <path d="M20.5 2.5v27M20.5 11.5h9M20.5 20.5h9" fill="none" stroke={colors.ink} strokeWidth="1.2" />
        <path d="M8.5 23.5v-13h8M8.5 16.5h6" fill="none" stroke={colors.ink} strokeWidth="2.2" strokeLinecap="square" />
        <path d="M23 7h4M23 16h4M23 25.5h4" fill="none" stroke={colors.accent} strokeWidth="1.2" />
      </g>
    </svg>
  );
}
