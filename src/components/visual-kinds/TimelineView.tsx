import type { TimelineSpec } from "@/lib/visual/schema";
import { interpolate, timelineState } from "@/lib/visual/state";
import styles from "./TimelineView.module.css";

type TimelineViewProps = { spec: TimelineSpec; step: number; still?: boolean };

const W = 600;
const LABEL_W = 116;
const PAD_R = 22;
const AXIS_H = 34;
const ROW_H = 60;
const CURVE_H = 104;
const MARK_H = 30;

/**
 * timeline: 上に時間の目盛り、トラックの行にキーフレーム(◆)、カーブのあるトラックは値の線、
 * 区間(spans)は帯、イベント(events)は旗、再生位置は縦線。
 * カーブは書いたキーと補間(linear / step / ease)だけから描く(値の推移を作らない)。
 */
export function TimelineView({ spec, step }: TimelineViewProps) {
  const { keys, interp, revealed, playhead, focus } = timelineState(spec, step);
  const tick = spec.tick ?? spec.duration / 4;
  const x = (t: number) =>
    LABEL_W + ((W - LABEL_W - PAD_R) * t) / spec.duration;
  const free = [...(spec.events ?? []), ...(spec.spans ?? [])].filter(
    (m) => !m.track,
  );
  const markRow = free.length > 0 ? MARK_H : 0;

  const rows = spec.tracks.reduce<
    { track: TimelineSpec["tracks"][number]; top: number; h: number }[]
  >((acc, track) => {
    const top =
      acc.length > 0 ? acc[acc.length - 1].top + acc[acc.length - 1].h : AXIS_H;
    acc.push({ track, top, h: track.curve ? CURVE_H : ROW_H });
    return acc;
  }, []);
  const y =
    rows.length > 0
      ? rows[rows.length - 1].top + rows[rows.length - 1].h
      : AXIS_H;
  const markTop = y;
  const H = y + markRow + 10;
  const visible = (m: { id: string; hidden?: boolean }) =>
    !m.hidden || revealed.has(m.id);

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
          let path = "";
          if (track.curve && list.length > 0) {
            const t0 = list[0].t;
            const t1 = list[list.length - 1].t;
            const pts: string[] = [];
            const n = 60;
            for (let i = 0; i <= n; i += 1) {
              const t = t0 + ((t1 - t0) * i) / n;
              const v = interpolate(list, t, mode);
              if (v !== undefined)
                pts.push(`${x(t).toFixed(1)},${yv(v).toFixed(1)}`);
            }
            if (t1 === t0) pts.push(`${x(t0)},${keyY(list[0].v)}`);
            path = pts.join(" ");
          }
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
                      {mode === "linear"
                        ? "線形"
                        : mode === "step"
                          ? "一定(ステップ)"
                          : "ゆっくり出入り"}
                    </text>
                  ) : null}
                </>
              ) : null}
              {(spec.spans ?? [])
                .filter((s) => s.track === track.id && visible(s))
                .map((s) => (
                  <g
                    key={s.id}
                    data-tone={s.tone ?? "amber"}
                    className={styles.span}
                    data-focus={focus.has(s.id) ? "" : undefined}
                  >
                    <rect
                      x={x(s.from)}
                      y={track.curve ? top + 6 : top + 30}
                      width={x(s.to) - x(s.from)}
                      height={track.curve ? h - 12 : h - 36}
                    />
                    <text
                      x={x(s.from) + 4}
                      y={track.curve ? top + 18 : top + 46}
                    >
                      {s.label}
                    </text>
                  </g>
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
                      x={track.curve ? 0 : 10}
                      y={track.curve ? -11 : 4}
                      className={styles.keyLabel}
                      textAnchor={track.curve ? "middle" : "start"}
                    >
                      {key.label}
                    </text>
                  ) : null}
                </g>
              ))}
              {(spec.events ?? [])
                .filter((e) => e.track === track.id && visible(e))
                .map((e) => (
                  <g
                    key={e.id}
                    className={styles.event}
                    data-focus={focus.has(e.id) ? "" : undefined}
                  >
                    <line
                      x1={x(e.t)}
                      x2={x(e.t)}
                      y1={top + 4}
                      y2={top + h - 4}
                    />
                    <text x={x(e.t) + 4} y={top + 17}>
                      {e.label}
                    </text>
                  </g>
                ))}
            </g>
          );
        })}

        {free.length > 0 ? (
          <g>
            {(spec.spans ?? [])
              .filter((s) => !s.track && visible(s))
              .map((s) => (
                <g
                  key={s.id}
                  data-tone={s.tone ?? "amber"}
                  className={styles.span}
                  data-focus={focus.has(s.id) ? "" : undefined}
                >
                  <rect
                    x={x(s.from)}
                    y={markTop + 4}
                    width={x(s.to) - x(s.from)}
                    height={MARK_H - 8}
                  />
                  <text x={x(s.from) + 4} y={markTop + 19}>
                    {s.label}
                  </text>
                </g>
              ))}
            {(spec.events ?? [])
              .filter((e) => !e.track && visible(e))
              .map((e) => (
                <g
                  key={e.id}
                  className={styles.event}
                  data-focus={focus.has(e.id) ? "" : undefined}
                >
                  <line
                    x1={x(e.t)}
                    x2={x(e.t)}
                    y1={AXIS_H - 8}
                    y2={markTop + MARK_H - 4}
                  />
                  <text x={x(e.t) + 4} y={markTop + 19}>
                    ⚑ {e.label}
                  </text>
                </g>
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
