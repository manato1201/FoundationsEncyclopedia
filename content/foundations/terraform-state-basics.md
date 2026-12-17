---
name: Terraformのstateの基礎
category: IT知識
subcategory: クラウド
summary: stateは、コードの定義と実際の資源を対応付ける台帳。失うと管理が壊れるため保管とロックが要る。
operationSteps:
  - label: コードに資源を定義する
    note: 作りたいインフラの姿をファイルに書く
  - label: applyで実資源とstateを作る
    note: 作成された資源のIDなどがstateに記録される
  - label: planで差分を計算する
    note: コード・state・実際の状態を突き合わせて差分を出す
  - label: stateを共有保管しロックする
    note: チームで同じ台帳を使い、同時実行の競合を防ぐ
visual:
  kind: zones
  question: コードと実資源は、何を介して対応付く?
  legend:
    - { key: def, label: 定義, tone: blue, mark: 定 }
    - { key: recorded, label: 台帳に記録済み, tone: green, mark: 記 }
    - { key: drift, label: ずれ, tone: pink, mark: × }
  zones:
    - { id: code, label: コード, note: 作りたい姿 }
    - { id: state, label: state, note: 対応付けの台帳 }
    - { id: real, label: 実際のクラウド, note: 実在する資源 }
  items:
    - { id: bucket, label: バケットの定義 }
    - { id: record, label: バケットのID記録 }
    - { id: actual, label: 実在するバケット }
  steps:
    - place: { bucket: code, record: state, actual: real }
      state: { bucket: def }
      verdict: コードには作りたい姿だけがある。実物との対応はまだ付いていない
    - state: { record: recorded, actual: recorded }
      highlight: [record, actual]
      verdict: ○ applyで実資源ができ、そのIDがstateに記録されて対応付く
    - state: { actual: drift }
      highlight: [actual, record]
      verdict: △ 手動で実物を変えると、stateの記録と食い違う。planはこの差分を出す
    - zoneFocus: [state]
      verdict: ○ stateはチームで共有保管し、ロックで同時applyの競合を防ぐ
  summary: stateは定義と実資源の台帳。共有保管とロック、秘密情報の扱いが要る。
tips:
  - stateはリモートに保管し、ロックを有効にして同時実行を防ぐ。
  - stateには秘密情報が入りうる。リポジトリに直接コミットしない。
  - stateを手で編集する前に、必ずバックアップを取ってから行う。
---

## 概要

Terraformの**state**は、「コード上のどの定義が、クラウド上のどの実資源に対応するか」を記録した台帳である。コードだけでは、既に存在する資源を更新すべきか、新しく作るべきか判断できない。その判断材料がstateである。

## 仕組み

- `terraform plan`: コード・state・実際の状態を突き合わせ、作成・変更・削除の差分を計算する
- `terraform apply`: 差分を適用し、結果をstateに書き戻す
- リモートバックエンド: stateをオブジェクトストレージなどに置き、チームで共有する。ロック機能で、複数人が同時にapplyして台帳を壊す事態を防ぐ

stateファイルはJSON形式で、資源のIDや属性が記録される。パスワードなどの属性値が平文で含まれることもあるため、保管場所のアクセス制御が重要になる。

## つまずきやすい点

- よくある誤解: 「stateは消してもコードから作り直せる」。stateを失うと対応付けが消え、既存資源を新規作成しようとしたり、管理対象から外れて放置されたりする。
- stateをGitにコミットすると、秘密情報の漏えいと、複数人での競合の両方の原因になる。リモート保管が基本である。
- コンソールで手動変更すると、実際の状態とstateがずれる(ドリフト)。次のplanで差分として現れるので、変更はコード経由にそろえる。

## 実装例(コード)

```hcl
# stateをリモートに保管する設定の例(概念図)
terraform {
  backend "s3" {
    bucket = "my-terraform-state"
    key    = "app/terraform.tfstate"
    region = "ap-northeast-1"
    # ロック用の設定は利用する方式に合わせて有効化する
  }
}
```

## まとめ

stateは定義と実資源をつなぐ台帳であり、IaC運用の要である。リモート保管、ロック、アクセス制御の3点を最初に整えると、チーム運用の事故を大きく減らせる。
