---
name: "コンテナのリソース制限(CPU・メモリ)の基礎"
category: IT知識
subcategory: コンテナ・仮想化
summary: "コンテナごとにCPUとメモリの上限を決める仕組み。メモリ上限を超えると強制終了されるため、実測をもとに決める。"
operationSteps:
  - label: "メモリ上限を512MiBに設定する"
    note: "例として、コンテナが使える上限を決める"
  - label: "通常時は300MiB程度で動く"
    note: "上限の内側で安定している"
  - label: "負荷で使用量が520MiBまで増える"
    note: "上限512MiBを超えてしまう"
  - label: "上限超過で強制終了される(OOMKill)"
    note: "メモリ不足としてプロセスが止められる"
  - label: "実測をもとに上限とアプリを見直す"
    note: "上限を上げるか、使用量そのものを減らす"
visual:
  kind: bars
  question: "メモリ上限を超えたコンテナはどうなる?"
  max: 600
  unit: "MiB"
  scaleLabel: "メモリ使用量(例)。上限は512MiB"
  legend:
    - { key: ok, label: "上限の内側", tone: green }
    - { key: over, label: "上限超過", tone: pink }
  bars:
    - { id: usage, label: "使用量" }
    - { id: limit, label: "上限" }
  steps:
    - values: { usage: 0, limit: 512 }
      focus: [limit]
      verdict: "上限を512MiBに設定する。これを超えては使えない"
    - values: { usage: 300 }
      state: { usage: ok }
      focus: [usage]
      verdict: "通常時は300MiB程度で、上限の内側に収まっている"
    - values: { usage: 520 }
      state: { usage: over }
      focus: [usage, limit]
      verdict: "負荷で520MiBまで増え、上限512MiBを超えた"
    - values: { usage: 0 }
      labels: { usage: "0(終了)" }
      callout: { value: "520 > 512", label: "超過で強制終了" }
      verdict: "× メモリ上限の超過は、遅くなるのではなく強制終了になる"
    - values: { usage: 420, limit: 512 }
      labels: { usage: "420" }
      state: { usage: ok }
      focus: [usage]
      verdict: "○ 実測を見て使用量を減らすか上限を上げ、余裕を持たせる"
  summary: "メモリ上限の超過は強制終了。実測の山を見て、余裕のある上限を決める。"
tips:
  - "上限は平均ではなく、負荷時の山の使用量をもとに余裕を持って決める"
  - "終了理由がOOMKillかどうかは、コンテナの状態表示で確認できる"
  - "CPUの上限超過は強制終了ではなく遅くなる方向に働くため、症状の見分けになる"
---

## 概要

コンテナには、使えるCPUとメモリの上限(リミット)を設定できる。同じホストで動く他のコンテナを守り、資源の取り合いを防ぐための仕組み。特にメモリ上限を超えた場合は、プロセスが強制終了される(OOMKill)。

## 仕組み

- メモリ上限を超えると、そのコンテナのプロセスが止められる。再起動の設定があれば再び起動する
- CPUの上限を超えた場合は、止められるのではなく、使える時間が制限されて遅くなる
- 上限とは別に「要求量(リクエスト)」を設定する仕組みでは、配置先の決定にその値が使われる
- 上限を決めないと、1つのコンテナがホストの資源を使い切り、他を巻き込むことがある

## つまずきやすい点

- 「たまに落ちる」原因がOOMKillであることは多い。終了理由を確認せずにアプリのバグと決めつけない
- 上限を大きくしすぎると、ホストに置けるコンテナ数が減り、集約の利点が消える
- メモリリークがある場合、上限を上げても延命するだけであり、使用量の増え方そのものを見る必要がある

## 実装例(コード)

```yaml
# Kubernetesでの設定例
resources:
  requests:
    memory: "256Mi"
    cpu: "250m"
  limits:
    memory: "512Mi"
    cpu: "500m"
```
