---
name: Webhookの基礎
category: IT知識
subcategory: Webの基礎
summary: 出来事が起きたときに、提供側が利用側のURLへHTTPで通知を送る仕組み。聞きに行く方式の逆向き。
operationSteps:
  - label: 通知先URLを登録する
    note: 出来事が起きたら送ってほしい住所を伝えておく
  - label: 出来事が起きて通知が送られる
    note: 提供側からHTTPリクエストが届く
  - label: 署名を検証して受け取る
    note: 本物かどうかを確かめ、すぐに応答を返す
  - label: 失敗したら再送される
    note: 応答がなければ、間隔を空けて送り直されることが多い
  - label: 重複に備えて処理する
    note: 同じ通知が2回届いても壊れないようにする
visual:
  kind: timeline
  question: "決済完了の知らせは、聞きに行かなくてもどう届くのか?"
  duration: 60
  unit: 秒
  tick: 10
  tracks:
    - { id: sender, label: "提供側", tone: blue }
    - { id: receiver, label: "利用側", tone: green }
  events:
    - { id: register, t: 0, label: "URL登録", track: receiver, hidden: true }
    - { id: event, t: 10, label: "決済完了", track: sender, hidden: true }
    - { id: post1, t: 12, label: "POST通知", track: sender, hidden: true }
    - { id: fail, t: 14, label: "500で失敗", track: receiver, hidden: true }
    - { id: retry, t: 35, label: "再送", track: sender, hidden: true }
    - { id: ok, t: 37, label: "200で受付", track: receiver, hidden: true }
    - { id: dup, t: 50, label: "同じ通知が再着", track: receiver, hidden: true }
  steps:
    - short: "URL登録"
      playhead: 0
      reveal: [register]
      focus: [register]
      verdict: "利用側は、通知を受け取るURLをあらかじめ登録しておく"
    - short: "出来事と通知"
      playhead: 12
      reveal: [event, post1]
      focus: [post1]
      verdict: "決済が完了した瞬間に、提供側からHTTPリクエストが送られてくる"
    - short: "検証して受付"
      playhead: 14
      reveal: [fail]
      focus: [fail]
      verdict: "△ 署名を検証して受け付ける。ここでは処理に失敗し500を返した例"
    - short: "再送される"
      playhead: 37
      reveal: [retry, ok]
      focus: [ok]
      verdict: "失敗とみなされると、間隔を空けて再送される。再送間隔は提供側の仕様による"
    - short: "重複に備える"
      playhead: 50
      reveal: [dup]
      focus: [dup]
      verdict: "○ 同じ通知が複数回届く前提で、イベントIDを見て二重処理を防ぐ"
  summary: "Webhookは出来事の発生側から通知を押し出す方式。再送と重複を前提に受け口を作ることが要点である。"
tips:
  - 受け口では重い処理をせず、受け付けたらすぐ応答し、本処理は後ろに回す
  - 署名検証は加工前の生の本文に対して行い、なりすましの通知を弾く
  - イベントIDを保存しておき、同じ通知の二重処理を防ぐ
---

## 概要

Webhookは、出来事が起きたときに提供側が利用側のURLへHTTPリクエストを送って知らせる仕組みである。決済完了、コードのプッシュ、フォーム送信などをきっかけに使われる。利用側が定期的に聞きに行くポーリングと逆向きで、出来事の発生をほぼ即座に知れる。

## 仕組み

1. 利用側は、通知を受け取るURLと、知りたい出来事の種類を登録する
2. 出来事が起きると、提供側がそのURLへPOSTリクエストを送る。本文には出来事の種類や対象のIDなどがJSONで入ることが多い
3. 利用側は署名を検証して本物であることを確かめ、成功を表す応答(200番台)を返す
4. 応答が失敗や時間切れだった場合、提供側は間隔を空けて再送することが多い。再送の回数や間隔は提供側の仕様による
5. 再送の仕組み上、同じ通知が複数回届くことや、順序が入れ替わることがある

署名は、共有シークレットで本文から計算した値(HMACなど)がヘッダに付いてくる形が一般的である。受け口は同じ計算をして一致するか確かめる。

## つまずきやすい点

- よくある誤解: 「通知は1回だけ、順番どおりに届く」。再送がある以上、重複と順序の入れ替わりは起こりうる。イベントIDで重複を弾き、状態は通知の順序ではなく最新のデータで判断する
- 受け口で重い処理をすると応答が遅れ、提供側が失敗とみなして再送してくる。受け付けたらすぐ応答し、本処理はキューなどに回す
- 署名検証を、JSONとして解釈し直した後のデータに対して行うと、空白や項目順の違いで一致しなくなる。受け取った生の本文に対して検証する
- 通知先URLはインターネットから到達できる必要がある。開発中はトンネルツール等で一時的に公開するか、提供側のテスト送信機能を使う

## 実装例(コード)

HMAC-SHA256の署名が16進文字列で届く場合の検証関数の例である。共有シークレットは環境変数などから渡す。

```python
import hashlib
import hmac

def verify_signature(raw_body: bytes, signature: str, secret: str) -> bool:
    expected = hmac.new(
        secret.encode(), raw_body, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
```

比較に通常の等号ではなく `compare_digest` を使うのは、比較にかかる時間から正解を推測される攻撃を避けるためである。

## まとめ

Webhookは、出来事の発生側から通知を押し出すことで、ポーリングなしに即時連携を実現する。再送・重複・順序の入れ替わりを前提に、署名検証と冪等な処理を備えた受け口を作ることが要点である。
