---
name: Infrastructure as Codeの基礎
category: IT知識
subcategory: クラウド
masteryBadge: advanced
summary: サーバーやネットワークの構成をコードとして記述し、バージョン管理・再現可能にする手法。
operationSteps:
  - label: インフラの構成をコードで記述する
    note: サーバー・ネットワーク等の定義をHCLやYAML等のファイルに書く
  - label: 差分をプランで確認する
    menuPath: "terraform plan"
    note: 実際に適用する前に、何が変更されるかを確認する
  - label: 変更を適用する
    menuPath: "terraform apply"
    note: プランに沿って実際のインフラへ変更が反映される
  - label: コードと実際の状態を同期させる
    note: 手動変更によるドリフトが起きないよう、常にコード経由で変更する運用を保つ
visual:
  columns:
    - id: code
      label: コードの定義
      tag: CODE
      tone: cyan
      units:
        cols: 3
        count: 3
        label: 定義された資源(バケット・サーバー・DB)
    - id: real
      label: 実際の状態
      tag: REAL
      tone: violet
      units:
        cols: 3
        count: 3
        label: 実際に存在する資源
  kind: compare
  question: コードの定義と実際のインフラは、どうそろう?
  steps:
    - cells:
        code:
          lit: 3
          note: バケット・サーバー・DB
          order: row
          text: 3つの資源を定義
        real:
          lit: 0
          order: all
          text: まだ何もない
      short: 記述
      verdict: 構成をHCLなどのコードに書く。この時点では実際には何も作られていない
    - cells:
        code:
          lit: 3
          order: all
          text: 定義は3つ
        real:
          lit: 0
          mark: fair
          note: terraform plan で確認
          order: all
          text: '差分: 3つ作成予定'
      short: プラン
      verdict: △ 適用前に差分を見る。作られるもの・消えるものをここで確かめる
    - cells:
        code:
          lit: 3
          mark: good
          order: all
          text: 定義は3つ
        real:
          lit: 3
          mark: good
          note: terraform apply
          order: row
          text: 実際に3つできた
      short: 適用
      verdict: ○ 確認したプランに沿って適用され、定義と実際がそろった
    - cells:
        code:
          lit: 3
          order: all
          text: 定義は3つのまま
        real:
          lit: 2
          mark: poor
          note: ドリフト(ずれ)が発生
          order: all
          text: 手動変更で1つ消えた
      short: 同期を保つ
      verdict: × コンソールで手動変更するとずれる。次回の適用で意図しない変更が起きる
  summary: 定義と実際の差分をプランで見てから適用する。変更は常にコード経由にし、秘密情報はコードに直書きしない。
tips:
  - 適用の前にプランの差分を読み、削除や置き換えが含まれていないか確かめる癖を付けるとよい
  - 緊急で手動変更したら、同じ内容をその日のうちにコードへ反映してずれを残さない
  - APIキーなどはコードに書かず、環境変数やシークレット管理から渡す形にする
---

## 概要

IaC(Infrastructure as Code)は、サーバー・ネットワーク・データベースといったインフラの構成を、手作業でクラウドのコンソール画面から設定するのではなく、コード(設定ファイル)として記述する手法。[バージョン管理](/foundations/git-branch-workflow)の対象にでき、レビュー・差分の確認・再現可能な構築が可能になる。

## 基礎文法

```hcl
# Terraformでの記述例(HCLという専用の言語)
resource "aws_s3_bucket" "assets" {
  bucket = "my-app-assets"
}

resource "aws_instance" "web" {
  ami           = "ami-12345678"
  instance_type = "t3.micro"
}
```

- 代表的なツール: Terraform(マルチクラウド対応)、AWS CloudFormation(AWS専用)、Pulumi(汎用プログラミング言語で記述)

## つまずきやすい点

- IaCで管理しているはずのインフラを、緊急対応などで手動でコンソールから変更してしまうと、コード上の定義と実際の状態(ドリフト)がずれてしまう。次にIaCツールを実行した際に、意図しない変更が適用されたり、逆に手動変更が取り消されたりする事故につながる
- IaCの適用(`terraform apply`のようなコマンド)は、実際のインフラに対する破壊的変更を含みうる。適用前に「何が変更されるか」のプラン(差分)を必ず確認する運用が重要になる
- IaCのコード自体に秘密情報(APIキー、パスワード)を直書きしてしまうと、[バージョン管理](/foundations/gitignore-basics)のリポジトリに機密情報が残ってしまう。環境変数や専用のシークレット管理サービスと組み合わせるのが基本

## 実装例(コード)

```bash
terraform plan   # 適用前に変更内容を確認する
terraform apply  # 実際にインフラへ変更を適用する
```
