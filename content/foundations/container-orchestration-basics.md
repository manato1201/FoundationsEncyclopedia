---
name: コンテナオーケストレーションの基礎(Kubernetes入門)
category: IT知識
subcategory: コンテナ・仮想化
masteryBadge: advanced
summary: 多数のコンテナの起動・停止・スケーリング・障害復旧を自動管理する仕組み。Kubernetesが代表格。
operationSteps:
  - label: 望ましい状態を宣言する
    menuPath: "Deployment(replicas: 3)"
    note: 「このPodを何個維持するか」を宣言的に定義する
  - label: スケジューラがノードに配置する
    note: 利用可能なサーバー群の中から実行先を自動的に選ぶ
  - label: ヘルスチェックで稼働を監視する
    note: 各Podが正常に応答するか継続的に確認する
  - label: 落ちた分のPodを自動的に作り直す
    note: 実際の状態が宣言した状態と異なれば自動的に調整される
visual:
  directed: true
  edges:
    - from: decl
      to: nodeA
    - from: decl
      to: nodeB
    - from: nodeA
      to: pod1
    - from: nodeA
      to: pod2
    - from: nodeB
      to: pod3
    - from: nodeB
      hidden: true
      to: pod4
  kind: graph
  legend:
    - key: declared
      label: 宣言した状態
      mark: 宣
      tone: blue
    - key: running
      label: 稼働中
      mark: ○
      tone: green
    - key: dead
      label: 落ちた
      mark: ×
      tone: pink
    - key: new
      label: 自動で作り直し
      mark: ↻
      tone: amber
  nodes:
    - id: decl
      label: 宣言
      x: 50
      'y': 8
    - id: nodeA
      label: ノードA
      x: 25
      'y': 38
    - id: nodeB
      label: ノードB
      x: 75
      'y': 38
    - hidden: true
      id: pod1
      label: Pod1
      x: 15
      'y': 72
    - hidden: true
      id: pod2
      label: Pod2
      x: 40
      'y': 72
    - hidden: true
      id: pod3
      label: Pod3
      x: 75
      'y': 72
    - hidden: true
      id: pod4
      label: Pod4
      x: 58
      'y': 72
  question: Podが1つ落ちたら、誰が何個に戻す?
  steps:
    - focus:
        - decl
      nodes:
        decl: declared
      notes:
        decl: 'replicas: 3'
      short: 宣言
      verdict: '「今すぐ起動せよ」ではなく、Deploymentにreplicas: 3と「3個維持せよ」と宣言する'
    - focus:
        - nodeA
        - nodeB
      nodes:
        pod1: running
        pod2: running
        pod3: running
      notes:
        pod1: my-app:1.0.0
        pod2: my-app:1.0.0
        pod3: my-app:1.0.0
      short: 配置
      verdict: スケジューラが空いているノードを選び、Pod3個をノードAに2個・Bに1個と自動配置する
    - focus:
        - pod2
      nodes:
        pod2: dead
      notes:
        pod2: 応答なし
      short: 監視
      verdict: Pod2が落ちて消え、実際の状態(2個)が宣言(3個)とずれた。なおヘルスチェックの失敗は、同じPod内でのコンテナ再起動やトラフィック停止につながる
    - edges:
        nodeB>pod4: new
      focus:
        - pod4
      nodes:
        pod4: new
      notes:
        pod4: 新規起動
      short: 自動復旧
      verdict: ○ 人が何もしなくても新しいPod4が起動し、宣言どおり3個に戻る。これが宣言的モデルの調整
  summary:
    columns:
      - 実際の状態
      - 起きること
    note: 小規模なら学習・運用コストが勝つこともある。規模に合うか先に確かめる。
    rows:
      - cells:
          - Pod 3個
          - そのまま維持
        label: 'replicas: 3'
      - cells:
          - Pod 2個(1個故障)
          - 自動で1個作り直す
        label: 'replicas: 3'
      - cells:
          - Pod 3個
          - 2個追加して5個に
        label: 'replicas: 5 に変更'
tips:
  - applyする前にkubectl apply --dry-runでYAMLの誤りを確かめると、本番で初めて気づく事故を減らせる
  - Podが増減して驚いたら、命令の履歴ではなく宣言(replicas)と実際の個数の差を確かめるとよい
  - 小規模な構成では、Kubernetesの前にサーバーレスやPaaSで足りないか比べるとよい
---

## 概要

コンテナオーケストレーションは、本番環境で多数のコンテナを運用する際に、「どのサーバーでどのコンテナを何個動かすか」「故障したコンテナをどう検知して再起動するか」「負荷に応じてどう増減させるか」といった管理を自動化する仕組み。Kubernetes(K8s)が事実上の標準として広く使われている。

## 基礎文法

```yaml
# Kubernetesの基本的なリソース定義の例(Deployment)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 3 # 常に3つのPod(コンテナの実行単位)を維持する
  template:
    spec:
      containers:
        - name: my-app
          image: my-app:1.0.0
```

- **Pod**: Kubernetesにおけるコンテナの実行単位(1つ以上のコンテナのグループ)
- **Deployment**: 「このPodを何個、どのように維持するか」を宣言的に定義するリソース

## つまずきやすい点

- Kubernetesは「宣言的」な設定モデルを採る。「今すぐこのコマンドを実行せよ」ではなく「この状態を維持せよ」と宣言し、実際の状態がそれと異なれば自動的に調整される(あるPodが落ちれば自動的に新しいPodが起動する)。この考え方に慣れるまでは、命令的なスクリプトに慣れた開発者にとって直感的でないことがある
- Kubernetesは学習コストが非常に高く、小規模なプロジェクトにいきなり導入すると、その運用の複雑さ自体がボトルネックになることがある。[サーバーレス](/foundations/serverless-basics)やシンプルなPaaS([IaaS/PaaS/SaaSの違い](/foundations/cloud-service-models))で十分な規模であれば、無理にKubernetesを導入する必要はない
- YAMLファイルの設定ミス(インデントの誤り、リソース名の重複等)は、実際にクラスタに適用してから初めて問題が顕在化することも多い。`kubectl apply --dry-run`のような事前検証の仕組みを活用するのが実務的

## 実装例(コード)

```bash
kubectl apply -f deployment.yaml   # 定義をクラスタに適用する
kubectl get pods                    # 現在のPodの状態を確認する
kubectl scale deployment my-app --replicas=5  # レプリカ数を手動で変更する
```
