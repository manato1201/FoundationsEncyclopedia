---
name: Kubernetesのプローブの基礎
category: IT知識
subcategory: コンテナ・仮想化
summary: 起動・受付可否・生存を別々に確かめる3種のプローブ。失敗時の対処がそれぞれ違う。
operationSteps:
  - label: startupProbeで起動完了を待つ
    note: 起動に時間がかかるアプリの誤判定を防ぐ
  - label: readinessProbe成功で受付開始
    note: Serviceの振り分け先に入る
  - label: readinessProbe失敗で受付停止
    note: 振り分け先から外れるが再起動はされない
  - label: livenessProbe失敗で再起動
    note: 閾値と間隔は実態に合わせ、厳しすぎる設定を避ける
visual:
  kind: sequence
  question: 応答しないPodは、振り分けと再起動のどちらが先?
  legend:
    - { key: check, label: 確認, tone: blue, mark: 確 }
    - { key: ok, label: 正常, tone: green, mark: ○ }
    - { key: ng, label: 失敗, tone: pink, mark: × }
  actors:
    - { id: kubelet, label: kubelet, note: ノード上の管理役 }
    - { id: pod, label: Pod, note: アプリ }
    - { id: ctrl, label: EndpointSliceコントローラ, note: PodのReady状態を反映 }
    - { id: svc, label: Service, note: 振り分け先の一覧 }
  messages:
    - { id: startup, from: kubelet, to: pod, label: startupProbe, note: 起動が終わるまで待つ, key: check }
    - { id: ready, from: kubelet, to: pod, label: readinessProbe成功, note: 受け付け可能, key: ok }
    - { id: join, from: ctrl, to: svc, label: 振り分け先に追加, key: ok }
    - { id: notready, from: kubelet, to: pod, label: readinessProbe失敗, note: 一時的に受け付け不可, key: ng }
    - { id: leave, from: ctrl, to: svc, label: 振り分け先から外す, note: 再起動はしない, key: ng }
    - { id: live, from: kubelet, to: pod, label: livenessProbe失敗が続く, note: 回復の見込みなしと判断, key: ng }
    - { id: restart, from: kubelet, to: pod, label: コンテナを再起動, key: check }
  steps:
    - { short: 起動待ち, send: [startup], state: { pod: check }, verdict: 起動が終わるまでは、他のプローブの失敗で再起動しない }
    - { short: 受付開始, send: [ready, join], state: { pod: ok, svc: ok }, verdict: ○ readinessが成功して初めて、Serviceの振り分け先に入る }
    - { short: 一時停止, send: [notready, leave], state: { svc: ng }, verdict: △ readiness失敗では振り分けから外れるだけ。再起動はされない }
    - { short: 再起動, send: [live, restart], state: { pod: ng }, verdict: × liveness失敗が続くと、コンテナが再起動される }
  summary: readinessは振り分けの可否、livenessは再起動の判断。役割が違う。
tips:
  - livenessを厳しくしすぎると、負荷時に再起動が連鎖しやすい。
  - readinessの確認先は、依存先の障害で全滅しない範囲に絞る。
  - 起動が遅いアプリにはstartupProbeを付け、誤判定を防ぐ。
---

## 概要

プローブは、kubeletがコンテナの状態を定期的に確かめる仕組みで、3種類ある。**startupProbe**は起動完了の確認、**readinessProbe**はリクエストを受け付けてよいかの確認、**livenessProbe**は生きているか(再起動すべきか)の確認である。

## 仕組み

| プローブ | 失敗したとき |
| --- | --- |
| startupProbe | 起動失敗として扱われ、コンテナが再起動される |
| readinessProbe | Serviceの振り分け先から外れる。再起動はされない |
| livenessProbe | コンテナが再起動される |

確認方法は、HTTPリクエスト、TCP接続、コマンド実行などから選べる。間隔や失敗とみなす回数(閾値)も設定できる。

## つまずきやすい点

- よくある誤解: 「プローブは1種類で十分」。readinessとlivenessを同じ厳しい条件にすると、一時的な負荷で全Podが再起動を繰り返す事態になりうる。
- readinessの確認にデータベースなど依存先まで含めると、依存先の障害で全Podが振り分けから外れ、エラーメッセージすら返せなくなることがある。
- 起動に時間がかかるアプリでlivenessだけを設定すると、起動途中で再起動され続けて永遠に立ち上がらない。startupProbeで起動完了を待つ。

## 実装例(コード)

```yaml
containers:
  - name: app
    image: myapp:1.0
    readinessProbe:
      httpGet:
        path: /healthz
        port: 8080
      periodSeconds: 5
    livenessProbe:
      httpGet:
        path: /healthz
        port: 8080
      periodSeconds: 10
      failureThreshold: 3
```

## まとめ

readinessは「振り分けてよいか」、livenessは「再起動すべきか」、startupは「起動が終わったか」。3つの役割を分けて、閾値を実態に合わせることが要点である。
