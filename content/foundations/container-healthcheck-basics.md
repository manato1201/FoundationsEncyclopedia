---
name: "コンテナのヘルスチェック(livenessとreadiness)"
category: IT知識
subcategory: コンテナ・仮想化
summary: "コンテナが生きているかと、要求を受けてよい状態かを分けて確かめる仕組み。失敗したときの扱いが異なる。"
operationSteps:
  - label: "起動直後はまだ準備ができていない"
    note: "プロセスは動いているが、受け付けはできない"
  - label: "readinessが通ると要求が流れる"
    note: "受けてよい状態になってから振り分け先に入る"
  - label: "処理が固まってlivenessが失敗する"
    note: "生きているかの確認に答えられなくなる"
  - label: "コンテナが再起動される"
    note: "livenessの失敗は再起動の合図"
  - label: "readinessが再び通って復帰する"
    note: "準備が整うまで要求は流れない"
visual:
  kind: zones
  question: "生きていることと、受けてよいことは同じか?"
  legend:
    - { key: req, label: "利用者の要求", tone: blue, mark: "要" }
    - { key: ok, label: "確認OK", tone: green, mark: "○" }
    - { key: ng, label: "確認NG", tone: pink, mark: "×" }
    - { key: act, label: "基盤の対処", tone: amber, mark: "対" }
  zones:
    - { id: user, label: "利用者", note: "要求を送る" }
    - { id: app, label: "コンテナ", note: "要求を受ける" }
    - { id: platform, label: "基盤", note: "確認と再起動" }
  arrows: false
  items:
    - { id: req, label: "要求" }
    - { id: rbad, label: "R × まだ準備中" }
    - { id: rok, label: "R ○ 受けてよい" }
    - { id: lbad, label: "L × 応答なし・固まった" }
    - { id: restart, label: "再起動 ↻" }
  steps:
    - short: "準備中"
      place: { req: user, rbad: app }
      state: { req: req, rbad: ng }
      highlight: [rbad]
      verdict: "R(readiness)が×の間、要求はコンテナへ流れない"
    - short: "受け付け開始"
      place: { rbad: null, rok: app, req: app }
      state: { rok: ok }
      highlight: [req, rok]
      verdict: "○ Rが○になって初めて、要求が流れ込む"
    - short: "固まる"
      place: { rok: null, lbad: app }
      state: { lbad: ng }
      highlight: [lbad]
      verdict: "今度はL(liveness)が×。生きているかの確認に答えられない"
    - short: "再起動"
      place: { lbad: null, req: user, restart: platform }
      state: { restart: act }
      highlight: [restart]
      verdict: "× Lの失敗の対処は再起動。Rの失敗(流さないだけ)と扱いが違う"
    - short: "復帰"
      place: { restart: null, rok: app, req: app }
      highlight: [rok, req]
      callout: { value: "RとL", label: "R=受けてよいか / L=生きているか" }
      verdict: "○ 再起動後もRが○になるまで要求は受けない"
  summary: "livenessは再起動の判断、readinessは振り分けの判断。分けることで起動直後や一時的な不調を扱える。"
tips:
  - "readinessに共有の依存先まで含めると、依存先の障害で全台が同時に外れることがある"
  - "livenessを厳しくしすぎると、重い処理のたびに再起動が繰り返される"
  - "起動に時間がかかるアプリでは、確認の開始を遅らせる設定を用意する"
---

## 概要

コンテナ基盤のヘルスチェックには、大きく2種類ある。プロセスが生きているかを見るlivenessと、要求を受けてよい状態かを見るreadiness。失敗したときの扱いが異なり、livenessの失敗は再起動、readinessの失敗は振り分け先からの除外になる。

## 仕組み

- 確認の方法は、HTTPの特定パスへの要求、TCP接続、コマンド実行などから選べることが多い
- 起動直後は、初期化が終わるまでreadinessを通さないことで、失敗する要求を避ける
- 依存先の障害などで一時的に受けられない場合は、readinessだけを落として再起動はしない、という使い分けができる
- 処理が固まって応答しなくなった場合は、livenessの失敗として再起動し、復旧を図る

## つまずきやすい点

- 2つを同じ確認にすると、一時的な不調のたびに再起動が起き、かえって不安定になる
- readinessに重い処理を入れると、確認自体が負荷になり、本来の処理を圧迫する
- 確認の間隔と失敗回数のしきい値が合っていないと、復旧が遅れたり、誤って再起動したりする

## 実装例(コード)

```yaml
# Kubernetesでの設定例(起動が遅い場合はstartupProbeを足す)
livenessProbe:
  httpGet: { path: /healthz, port: 8080 }
  periodSeconds: 10
readinessProbe:
  httpGet: { path: /ready, port: 8080 }
  periodSeconds: 5
```
