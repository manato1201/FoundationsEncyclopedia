---
name: レプリケーションの基礎
category: IT知識
subcategory: データベース
summary: データベースの複製を複数台持つことで、可用性の向上と読み取り性能のスケールを実現する仕組み。
operationSteps:
  - label: プライマリへ書き込む
    note: 全ての書き込みはプライマリ(マスター)に対して行う
  - label: 変更内容がレプリカへ伝播する
    note: 同期または非同期でレプリカに反映される
  - label: 読み取りをレプリカへ分散する
    note: 読み取り専用のクエリをレプリカに振り分け、負荷を分散する
  - label: プライマリが故障したらレプリカを昇格させる
    note: フェイルオーバーにより可用性を維持する
visual:
  kind: sequence
  question: プライマリに書いた直後、レプリカから読むとどうなる?
  legend:
    - key: write
      label: 書き込み
      tone: pink
      mark: 書
    - key: copy
      label: 複製の伝播
      tone: cyan
      mark: 複
    - key: read
      label: 読み取り
      tone: blue
      mark: 読
    - key: old
      label: まだ古い値
      tone: amber
      mark: 旧
    - key: promoted
      label: 昇格した新プライマリ
      tone: green
      mark: 新
  actors:
    - id: app
      label: アプリ
      note: 読み書きを振り分ける
    - id: pri
      label: プライマリ
      note: 書き込みはここだけ
    - id: rep1
      label: レプリカ1
      note: 読み取り専用
    - id: rep2
      label: レプリカ2
      note: 読み取り専用
  messages:
    - id: w
      from: app
      to: pri
      label: 在庫を9に更新
      note: 書き込みは常にプライマリへ
      key: write
    - id: c1
      from: pri
      to: rep1
      label: 変更を伝播
      note: 非同期だと少し遅れる
      key: copy
    - id: c2
      from: pri
      to: rep2
      label: 変更を伝播
      key: copy
    - id: r1
      from: app
      to: rep1
      label: 在庫を読む
      key: read
    - id: r2
      from: app
      to: rep2
      label: 在庫を読む
      key: read
    - id: old
      from: rep2
      to: app
      label: 在庫10(古い)
      note: 伝播前だと古い値が返る
      key: old
    - id: fo
      from: rep1
      to: rep1
      label: プライマリに昇格
      note: フェイルオーバー
      key: promoted
  steps:
    - short: 書き込む
      send:
        - w
      verdict: 在庫10→9の更新はプライマリだけに書く
    - short: 伝播する
      send:
        - c1
        - c2
      state:
        rep1: copy
      verdict: 変更がレプリカへ複製される。非同期では反映まで少し遅れる(ラグ)
    - short: 読みを分散
      send:
        - r1
        - r2
        - old
      state:
        rep2: old
      verdict: △ 読み取りはレプリカに分散できるが、直後は古い在庫10が見えることがある
    - short: 昇格させる
      send:
        - fo
      state:
        rep1: promoted
      verdict: ○ プライマリ故障時は、最も新しいレプリカを昇格させて書き込みを続ける。未伝播の書き込みは失われることがあり、旧プライマリの隔離と他レプリカの接続先切替も要る
  summary: 書き込みはプライマリ、読み取りはレプリカへ分散する。非同期のラグと、書き込み性能は増えない点に注意する。
tips:
  - 書き込み直後に本人が読む画面だけはプライマリから読み、古い値が見える不具合を避ける
  - レプリカを増やす前に、詰まっているのが読み取りか書き込みかを分けて測る
  - フェイルオーバーは本番前に実際に切り替えて、アプリの接続先が追随するか確かめる
---

## 概要

レプリケーションは、1台のデータベース(プライマリ/マスター)の内容を、別の1台以上のデータベース(レプリカ/スレーブ)へ継続的に複製する仕組み。プライマリが故障した際の切り替え先を用意する(可用性の向上)ことと、読み取り専用のクエリをレプリカに分散させる(性能のスケール)ことの2つの目的でよく使われる。

## 基礎文法

典型的な構成:

```
書き込み → プライマリDB
              ↓ (レプリケーション)
読み取り → レプリカDB1、レプリカDB2、...
```

- アプリケーション側は、書き込みは常にプライマリへ、読み取りはレプリカへ振り分けるよう設計する

## つまずきやすい点

- レプリケーションには「同期レプリケーション」(プライマリへの書き込みが、レプリカへの反映完了を待ってから完了とみなされる)と「非同期レプリケーション」(反映を待たずに完了とみなす)があり、後者ではプライマリへの書き込み直後にレプリカを読んでも、まだ反映されていない(レプリケーションラグ)ことがある
- 「書き込み直後の内容を、同じユーザーが読み取り専用のレプリカから読もうとして、まだ反映されておらず古いデータが見える」という問題は、非同期レプリケーションを使ったシステムで頻出するバグの原因になる。書き込み直後の読み取りだけはプライマリから行う、といった対策が必要になることがある
- 非同期レプリケーションでプライマリが故障すると、昇格するレプリカへ未伝播の書き込みは失われることがある。旧プライマリの隔離(書き込み再開による二重プライマリ防止)と、他レプリカの接続先切替も要る
- レプリカを増やせば増やすほど読み取り性能は上がるが、書き込み性能(プライマリの処理能力)自体はレプリカを増やしても向上しない。書き込みがボトルネックになっている場合、レプリケーションだけでは解決しない

## 実装例(コード)

```typescript
// アプリケーション側での読み書き振り分けの例(概念的なコード)
function getConnection(operation: "read" | "write") {
  return operation === "write" ? primaryConnection : pickReplicaConnection();
}
```
