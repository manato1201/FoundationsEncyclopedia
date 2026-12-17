---
name: Kubernetes Ingressの基礎
category: IT知識
subcategory: コンテナ・仮想化
summary: 外部からのHTTPアクセスを、ホスト名やパスで振り分けて各Serviceへ届ける入口のルール。
operationSteps:
  - label: Ingressに振り分けルールを書く
    note: ホスト名やパスの条件と、宛先Serviceを指定する
  - label: Ingress Controllerが受け付ける
    note: ルールを実際に処理するコンポーネントが要る
  - label: 条件に合うServiceへ振り分ける
    note: "/apiはAPI用、/はWeb用へ送る"
  - label: TLS終端などを入口に集める
    note: 証明書の扱いを入口側でまとめることもできる
visual:
  kind: graph
  question: 1つの入口から、どうやって宛先を分ける?
  directed: true
  legend:
    - { key: rule, label: ルールに一致, tone: blue, mark: 振 }
    - { key: ok, label: 届いた, tone: green, mark: ○ }
  nodes:
    - { id: client, label: 利用者, x: 8, y: 50 }
    - { id: ingress, label: Ingress, x: 38, y: 50 }
    - { id: web, label: Web, x: 78, y: 20 }
    - { id: api, label: API, x: 78, y: 55 }
    - { id: admin, label: 管理, x: 78, y: 88 }
  edges:
    - { from: client, to: ingress }
    - { from: ingress, to: web }
    - { from: ingress, to: api }
    - { from: ingress, to: admin }
  steps:
    - nodes: { ingress: rule }
      focus: [ingress]
      verdict: Ingressにはホスト名やパスの条件と宛先Serviceの組を書く
    - edges: { "client>ingress": rule }
      focus: [client, ingress]
      verdict: 外部からのアクセスはまずIngress Controllerが受け付ける
    - nodes: { api: ok }
      edges: { "ingress>api": ok }
      verdict: ○ 例えば/apiはAPI用へ、/はWeb用へと、条件ごとにどちらか一方へ振り分ける
    - nodes: { ingress: rule }
      focus: [ingress]
      verdict: ○ TLS終端やホスト名ごとの証明書など、入口の処理をここに集められる
  summary: Ingressは振り分けのルール、実際に処理するのはController。
tips:
  - Ingressだけ書いても動かない。Controllerが入っているか先に確認する。
  - パスの書き換えなど細部はControllerごとに違う。仕様を確認する。
  - 公開してよい宛先だけを書く。管理画面の露出に注意する。
---

## 概要

Ingressは、Kubernetesクラスタの外からのHTTP/HTTPSアクセスを、ホスト名やパスといった条件で振り分けて、各Serviceへ届けるためのルールを定義するリソースである。Serviceごとに外部公開用の入口を用意する代わりに、入口を1つに集約できる。

## 仕組み

重要なのは、Ingress自体は「ルールの宣言」であり、実際に通信を処理するのは**Ingress Controller**という別コンポーネントだという点である。ControllerがIngressの内容を読み取り、リバースプロキシなどとして動作する。

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app
spec:
  rules:
    - host: example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80
```

## つまずきやすい点

- よくある誤解: 「Ingressを書けば公開できる」。Controllerがクラスタに入っていないと、ルールは誰にも処理されず何も起きない。
- パスの書き換えやタイムアウトなどの細かい挙動は、Controllerの実装ごとに設定方法が違う。注釈(annotation)の書き方は利用するControllerの仕様で確認する。
- 振り分け先に管理画面などを含めると、意図せず外部に公開されることがある。公開範囲はルール単位で点検する。

## 実装例(コード)

```bash
# Ingressと、実際に処理するControllerのPodを確認する
kubectl get ingress
kubectl get pods -A | grep -i ingress
```

## まとめ

Ingressは入口の振り分けルール、Controllerはその実行役である。両方がそろって初めて外部公開が成立する点と、公開範囲の点検が要点になる。
