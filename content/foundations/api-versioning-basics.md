---
name: "APIのバージョニングの基礎"
category: IT知識
subcategory: "ソフトウェア工学・開発プロセス"
summary: "APIを変更しても、既存の利用者が壊れないよう、版を分けて提供する考え方。"
claim: "APIの変更は、既存の利用者を壊さないよう、版を分けて出す。"
operationSteps:
  - label: "変更が既存の利用者を壊すかを判断する"
    note: "項目の削除や型の変更など、互換性を壊す変更かを確認する"
  - label: "互換性を保てる変更はそのまま追加する"
    note: "項目の追加など、既存の利用者に影響しない変更は、同じ版に入れる"
  - label: "壊れる変更は新しい版にする"
    note: "新しい版(v2など)として、別に提供する"
  - label: "古い版をしばらく併存させる"
    note: "利用者が移行する時間を確保するため、古い版も残す"
  - label: "廃止の予定を告知する"
    note: "古い版の終了の時期を、あらかじめ知らせて、段階的に終了する"
quiz:
  - question: "互換性を壊す変更をするときの方法として適切なものはどれか"
    choices:
      - "新しい版として分けて提供する"
      - "同じ版へ予告なしに入れる"
      - "何も知らせない"
    answer: 0
    explanation: "既存の利用者が移行できるよう、古い版を残して併存させる。"
visual:
  kind: zones
  question: 項目を消す変更を入れたら、既存の利用者はどうなる?
  legend:
    - key: user
      label: 利用者
      tone: blue
      mark: 人
    - key: add
      label: 互換な追加
      tone: green
      mark: +
    - key: breaking
      label: 互換性を壊す変更
      tone: pink
      mark: ×
    - key: old
      label: 古い版
      tone: gray
      mark: 旧
    - key: moved
      label: 移行済み
      tone: cyan
      mark: ○
  zones:
    - id: v1
      label: v1
      note: /v1/users
    - id: v2
      label: v2
      note: /v2/users
    - id: end
      label: 終了
      note: 廃止した版
  items:
    - id: ua
      label: 利用者A
    - id: ub
      label: 利用者B
    - id: uc
      label: 利用者C
    - id: field
      label: name項目を削除
    - id: newfield
      label: nickname項目を追加
  steps:
    - short: 壊すか判断
      place:
        ua: v1
        ub: v1
        uc: v1
        field: v1
      state:
        ua: user
        ub: user
        uc: user
        field: breaking
      highlight:
        - field
      verdict: × name項目の削除は、使っている利用者A・B・Cを壊す変更だと判断する
    - short: 追加はそのまま
      place:
        newfield: v1
      state:
        newfield: add
      highlight:
        - newfield
      verdict: ○ nickname項目の追加は互換なので、同じv1に入れられる
    - short: 新しい版へ
      place:
        field: v2
        uc: v2
      state:
        uc: moved
      zoneFocus:
        - v2
      verdict: 項目削除はv2として別に出し、準備できた利用者Cだけ先に移る
    - short: 併存させる
      highlight:
        - ua
        - ub
        - uc
      verdict: v1のA・Bとv2のCが併存する。移行の時間を確保できる
    - short: 廃止を告知
      place:
        ua: v2
        ub: v2
        newfield: end
      state:
        ua: moved
        ub: moved
        newfield: old
      verdict: 終了時期を告知してA・Bも移り終えたら、v1を計画的に終了する
  summary: 互換な追加は同じ版へ、壊す変更は新しい版へ。古い版は告知してから段階的に終了する。
tips:
  - 項目を消す前に、その項目を読む利用者がいないかログや問い合わせで確かめるとよい
  - 新しい版を出したら、古い版の終了予定日も同時に出すと移行が進みやすい
  - 項目の追加でも、変更内容を事前に知らせると想定外の項目で落ちる利用者を防げる
---

## 概要

公開したAPIを使う利用者は、こちらの都合で変更されると、動かなくなる。変更の影響を抑えるため、互換性を壊す変更は、新しい**版**として分けて提供する。

## 基礎文法

| 方式 | 例 |
| --- | --- |
| URLに含める | `/v1/users` → `/v2/users` |
| ヘッダーで指定する | `Accept: application/vnd.example.v2+json` |

## つまずきやすい点

- 互換性を壊す変更を、予告なしに同じ版へ入れない
- 版を増やしすぎると、保守する対象が増える。古い版を、計画的に終了する
- 項目の追加でも、利用者のコードが想定外の項目に対応できない場合がある。変更の内容を、事前に知らせる

## 実装例(コード)

```http
GET /v2/users/1 HTTP/1.1
Host: api.example.com
```
