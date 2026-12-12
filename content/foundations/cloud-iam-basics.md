---
name: "クラウドのIAM(権限管理)の基礎"
category: IT知識
subcategory: "クラウド"
summary: "「誰が・どのリソースに・何をしてよいか」を決める仕組み。ユーザーやサービスに、必要な権限だけをポリシーで与える。"
claim: "IAM は、誰(プリンシパル)に、どの操作(アクション)を、どの対象(リソース)へ許すかを決める。"
operationSteps:
  - label: "操作する主体を決める"
    note: "人のユーザー、アプリやサーバー(ロールなど)を、プリンシパル(主体)として区別する"
  - label: "必要な操作を洗い出す"
    note: "「このバケットから読むだけ」のように、仕事に必要な最小の操作を、具体的に書き出す"
  - label: "ポリシーに許可を書く"
    note: "許可するアクションと、対象のリソースを、ポリシー(権限の文書)に記述する"
  - label: "主体にポリシーをひも付ける"
    note: "ユーザー・グループ・ロールに、ポリシーを付ける。付けられた権限だけが、有効になる"
  - label: "確認して見直す"
    note: "実際に使われている権限を、ログなどで点検し、使わない権限を外す"
quiz:
  - question: "ポリシーで明示的に許可されていない操作は、基本的にどう扱われるか"
    choices:
      - "許可される"
      - "拒否される"
      - "管理者の承認待ちになる"
    answer: 1
    explanation: "多くのクラウドの権限管理は、既定で拒否(暗黙の拒否)。許可を書いた操作だけが、通る。"
visual:
  colLabel: 対象(リソース)
  cols:
    - uploads/ の中
    - バケット全体(uploads/含む)
    - 他のバケット
  initial:
    - - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
  kind: grid
  legend:
    - key: allow
      label: 許可(Allow)
      mark: ○
      tone: green
    - key: deny
      label: 明示的な拒否(Deny)
      mark: ×
      tone: pink
    - key: implicit
      label: 書いていない=拒否
      mark: ・
      tone: gray
  question: アプリのロールは、どの操作ができるようになる?
  rowLabel: 操作(アクション)
  rows:
    - 読む GetObject
    - 書く PutObject
    - 消す DeleteObject
  steps:
    - cells:
        0,0: implicit
        0,1: implicit
        0,2: implicit
        1,0: implicit
        1,1: implicit
        1,2: implicit
        2,0: implicit
        2,1: implicit
        2,2: implicit
      short: 主体
      values:
        0,0: 拒否
        0,1: 拒否
        0,2: 拒否
        1,0: 拒否
        1,1: 拒否
        1,2: 拒否
        2,0: 拒否
        2,1: 拒否
        2,2: 拒否
      verdict: アプリ用のロールを作った直後は、何も許可されていないので全て拒否
    - focus:
        - 0,0
        - 1,0
      short: 洗い出し
      verdict: 仕事に要るのは uploads/ の読み書きだけ、と具体的に書き出す
    - cells:
        0,0: allow
        1,0: allow
        2,0: deny
        2,1: deny
      focus:
        - 0,0
        - 1,0
        - 2,0
        - 2,1
      short: ポリシー
      values:
        0,0: 許可
        1,0: 許可
        2,0: 拒否
        2,1: 拒否
      verdict: uploads/* への Get と Put だけ許可し、削除は明示的に拒否と書く
    - callout:
        label: 許可された範囲
        value: 2マス
      focus:
        - 0,0
        - 1,0
      short: ひも付け
      verdict: ○ ポリシーをロールに付けると、この2マスだけが有効になる
    - cells:
        1,0: implicit
      focus:
        - 1,0
      short: 見直し
      values:
        1,0: 拒否
      verdict: ログで使われていない Put を外す。許可は使う分だけに保つ
  summary: 既定は全て拒否で、ポリシーに書いたマスだけが開く。対象を接頭辞まで具体的に絞り、広いワイルドカードで範囲を広げず、使わない許可は外す。
tips:
  - 動かないときは全権限を付けず、拒否された操作名をログで確かめて1つずつ足すとよい
  - アプリには長期のアクセスキーでなく、ロールの一時的な認証情報を使う形にすると漏れたときの被害が小さい
  - 許可を足すときは対象をバケット全体でなく接頭辞まで絞れるか確かめる
---

## 概要

クラウドでは、サーバー・データベース・ストレージなど、多くのリソースを、インターネット越しに操作する。誰でも何でもできる状態は危険なので、**IAM**(Identity and Access Management)で、権限を管理する。考え方は、[最小権限の原則](/foundations/least-privilege-principle)が基本。サービスごとに用語は違うが、「主体・操作・対象」で考える点は共通している。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| プリンシパル | 操作する主体(人・アプリ・サービス) |
| ポリシー | 許可・拒否の規則を書いた文書 |
| ロール | 一時的に引き受ける権限のまとまり。アプリやサーバーに付ける |
| グループ | 人のユーザーを束ねて、まとめて権限を付ける単位 |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::example-bucket/*"
    }
  ]
}
```

上は、AWSのポリシーの書き方の例で、「`example-bucket`の中身を読むことだけを許可する」という意味。他のクラウドでも、用語や書式は違うが、同じ考え方で設定する。

## つまずきやすい点

- 動かないときに、全権限(管理者権限)を付けて解決したことにしない。必要な権限だけを足していく
- 長期に使えるアクセスキーは、漏れると被害が大きい。アプリやサーバーには、ロールで一時的な認証情報を使う方式が推奨される
- 人のユーザーには、多要素認証を有効にする([多要素認証の基礎](/foundations/mfa-basics))
- ワイルドカード(`*`)で広く許可すると、意図しない範囲にまで権限が及ぶ。対象のリソースを、具体的に指定する

## 実装例(コード)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::example-bucket/uploads/*"
    },
    {
      "Effect": "Deny",
      "Action": "s3:DeleteObject",
      "Resource": "arn:aws:s3:::example-bucket/*"
    }
  ]
}
```
