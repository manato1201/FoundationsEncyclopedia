---
name: "KubernetesのConfigMapとSecretの基礎"
category: IT知識
subcategory: コンテナ・仮想化
summary: "設定値と秘密情報を、イメージの外に置いてコンテナへ渡す仕組み。同じイメージを環境ごとに使い回せる。"
operationSteps:
  - label: "設定値をConfigMapに書く"
    note: "接続先やログレベルなど、秘密でない値"
  - label: "パスワードをSecretに書く"
    note: "秘密情報は分けて管理する"
  - label: "コンテナへ環境変数やファイルで渡す"
    note: "イメージ自体には値を焼き込まない"
  - label: "環境ごとに値だけ差し替える"
    note: "開発と本番で同じイメージを使う"
  - label: "値の変更後は再起動で反映する"
    note: "環境変数で渡した値は起動時に決まる"
visual:
  kind: zones
  question: "設定と秘密は、イメージのどこに置く?"
  legend:
    - { key: conf, label: "ConfigMap(設定)", tone: blue, mark: "設" }
    - { key: sec, label: "Secret(秘密)", tone: pink, mark: "秘" }
    - { key: img, label: "イメージ", tone: gray, mark: "像" }
    - { key: stale, label: "未反映の変更", tone: amber, mark: "待" }
  zones:
    - { id: outside, label: "イメージの外", note: "環境ごとに用意" }
    - { id: container, label: "コンテナの中", note: "起動時に渡される" }
  items:
    - { id: dev, label: "LOG_LEVEL=info(開発)" }
    - { id: prod, label: "LOG_LEVEL=warn(本番)" }
    - { id: password, label: "PASSWORD=••••" }
    - { id: image, label: "app:v1 イメージ" }
    - { id: changed, label: "変更後の値" }
  steps:
    - place: { dev: outside, image: container, prod: null, password: null, changed: null }
      state: { dev: conf, prod: conf, image: img }
      short: "設定を書く"
      verdict: "接続先やログレベルはConfigMapとして、イメージの外に置く"
    - place: { password: outside }
      state: { password: sec }
      highlight: [password]
      short: "秘密を分ける"
      verdict: "パスワードはSecretに分け、設定値と混ぜない"
    - place: { dev: container, password: container }
      highlight: [dev, password]
      short: "起動時に渡す"
      verdict: "環境変数やファイルとして、起動時にコンテナへ渡される。イメージには焼き込まない"
    - place: { dev: null, prod: container }
      highlight: [image, prod]
      callout: { value: "app:v1のまま", label: "値だけ差し替え" }
      short: "環境で差し替え"
      verdict: "○ 開発info・本番warnと値だけ替わり、イメージは同じapp:v1を使い回す"
    - place: { changed: outside }
      state: { changed: stale }
      highlight: [changed, prod]
      short: "変更の反映"
      verdict: "△ 環境変数で渡した値は、再起動するまで古いまま。変更後の値は外で待つ"
  summary: "設定と秘密をイメージの外に置くことで、同じイメージを環境ごとに使い回せる。"
tips:
  - "Secretの値は既定では符号化されているだけで暗号化ではないため、権限設定も合わせて行う"
  - "設定ファイルとして渡すと、変更が反映されるまでの扱いが環境変数と異なる点を確認する"
  - "本番の秘密情報を、設定ファイルと一緒にリポジトリへ置かない運用を決める"
---

## 概要

ConfigMapとSecretは、Kubernetesで設定値と秘密情報をイメージの外に置き、コンテナへ渡すための仕組み。接続先やログレベルのような秘密でない値はConfigMap、パスワードやトークンはSecretに分ける。同じイメージを、開発と本番で値だけ替えて使い回せる。

## 仕組み

- 渡し方は、環境変数として渡す方法と、ファイルとして配置する方法がある
- 環境変数で渡した値はコンテナの起動時に決まるため、変更の反映には再起動が要る
- Secretの値は、既定ではBase64で符号化されているだけであり、暗号化ではない。誰が読めるかの権限設定が重要になる
- イメージに値を焼き込まないため、環境ごとにイメージを作り直す必要がなくなる

## つまずきやすい点

- Secretという名前から「暗号化されている」と思い込むと危険。符号化は元に戻せる変換にすぎない
- 設定を変えたのに反映されない場合、環境変数経由で再起動が要ることを見落としていることが多い
- 秘密情報をConfigMapに混ぜると、閲覧権限の広い場所に置くことになる

## 実装例(コード)

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  LOG_LEVEL: "info"
---
apiVersion: v1
kind: Secret
metadata:
  name: app-secret
type: Opaque
stringData:
  DB_PASSWORD: "example-password"  # 実際はリポジトリに書かない
```
