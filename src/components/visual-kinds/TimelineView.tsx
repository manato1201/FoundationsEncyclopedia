import type { Interp, TimelineSpec } from "@/lib/visual/schema";
import { curvePoints, timelineState } from "@/lib/visual/state";
import styles from "./TimelineView.module.css";

type TimelineViewProps = { spec: TimelineSpec; step: number; still?: boolean };
type Span = NonNullable<TimelineSpec["spans"]>[number];
type TimelineEvent = NonNullable<TimelineSpec["events"]>[number];

const W = 600;
const MIN_LABEL_W = 116;
const PAD_R = 22;
const AXIS_H = 34;
const ROW_H = 60;
const CURVE_H = 104;
const MARK_H = 30;

const INTERP_LABEL: Record<Interp, string> = {
  linear: "線形",
  step: "一定(ステップ)",
  ease: "ゆっくり出入り",
};

/** 文字の幅の見積もり(全角 = 文字の大きさ、半角 = 0.62 倍) */
function textWidth(text: string, size: number): number {
  let width = 0;
  for (const char of text) width += (char.codePointAt(0) ?? 0) > 0x2e7f ? size : size * 0.62;
  return width;
}

/** 区間の帯(模様の塗り+凡例の線種の枠)と名前。top・h は帯の縦の位置 */
function SpanBar({
  span,
  x,
  top,
  h,
  labelY,
  focused,
}: {
  span: Span;
  x: (t: number) => number;
  top: number;
  h: number;
  labelY: number;
  focused: boolean;
}) {
  return (
    <g
      data-tone={span.tone ?? "amber"}
      className={styles.span}
      data-focus={focused ? "" : undefined}
    >
      <rect x={x(span.from)} y={top} width={x(span.to) - x(span.from)} height={h} />
      <text x={x(span.from) + 4} y={labelY}>
        {span.label}
      </text>
    </g>
  );
}

/** イベントの縦の破線と名前(y1〜y2 が線の範囲) */
function EventMark({
  event,
  x,
  y1,
  y2,
  labelY,
  flag,
  focused,
}: {
  event: TimelineEvent;
  x: (t: number) => number;
  y1: number;
  y2: number;
  labelY: number;
  /** トラックに属さないイベントは名前の前に旗(⚑)を付ける */
  flag: boolean;
  focused: boolean;
}) {
  return (
    <g className={styles.event} data-focus={focused ? "" : undefined}>
      <line x1={x(event.t)} x2={x(event.t)} y1={y1} y2={y2} />
      <text x={x(event.t) + 4} y={labelY}>
        {flag ? `⚑ ${event.label}` : event.label}
      </text>
    </g>
  );
}

/**
 * timeline: 上に時間の目盛り、トラックの行にキーフレーム(◆)、カーブのあるトラックは値の線、
 * 区間(spans)は帯、イベント(events)は旗、再生位置は縦線。
 * カーブは書いたキーと補間(linear / step / ease)だけから描く(値の推移を作らない)。線は必ずキーの ◆ を通る。
 */
export function TimelineView({ spec, step }: TimelineViewProps) {
  const { keys, interp, revealed, playhead, focus } = timelineState(spec, step);
  const tick = spec.tick ?? spec.duration / 4;
  // 行の名前が長い図は、名前の欄を広げる
  const LABEL_W = Math.min(
    190,
    Math.max(MIN_LABEL_W, ...spec.tracks.map((track) => textWidth(track.label, 12) + 16)),
  );
  const x = (t: number) =>
    LABEL_W + ((W - LABEL_W - PAD_R) * t) / spec.duration;
  const visible = (m: { id: string; hidden?: boolean }) =>
    !m.hidden || revealed.has(m.id);
  const spans = (spec.spans ?? []).filter(visible);
  const events = (spec.events ?? []).filter(visible);
  const hasFree = [...(spec.events ?? []), ...(spec.spans ?? [])].some(
    (m) => !m.track,
  );

  const rows: { track: TimelineSpec["tracks"][number]; top: number; h: number }[] = [];
  let markTop = AXIS_H;
  for (const track of spec.tracks) {
    const h = track.curve ? CURVE_H : ROW_H;
    rows.push({ track, top: markTop, h });
    markTop += h;
  }
  const H = markTop + (hasFree ? MARK_H : 0) + 10;

  const ticks: number[] = [];
  for (let t = 0; t <= spec.duration + 1e-9; t += tick)
    ticks.push(Math.round(t * 1000) / 1000);

  return (
    <div className={styles.scroll}>
      <svg
        className={styles.root}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={spec.question}
      >
        {/* 目盛り */}
        <text className={styles.unit} x={LABEL_W - 8} y={16}>
          {spec.unit ?? ""}
        </text>
        {ticks.map((t) => (
          <g key={t}>
            <line
              className={styles.grid}
              x1={x(t)}
              x2={x(t)}
              y1={AXIS_H - 8}
              y2={H - 6}
            />
            <text className={styles.tickLabel} x={x(t)} y={16}>
              {t}
            </text>
          </g>
        ))}
        <line
          className={styles.axis}
          x1={LABEL_W}
          x2={W - PAD_R}
          y1={AXIS_H - 8}
          y2={AXIS_H - 8}
        />

        {rows.map(({ track, top, h }) => {
          const list = keys[track.id] ?? [];
          const mode = interp[track.id] ?? "linear";
          const mid = top + h / 2;
          const range = track.range ?? [0, 1];
          const yv = (v: number) =>
            top + h - 12 - ((h - 24) * (v - range[0])) / (range[1] - range[0]);
          /** カーブのない行: 上半分にキー(◆+右に名前)、下半分に区間の帯 */
          const keyY = (v: number | undefined) =>
            track.curve && v !== undefined ? yv(v) : top + 17;
          const path = track.curve
            ? curvePoints(list, mode)
                .map(([t, v]) => `${x(t).toFixed(1)},${yv(v).toFixed(1)}`)
                .join(" ")
            : "";
          return (
            <g
              key={track.id}
              className={styles.track}
              data-tone={track.tone ?? "blue"}
              data-focus={focus.has(track.id) ? "" : undefined}
            >
              <rect
                className={styles.rowBg}
                x={LABEL_W}
                y={top + 3}
                width={W - LABEL_W - PAD_R}
                height={h - 6}
              />
              <text className={styles.trackLabel} x={LABEL_W - 8} y={mid + 4}>
                {track.label}
              </text>
              {track.curve ? (
                <>
                  <text
                    className={styles.rangeLabel}
                    x={LABEL_W - 8}
                    y={top + 14}
                  >
                    {range[1]}
                  </text>
                  <text
                    className={styles.rangeLabel}
                    x={LABEL_W - 8}
                    y={top + h - 6}
                  >
                    {range[0]}
                  </text>
                  {path ? (
                    <polyline className={styles.curve} points={path} />
                  ) : null}
                  {list.length > 1 ? (
                    <text
                      className={styles.interp}
                      x={W - PAD_R - 4}
                      y={top + h - 8}
                    >
                      {INTERP_LABEL[mode]}
                    </text>
                  ) : null}
                </>
              ) : null}
              {spans
                .filter((s) => s.track === track.id)
                .map((s) => (
                  <SpanBar
                    key={s.id}
                    span={s}
                    x={x}
                    top={track.curve ? top + 6 : top + 30}
                    h={track.curve ? h - 12 : h - 36}
                    labelY={track.curve ? top + 18 : top + 46}
                    focused={focus.has(s.id)}
                  />
                ))}
              {list.map((key) => (
                <g
                  key={`${key.t}`}
                  className={styles.key}
                  transform={`translate(${x(key.t)} ${keyY(key.v)})`}
                >
                  <rect
                    x={-6}
                    y={-6}
                    width={12}
                    height={12}
                    transform="rotate(45)"
                  />
                  {key.label ? (
                    <text
                      // 左右の端のキーは、目盛りや再生位置の線に重ならないように内側へ寄せる
                      x={track.curve ? (x(key.t) - LABEL_W < 24 ? 7 : W - PAD_R - x(key.t) < 24 ? -7 : 0) : 10}
                      y={track.curve ? -11 : 4}
                      className={styles.keyLabel}
                      textAnchor={
                        !track.curve || x(key.t) - LABEL_W < 24 ? "start" : W - PAD_R - x(key.t) < 24 ? "end" : "middle"
                      }
                    >
                      {key.label}
                    </text>
                  ) : null}
                </g>
              ))}
              {events
                .filter((e) => e.track === track.id)
                .map((e) => (
                  <EventMark
                    key={e.id}
                    event={e}
                    x={x}
                    y1={top + 4}
                    y2={top + h - 4}
                    labelY={top + 17}
                    flag={false}
                    focused={focus.has(e.id)}
                  />
                ))}
            </g>
          );
        })}

        {hasFree ? (
          <g>
            {spans
              .filter((s) => !s.track)
              .map((s) => (
                <SpanBar
                  key={s.id}
                  span={s}
                  x={x}
                  top={markTop + 4}
                  h={MARK_H - 8}
                  labelY={markTop + 19}
                  focused={focus.has(s.id)}
                />
              ))}
            {events
              .filter((e) => !e.track)
              .map((e) => (
                <EventMark
                  key={e.id}
                  event={e}
                  x={x}
                  y1={AXIS_H - 8}
                  y2={markTop + MARK_H - 4}
                  labelY={markTop + 19}
                  flag
                  focused={focus.has(e.id)}
                />
              ))}
          </g>
        ) : null}

        {playhead !== undefined ? (
          <g
            className={styles.playhead}
            transform={`translate(${x(playhead)} 0)`}
          >
            <line x1={0} x2={0} y1={AXIS_H - 14} y2={H - 6} />
            <rect x={-16} y={AXIS_H - 30} width={32} height={15} />
            <text y={AXIS_H - 19}>{playhead}</text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}
