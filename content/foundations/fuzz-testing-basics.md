---
name: ファジング(ファズテスト)の基礎
category: Framework
subcategory: テスト・CI
summary: ランダムに変形した入力を大量に与えて、クラッシュや異常な挙動を見つけるテスト手法。想定外の入力への強さを確かめる。
operationSteps:
- label: 種になる入力を用意する
  note: 正常な入力例を出発点として用意する
- label: 入力を変形する
  note: バイトの書き換えや切り詰めなどで入力を少しずつ変える
- label: 対象に与えて実行する
  note: 変形した入力を大量に与え、クラッシュを監視する
- label: 異常な入力を記録する
  note: 落ちた入力を保存し、再現できる形で残す
- label: 最小化して修正する
  note: 落ちる最小の入力まで削り、原因を直して回帰テストに加える
visual:
  kind: sequence
  question: 想定外の入力で落ちる場所は、どう見つける?
  legend:
  - { key: mutate, label: 入力の変形, tone: blue, mark: 変 }
  - { key: crash, label: 異常の検出, tone: pink, mark: 落 }
  - { key: fix, label: 修正と回帰, tone: green, mark: 直 }
  actors:
  - { id: fuzzer, label: ファザー }
  - { id: target, label: 対象プログラム, note: パーサー等 }
  - { id: dev, label: 開発者 }
  messages:
  - { id: seed, from: dev, to: fuzzer, label: 正常な入力例を渡す, key: mutate }
  - { id: mutated, from: fuzzer, to: target, label: 変形した入力を大量に与える, key: mutate }
  - { id: crash, from: target, to: fuzzer, label: NULバイト入り入力で想定外の例外, key: crash }
  - { id: report, from: fuzzer, to: dev, label: 落ちた入力を最小化して報告, key: crash }
  - { id: regression, from: dev, to: target, label: 修正し、回帰テストに追加, key: fix }
  steps:
  - short: 種を用意
    send: [seed]
    verdict: 正常系の入力例が出発点になる
  - short: 変形して与える
    send: [mutated]
    verdict: バイト単位の変形を大量に試し、人手では思いつかない入力を作る
  - short: 異常を検出
    send: [crash]
    state: { target: crash }
    verdict: クラッシュや想定外の例外が起きた入力を捕まえる
  - short: 記録と最小化
    send: [report]
    verdict: 落ちる最小の入力まで削ると、原因の特定が速くなる
  - short: 修正と回帰
    send: [regression]
    state: { target: fix }
    verdict: ○ 直した入力は回帰テストに残し、二度と落ちないようにする
  summary: 変形した入力を大量に与えて異常を探すのがファジング。見つけた入力を最小化して回帰テストに残すまでが一連の流れ。
tips:
- 入力を受け付ける境界(パーサーやデコーダー)が特に有効な対象になる。
- カバレッジを見て変形を導く方式は、深い分岐にも到達しやすい。
- 見つけたクラッシュ入力は、修正後も回帰テストとして残すと再発を防げる。
---

## 概要

**ファジング(ファズテスト)**は、ランダムに変形した入力を大量に与えて、クラッシュや異常な挙動を見つけるテスト手法。人手で書くテストが「想定した入力」への確認であるのに対し、ファジングは「想定外の入力」への強さを確かめる。ファイル形式のパーサーや通信プロトコルの処理など、外部入力を受け付ける境界で特に有効。

## 仕組み

- 正常な入力例(種)を用意し、バイトの書き換え・切り詰め・繰り返しなどで変形する
- 変形した入力を対象に与え、クラッシュ・想定外の例外・タイムアウトを監視する
- カバレッジを測り、新しい分岐に到達した入力を次の変形の種にする方式は、深い処理にも到達しやすい
- 異常が起きた入力は保存し、再現する最小の形まで削ってから原因を調べる

## 具体例

HTTPリクエスト風の文字列を処理するパーサーに、種となる正常な入力の各バイトを順に書き換えた入力を与えていくと、先頭がNULバイトになった入力で想定外の例外が起きる、といった発見ができる。人手のテストでは「NULバイト入り」を思いつかないことが多いが、この例の範囲(1バイト置換)では機械的に全通り試せる。

## よくある誤解

- ファジングは正しさの証明ではない。見つからなかったことは、バグが無いことの保証にはならない
- 完全にランダムな入力だけでは、形式チェックの入口で弾かれて深部に届かないことが多い。種と変形の工夫が効く
- クラッシュだけが対象ではない。メモリ破壊の検出器と組み合わせると、落ちない異常も見つけられる

## 実装例(コード)

```python
def parse(data):  # 想定外の例外を出す不具合のあるパーサーの例
    if b"\x00" in data:
        raise ValueError("NUL byte")
    return data.split(b" ")[0]

seed = b"GET / HTTP"
found = None
for i in range(len(seed)):
    for v in range(256):
        data = seed[:i] + bytes([v]) + seed[i + 1:]
        try:
            parse(data)
        except ValueError:
            found = data
            break
    if found:
        break
print(found)  # b'\x00ET / HTTP'
```

## まとめ

ファジングは、想定外の入力で落ちる場所を機械的に探す手法。種の選び方と変形の導き方で到達範囲が変わり、見つけた入力を回帰テストに残すことで資産になる。
