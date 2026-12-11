---
name: "検証用: bars(量の棒)"
category: IT知識
subcategory: "データ構造・計算量"
summary: "bars 型の動作確認用。エラー 0 件であること。"
expectErrors: []
operationSteps:
  - label: "要素が 10 個のときの比較回数を数える"
  - label: "要素を 100 個に増やす"
  - label: "二分探索と比べる"
visual:
  kind: bars
  question: "要素が増えると、比較の回数はどう増える?"
  max: 100
  unit: "回"
  scaleLabel: "比較の回数"
  bars:
    - { id: linear, label: "線形探索" }
    - { id: binary, label: "二分探索" }
  steps:
    - values: { linear: 10, binary: 4 }
      focus: [linear]
      verdict: "10 個なら線形探索でも最大 10 回"
    - values: { linear: 100, binary: 7 }
      focus: [linear]
      verdict: "100 個では線形探索だけが 10 倍になる"
    - focus: [binary]
      verdict: "○ 二分探索は要素が 10 倍でも数回しか増えない"
  summary: "目盛り(max)は全段で固定なので、増え方の差が棒の長さの差として読める。"
---

検証用のフィクスチャ(章ではない)。開発時だけ `/dev/visuals` で表示する。
