---
name: HMACの基礎
category: IT知識
subcategory: セキュリティ
summary: 共通の秘密鍵とハッシュ関数を組み合わせ、メッセージが改ざんされていないことを確かめる仕組み。
operationSteps:
  - label: 秘密鍵を共有する
    note: 送る側と受け取る側だけが同じ鍵を持つ
  - label: メッセージからHMACを計算する
    note: 鍵と本文を混ぜてハッシュ値を出す
  - label: 受け手が再計算して比べる
    note: 本文に添えた署名と再計算値を比べる。鍵そのものは送らない
  - label: 改ざん時は不一致で破棄する
    note: 再計算値が署名と合わなければ処理しない
visual:
  kind: trace
  question: 本文を1文字変えると、署名の照合はどうなる?
  language: python
  code: |
    import hmac, hashlib
    key = b"secret-key"
    body = b'{"amount":1000}'
    sig = hmac.new(key, body, hashlib.sha256).hexdigest()
    print(sig[:16])
    ok = hmac.compare_digest(
        sig, hmac.new(key, body, hashlib.sha256).hexdigest())
    print(ok)
    tampered = b'{"amount":9999}'
    ng = hmac.compare_digest(
        sig, hmac.new(key, tampered, hashlib.sha256).hexdigest())
    print(ng)
  vars:
    - { id: key, label: key(秘密鍵) }
    - { id: body, label: body(本文) }
    - { id: sig, label: sig(署名) }
    - { id: ok, label: ok }
    - { id: ng, label: ng }
  panes: [vars, output]
  steps:
    - short: 鍵と本文
      line: 3
      set: { key: "b\"secret-key\"", body: "b'{\"amount\":1000}'" }
      verdict: 鍵は送受信者だけが持つ。公開してよい情報ではない
    - short: 署名を計算
      line: 5
      set: { sig: "f57022cb7095403b…" }
      output: "f57022cb7095403b"
      verdict: 鍵と本文から決まる値なので、鍵を知らない者は同じ署名を作れない
    - short: 照合が一致
      line: 8
      set: { ok: "True" }
      output: "True"
      verdict: ○ 同じ鍵と本文で再計算すると一致する。本文は改ざんされていない
    - short: 改ざんを検出
      line: 12
      set: { ng: "False" }
      output: "False"
      verdict: × 金額を書き換えると再計算値が変わり、署名と合わなくなる
  summary: HMACは鍵付きハッシュ。再計算して比べることで改ざんを検出する。
tips:
  - 署名の比較には通常の等号でなく、定数時間比較の関数を使う。
  - 鍵は推測しにくい長いランダム値にし、コードやリポジトリに置かない。
  - HMACは暗号化ではない。本文を隠したい場合は別の仕組みと組み合わせる。
---

## 概要

HMAC(Hash-based Message Authentication Code)は、共通の**秘密鍵**とハッシュ関数を使って、メッセージの完全性(改ざんされていないこと)と、鍵を持つ相手が作ったことを確かめる仕組み。Webhookの署名検証やAPIリクエストの署名などで使われる。

単なるハッシュ値(例: SHA-256)だけでは不十分である。攻撃者も同じ計算ができるため、本文を書き換えてハッシュも作り直せてしまう。鍵を混ぜることで、鍵を知らない者は正しい署名を作れなくなる。

## 仕組み

1. 送る側が、鍵と本文からHMACを計算し、本文と署名を送る
2. 受け取る側が、自分の鍵と届いた本文からHMACを再計算する
3. 2つの値を比べ、一致した場合だけ処理を続ける

署名の比較には、比較にかかる時間から少しずつ正解を推測される攻撃を避けるため、定数時間比較(Pythonの`hmac.compare_digest`など)を使う。

## つまずきやすい点

- よくある誤解: 「HMACで暗号化される」。HMACは本文を隠さない。本文は平文のまま送られることが多い。
- 公開鍵暗号によるデジタル署名とは違い、検証にも同じ秘密鍵が必要。鍵を持つ者は署名も作れるため、第三者への証明には向かない。
- 署名対象の範囲(本文だけか、時刻やパスも含むか)を送受信者で正確にそろえないと、正しい相手でも照合に失敗する。
- 古い正しいリクエストを再送するリプレイ攻撃は、HMACだけでは防げない。時刻や一度きりの値を含めて有効範囲を区切る設計が要る。

## 実装例(コード)

```python
import hmac, hashlib

key = b"secret-key"
body = b'{"amount":1000}'
sig = hmac.new(key, body, hashlib.sha256).hexdigest()
print(sig)
# f57022cb7095403bdef23f86d348ed853580f96f918673a61e967ee5ee0a12dc

same = hmac.new(key, body, hashlib.sha256).hexdigest()
print(hmac.compare_digest(sig, same))  # True
```

## まとめ

HMACは「鍵付きのハッシュ」で、改ざん検出と送信者の確認に使う。暗号化や第三者への証明とは役割が違う点を押さえると、使いどころを誤らない。
