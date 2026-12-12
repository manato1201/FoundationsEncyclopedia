---
name: オートスケーリングの基礎
category: IT知識
subcategory: クラウド
masteryBadge: next
summary: 負荷の増減に応じて、サーバーの台数やリソースを自動的に増減させる仕組み。
operationSteps:
  - label: 監視指標を計測する
    note: CPU使用率やリクエスト数等を継続的に監視する
  - label: しきい値を超えたか判定する
    note: あらかじめ設定した条件に達したかを確認する
  - label: サーバーを増やす(スケールアウト)
    note: 新しいサーバーが起動し、ロードバランサーに組み込まれる
  - label: 負荷が下がればスケールインする
    note: 不要になったサーバーを減らしてコストを抑える
visual:
  approx: 数値は説明用の推移
  duration: 60
  events:
    - hidden: true
      id: over
      label: 目標70%を超えた
      t: 20
      track: cpu
    - hidden: true
      id: joined
      label: 新サーバーが参加
      t: 30
      track: rep
  kind: timeline
  legend:
    - key: cpu
      label: CPU使用率
      mark: C
      tone: amber
    - key: rep
      label: サーバー台数
      mark: 台
      tone: blue
  question: CPU使用率が上がり続けると、台数はどうなる?
  steps:
    - keys:
        cpu:
          - t: 0
            v: 40
          - t: 10
            v: 55
          - label: 85%
            t: 20
            v: 85
        rep:
          - label: 2台
            t: 0
            v: 2
          - t: 20
            v: 2
      playhead: 20
      short: 計測
      verdict: CPU使用率を継続的に計測する。負荷が増えて85%まで上がった
    - callout:
        label: 目標の使用率
        value: 70%
      focus:
        - over
      reveal:
        - over
      short: 判定
      verdict: △ 目標70%を超えたので増やす判断になる。ただし起動には時間がかかる
    - interp:
        rep: step
      keys:
        cpu:
          - t: 0
            v: 40
          - t: 10
            v: 55
          - t: 20
            v: 85
          - t: 30
            v: 45
          - label: 42%
            t: 40
            v: 42
        rep:
          - t: 0
            v: 2
          - t: 25
            v: 2
          - label: 4台
            t: 30
            v: 4
          - t: 40
            v: 4
      playhead: 40
      reveal:
        - joined
      short: 増やす
      verdict: ○ 2台から4台へ増え、負荷が分散して1台あたり42%程度まで下がった
    - keys:
        cpu:
          - t: 0
            v: 40
          - t: 10
            v: 55
          - t: 20
            v: 85
          - t: 30
            v: 45
          - t: 40
            v: 42
          - t: 50
            v: 30
          - label: 60%
            t: 60
            v: 60
        rep:
          - t: 0
            v: 2
          - t: 25
            v: 2
          - t: 30
            v: 4
          - t: 50
            v: 4
          - label: 2台
            t: 55
            v: 2
          - t: 60
            v: 2
      playhead: 60
      short: 減らす
      verdict: 4台で30%まで下がったら2台へ戻す(2台では約60%)。余分な台数の費用を止める
  summary: 指標を見て台数を増減させる。増やす判断から実際に使えるまでの遅れと、消えるサーバーに状態を持たせない設計が要る。
  tick: 10
  tracks:
    - curve: true
      id: cpu
      label: CPU使用率(%)
      range:
        - 0
        - 100
      tone: amber
    - curve: true
      id: rep
      label: 台数(2〜10)
      range:
        - 0
        - 10
      tone: blue
  unit: 分
tips:
  - 増やす条件と減らす条件に差を付け、台数が小刻みに増減しないか負荷テストで確かめるとよい
  - 上限台数を決めるときは、増えた台数が接続するDB側の上限も一緒に確かめる
  - 急な集中が読める日は、事前に台数を増やしておくと起動の遅れを避けられる
---

## 概要

オートスケーリングは、CPU使用率やリクエスト数といった指標を監視し、あらかじめ設定した条件に応じてサーバーの台数(水平スケーリング)やスペック(垂直スケーリング)を自動的に増減させる仕組み。急激なアクセス増加に人手を介さず対応できる一方、設計を誤るとコストや可用性の問題を招く。

## 基礎文法

代表的なスケーリングの方向性:

- **水平スケーリング(スケールアウト/イン)**: サーバーの台数を増減させる。[ロードバランシング](/foundations/load-balancing-basics)と組み合わせて使われることが多い
- **垂直スケーリング(スケールアップ/ダウン)**: 1台あたりのCPU・メモリのスペックを増減させる。台数は変えないため設計はシンプルだが、上限に達すると台数を増やす以外の選択肢がなくなる

## つまずきやすい点

- スケーリングの判断指標(CPU使用率等)がスパイクしてから実際に新しいサーバーが起動するまでにはタイムラグがある。急激なアクセス集中(バズった、DDoS攻撃を受けた等)に対しては、スケーリングが間に合わずサービスがダウンすることもある
- サーバーを増やせばそのまま処理能力が増えるとは限らない。データベースのようなボトルネックが別に存在する場合、Webサーバーだけをスケールしても全体のスループットは上がらない
- スケールアウトしたサーバーがすぐにスケールインで削除されることを想定した設計(ステートレスな設計、[サーバーレスの基礎](/foundations/serverless-basics)と同様の考え方)にしていないと、削除されたサーバーが持っていたデータやセッションが失われる問題が起きる

## 実装例(コード)

```yaml
# Kubernetesでの水平オートスケーリング設定の例
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 70 }
```
