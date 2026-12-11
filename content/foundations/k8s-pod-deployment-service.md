---
name: "Kubernetesの基本(Pod・Deployment・Service)"
category: IT知識
subcategory: "コンテナ・仮想化"
summary: "Podがコンテナを動かし、Deploymentが台数を保ち、Serviceが安定した入口を作る。"
claim: "Podは動かす単位、Deploymentは台数の維持、Serviceは入口。"
operationSteps:
  - label: "コンテナをPodにまとめる"
    note: "Podは、Kubernetesで動かす最小の単位。1つ以上のコンテナが入る"
  - label: "Deploymentで台数を決める"
    note: "「このPodを3つ動かす」と宣言する。Podが落ちたら、自動で作り直される"
  - label: "Podが各ノードに配置される"
    note: "Kubernetesが、空いている機器へPodを配置する"
  - label: "Serviceで入口を作る"
    note: "Podは入れ替わってアドレスが変わるため、安定した入口(Service)を用意する"
  - label: "Serviceが通信をPodへ振り分ける"
    note: "リクエストが、動いているPodのどれかへ振り分けられる"
quiz:
  - question: "Podが入れ替わってもアクセスできるように、安定した入口を作る部品はどれか"
    choices:
      - "Service"
      - "Image"
      - "Volume"
    answer: 0
    explanation: "Serviceが、動いているPodへ通信を振り分ける。"
visual:
  directed: true
  edges:
    - from: deploy
      hidden: true
      to: pod1
    - from: deploy
      hidden: true
      to: pod2
    - from: deploy
      hidden: true
      to: pod3
    - from: svc
      hidden: true
      to: pod1
    - from: svc
      hidden: true
      to: pod2
    - from: svc
      hidden: true
      to: pod3
    - from: svc
      hidden: true
      to: pod4
  kind: graph
  legend:
    - key: unit
      label: 動かす最小単位
      mark: Pod
      tone: blue
    - key: keep
      label: 台数を保つ
      mark: 保
      tone: violet
    - key: entry
      label: 安定した入口
      mark: 入
      tone: green
    - key: replaced
      label: 入れ替わった
      mark: ↻
      tone: amber
  nodes:
    - id: deploy
      label: 宣言
      x: 50
      'y': 6
    - hidden: true
      id: svc
      label: Service
      x: 50
      'y': 30
    - hidden: true
      id: pod1
      label: Pod1
      x: 18
      'y': 68
    - hidden: true
      id: pod2
      label: Pod2
      x: 50
      'y': 68
    - hidden: true
      id: pod3
      label: Pod3
      x: 82
      'y': 68
    - hidden: true
      id: pod4
      label: Pod4
      x: 50
      'y': 92
  question: Podが入れ替わっても、アクセス先は変わらない?
  steps:
    - focus:
        - pod1
      nodes:
        pod1: unit
      notes:
        pod1: nginx:1.27
      short: Pod
      verdict: Podはコンテナを動かす最小の単位。ただし使い捨てで、アドレスも変わる
    - edges:
        deploy>pod1: keep
        deploy>pod2: keep
        deploy>pod3: keep
      focus:
        - deploy
      nodes:
        deploy: keep
        pod2: unit
        pod3: unit
      notes:
        deploy: 'replicas: 3'
      short: Deployment
      verdict: 'Deploymentにreplicas: 3と宣言すると、Podが3つに保たれる。直接作ったPodは落ちても戻らない'
    - focus:
        - pod1
        - pod2
        - pod3
      notes:
        pod1: ノードA
        pod2: ノードB
        pod3: ノードA
      short: 配置
      verdict: Pod3つは空いている各ノードへ配置される。どこに置かれるかはKubernetesが決める
    - edges:
        svc>pod1: entry
        svc>pod2: entry
        svc>pod3: entry
      focus:
        - svc
      nodes:
        svc: entry
      notes:
        svc: 安定した入口
      short: Service
      verdict: 入れ替わるPodの前にServiceという安定した入口を置く。アクセスはPodのアドレスに直接しない
    - edges:
        svc>pod4: entry
      focus:
        - svc
        - pod4
      nodes:
        pod2: replaced
        pod4: unit
      notes:
        pod2: 落ちた
        pod4: 作り直し
      short: 振り分け
      verdict: ○ Pod2が落ちてPod4に替わっても、Serviceが動いているPodへ振り分けるので入口は変わらない
  summary:
    columns:
      - 役割
      - 入れ替わると
    note: 設定はYAMLで「あるべき状態」を宣言し、Kubernetesがそれを保つ。
    rows:
      - cells:
          - コンテナを動かす最小単位
          - アドレスが変わる
        label: Pod
      - cells:
          - 台数を保ち、更新する
          - 落ちたら作り直す
        label: Deployment
      - cells:
          - 安定した入口
          - 動いているPodへ振り分け
        label: Service
tips:
  - Podへ直接つなぐ設定を見つけたら、入れ替わりで切れるのでService経由に直すとよい
  - Podは直接作らずDeploymentを通して作ると、落ちたときに自動で戻る
  - 台数を変えたいときはPodを増やすのではなく、replicasの宣言を書き換えるとよい
---

## 概要

**Kubernetes**でコンテナを動かすときの、基本の3つの部品。**Pod**は、動かす最小の単位。**Deployment**は、Podの数を保ち、更新を管理する。**Service**は、入れ替わるPodの前に置く、安定した入口。

## 基礎文法

| 部品 | 役割 |
| --- | --- |
| Pod | コンテナを動かす最小の単位 |
| Deployment | Podの数を保つ・更新する |
| Service | Podへの安定した入口(振り分け) |

## つまずきやすい点

- Podは使い捨て。落ちたり入れ替わったりして、アドレスも変わる。直接のアドレスを使わず、Serviceを経由する
- Podを直接作ると、落ちたときに戻らない。通常は、Deploymentなどを通して作る
- 設定はYAMLで宣言し、「あるべき状態」をKubernetesが保つ、という考え方に慣れる

## 実装例(コード)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3            # Podを3つ保つ
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.27
```
