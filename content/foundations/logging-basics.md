---
name: "ログの書き方の基礎(レベルと構造化)"
category: IT知識
subcategory: "ソフトウェア工学・開発プロセス"
summary: "プログラムの動きを記録するログは、重要度のレベルと、後から検索しやすい形で書く。秘密の情報は、書かない。"
claim: "ログは、書く量でなく、使えるかで決める。レベルを分け、必要な文脈を添え、秘密は書かない。"
operationSteps:
  - label: "何を知りたいかを決める"
    note: "障害のとき、原因をたどるために、どの出来事の記録が必要かを先に考える"
  - label: "重要度のレベルを付ける"
    note: "DEBUG(開発用の詳細)・INFO(通常の出来事)・WARNING(注意)・ERROR(失敗)などに分けて書く"
  - label: "文脈を添える"
    note: "日時・リクエストID・ユーザーID(個人が特定されない形)・対象のIDなど、原因を追える情報を添える"
  - label: "出力先とレベルを設定する"
    note: "本番は INFO 以上、調査時だけ DEBUG、のように、設定で切り替える。出力先はファイルや、集約サービスにする"
  - label: "秘密を書かない"
    note: "パスワード・トークン・カード番号などは、ログに出さない。必要なら、一部を伏せる"
quiz:
  - question: "ログに出力してはいけないものはどれか"
    choices:
      - "リクエストID"
      - "処理にかかった時間"
      - "ユーザーのパスワード"
    answer: 2
    explanation: "パスワードやトークンなどの秘密は、ログから漏れやすい。出力しない、または伏せる。"
visual:
  kind: tiers
  question: 1日のログは、レベルで絞ると何が残る?
  approx: 件数は目安の例(システムで大きく変わる)
  legend:
    - key: shown
      label: 表示される
      tone: cyan
      mark: ○
    - key: hidden
      label: 設定で出さない
      tone: gray
      mark: −
    - key: masked
      label: 秘密を伏せた
      tone: amber
      mark: 伏
  steps:
    - short: 知りたいことを決める
      focus:
        - debug
      verdict: 障害のとき原因をたどる記録が要る。DEBUGが大半を占める
    - short: レベルを付ける
      focus:
        - error
        - critical
      verdict: 重要度で分ける。ERRORは失敗、CRITICALは継続が難しい重大な失敗
    - short: 文脈を添える
      focus:
        - info
        - error
      verdict: 日時・リクエストID・対象IDを添えると、同じ処理の記録を結べる
    - short: 本番はINFO以上
      focus:
        - info
        - warn
        - error
        - critical
      state:
        debug: hidden
      verdict: ○ 本番はINFO以上に絞り、必要な記録がDEBUGに埋もれないようにする
    - short: 秘密を書かない
      focus:
        - error
      state:
        error: masked
      verdict: × パスワードやトークンは出さない。必要なら一部を伏せる
  summary: レベルで重要度を分け、文脈を添え、本番はINFO以上に絞る。秘密は書かない。
  scale:
    label: 1日の件数(対数の目安)
    ticks:
      - '1'
      - '10'
      - '100'
      - 1,000
      - 10,000
  columns:
    value: 件数
    extra: 文脈・扱い
  tiers:
    - id: debug
      label: DEBUG
      key: shown
      bar: 98
      value: 9,000件
      extra: 調査時だけ
    - id: info
      label: INFO
      key: shown
      bar: 72
      value: 800件
      extra: req_id付き
    - id: warn
      label: WARNING
      key: shown
      bar: 54
      value: 150件
      extra: ''
    - id: error
      label: ERROR
      key: shown
      bar: 41
      value: 45件
      extra: order_id付き
    - id: critical
      label: CRITICAL
      key: shown
      bar: 17
      value: 5件
      extra: 継続が難しい
tips:
  - ERRORは対応が必要な失敗だけに使うと、本当の失敗が埋もれにくい
  - 例外は握りつぶさず、スタックトレース付きで記録すると原因を追える
  - ループ内のログは頻度を考え、件数が膨らまないか確かめるとよい
---

## 概要

**ログ**は、プログラムが動いた記録で、障害のときに「何が起きたか」をたどる、ほぼ唯一の手がかりになる。ただし、何でも書けばよいわけではない。多すぎると、必要な記録が埋もれ、保管の費用も増える。少なすぎると、原因を追えない。ログの考え方は、システム全体の観測([オブザーバビリティの基礎](/foundations/observability-basics))の土台になる。

## 基礎文法

| レベル | 意味 | 例 |
| --- | --- | --- |
| DEBUG | 開発時の詳細 | 変数の値、処理の分岐 |
| INFO | 通常の出来事 | 起動した、注文を受け付けた |
| WARNING | 問題になりうる状況 | 再試行した、設定が既定値だった |
| ERROR | 処理の失敗 | 保存できなかった |
| CRITICAL | 継続が難しい重大な失敗 | データベースに接続できない |

- 検索・集計をしやすくするため、1行を、キーと値の組(JSONなど)にする**構造化ログ**が、広く使われる
- 同じリクエストに関わる記録を、同じ**リクエストID**で結ぶと、複数のサービスをまたいで追える

## つまずきやすい点

- パスワード・トークン・APIキー・個人情報を、ログに書かない。エラーの内容を、そのまま出力するときも、含まれていないか確認する
- ERRORでないものにERRORを使うと、本当の失敗が埋もれる。レベルは、対応が必要かで決める
- 例外を握りつぶして、何も書かないと、原因が追えない。例外は、スタックトレースを含めて記録する
- ループの中で大量に出力すると、性能に影響し、ディスクを圧迫する。出す頻度を、考える

## 実装例(コード)

```python
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("shop")

def pay(order_id, amount):
    log.info(json.dumps({"event": "pay_start", "order_id": order_id, "amount": amount}))
    try:
        if amount <= 0:
            raise ValueError("金額が不正")
        log.info(json.dumps({"event": "pay_ok", "order_id": order_id}))
    except ValueError:
        log.exception(json.dumps({"event": "pay_failed", "order_id": order_id}))  # スタックトレース付き

pay(1, 500)
pay(2, 0)
log.debug("この行は INFO 以上の設定なので出力されない")
```
