---
name: "マネージドデータベースの基礎"
category: IT知識
subcategory: クラウド
summary: "バックアップ・パッチ適用・障害時の切り替えといった運用を事業者に任せ、使う側は接続して使うだけのデータベースサービス。"
operationSteps:
  - label: "インスタンスを作成して接続する"
    note: "OSやDBソフトの導入は事業者側が行う"
  - label: "自動バックアップが定期的に取られる"
    note: "保持期間の範囲で過去の時点へ戻せる"
  - label: "主系に障害が起きる"
    note: "予備系を別に用意しておく構成が前提"
  - label: "予備系へ自動で切り替わる"
    note: "接続先の名前はそのまま、向き先が変わる"
  - label: "アプリは再接続して使い続ける"
    note: "切り替え中の短い断はアプリ側でも吸収する"
visual:
  kind: graph
  directed: true
  question: "主系が落ちたら、接続先はどう切り替わる?"
  legend:
    - { key: normal, label: "通常の通信", tone: blue, mark: "→" }
    - { key: main, label: "主系として稼働", tone: violet, mark: "主" }
    - { key: dead, label: "障害中", tone: gray, mark: "止" }
    - { key: ng, label: "届かない", tone: pink, mark: "×" }
    - { key: switch, label: "切り替え後", tone: green, mark: "○" }
  nodes:
    - { id: app, label: "アプリ", x: 10, y: 50 }
    - { id: name, label: "接続先名", x: 42, y: 50 }
    - { id: primary, label: "主系DB", x: 80, y: 20 }
    - { id: standby, label: "予備系DB", x: 80, y: 80 }
  edges:
    - { from: app, to: name, label: "クエリ" }
    - { from: name, to: primary, label: "向き先" }
    - { from: name, to: standby, label: "向き先", hidden: true }
    - { from: primary, to: standby, label: "複製" }
  steps:
    - { short: "接続して使う", nodes: { primary: main }, edges: { "app>name": normal, "name>primary": normal }, notes: { name: "向き先→主系" }, focus: [primary], verdict: "導入やパッチは事業者側。使う側は接続して送るだけ" }
    - { short: "複製とバックアップ", edges: { "primary>standby": normal }, notes: { standby: "複製を受ける" }, focus: [standby], verdict: "予備系への複製と自動バックアップが裏で進む" }
    - { short: "障害発生", nodes: { primary: dead }, edges: { "name>primary": ng }, notes: { primary: "応答なし" }, focus: [primary], callout: { value: "× 障害" }, verdict: "主系が応答しなくなる。判断は事業者側の仕組みが行う" }
    - { short: "自動切り替え", nodes: { standby: main }, edges: { "name>standby": switch }, notes: { name: "向き先→予備系", standby: "主系に昇格" }, focus: [standby], verdict: "予備系が主系に昇格する。手作業の復旧待ちにならない" }
    - { short: "再接続", edges: { "app>name": switch }, focus: [app, name], callout: { value: "名前は不変" }, verdict: "△ 名前は同じでも、切り替え中の短い断は再試行で吸収する" }
  summary: "運用は事業者に任せられるが、切り替え時の短い断は利用側で吸収する。"
tips:
  - "自動バックアップの保持期間と、戻せる時点の細かさは作成時に決めておく"
  - "切り替えを実際に起こして、アプリの再接続と再試行が働くか一度は試す"
  - "パラメータの変更が再起動を伴うかどうかは、変更前に確認して時間帯を選ぶ"
---

## 概要

マネージドデータベースは、データベースソフトの導入・パッチ適用・自動バックアップ・障害時の切り替えといった運用をクラウド事業者が引き受けるサービス。利用者はインスタンスの大きさや保持期間などを選び、接続して使う。

## 仕組み

- 主系と予備系を用意する構成では、変更が予備系へ複製され、主系の障害時に予備系が昇格する(フェイルオーバー)
- 接続先の名前(DNS名など)は変わらず、向き先だけが切り替わるため、アプリの設定変更は不要なことが多い
- 自動バックアップにより、保持期間の範囲で過去の時点へ復元できる
- 容量や性能の変更も、管理画面やAPIからの操作で済むことが多い

## つまずきやすい点

- 「任せられる」のは運用作業であり、スキーマ設計や遅いクエリの改善、権限設定は利用側の仕事のまま
- フェイルオーバー中は短い接続断が起きる。再接続と再試行を持たないアプリは、切り替えのたびにエラーになる
- 自前で構築する場合より細かな設定ができないことがある。必要な拡張機能やパラメータが使えるか先に確認する

## 操作例

```
1. インスタンスを作成する(エンジン・大きさ・予備系の有無を選ぶ)
2. 自動バックアップの保持期間を設定する
3. アプリの接続先に、発行された接続先名を設定する
4. テスト環境でフェイルオーバーを起こし、再接続を確認する
```
