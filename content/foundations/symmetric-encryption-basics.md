---
name: 共通鍵暗号(AES)の基礎
category: IT知識
subcategory: セキュリティ
summary: 暗号化と復号に同じ鍵を使う方式。高速だが、鍵をどう安全に渡すかが課題になる。
operationSteps:
  - label: 共通鍵を用意する
    note: 送信側と受信側が同じ鍵を持つことが前提
  - label: 鍵で平文を暗号化する
    note: AES等の方式で、鍵なしでは読めない形にする
  - label: 暗号文を送る
    note: 盗聴されても鍵がなければ中身は分からない
  - label: 同じ鍵で復号する
    note: 改ざん検知付きの方式なら、書き換えも検出できる
visual:
  kind: sequence
  question: "同じ鍵を持つ2人の間で、平文はどう運ばれる?"
  legend:
    - { key: key, label: "共通鍵K", tone: amber, mark: "鍵" }
    - { key: cipher, label: "暗号文", tone: blue, mark: "暗" }
    - { key: plain, label: "平文", tone: green, mark: "平" }
  actors:
    - { id: sender, label: "送信側", note: "鍵Kを持つ" }
    - { id: watcher, label: "盗聴者", note: "通信路を見る" }
    - { id: receiver, label: "受信側", note: "同じ鍵Kを持つ" }
  messages:
    - { id: keys, from: sender, to: sender, label: "共通鍵Kを用意", key: key }
    - { id: keyr, from: receiver, to: receiver, label: "同じ鍵Kを持つ", key: key }
    - { id: enc, from: sender, to: sender, label: "\"hello\"+K→暗号文", note: "AES等で暗号化", key: cipher }
    - { id: send, from: sender, to: receiver, label: "暗号文を送る", note: "盗聴されうる通信路を通る", key: cipher }
    - { id: watch, from: watcher, to: watcher, label: "見えても読めない", note: "鍵Kがなければ中身は分からない", key: cipher }
    - { id: dec, from: receiver, to: receiver, label: "暗号文+K→\"hello\"", note: "改ざん検知付きなら書き換えも検出", key: plain }
  steps:
    - short: "鍵の共有"
      send: [keys, keyr]
      state: { sender: key, receiver: key }
      verdict: "△ 前提は両端が同じ鍵を持つこと。鍵の受け渡しを盗まれると全部読まれる"
    - short: "暗号化"
      send: [enc]
      state: { sender: cipher }
      verdict: "平文\"hello\"は鍵Kで暗号文に変わる。通信路に出るのは暗号文だけ"
    - short: "送信"
      send: [send, watch]
      state: { watcher: cipher }
      verdict: "暗号文は通信路で盗聴されても、鍵がなければ中身は分からない"
    - short: "復号"
      send: [dec]
      state: { receiver: plain }
      verdict: "○ 受信側の同じ鍵で復号して平文に戻る。鍵共有は公開鍵方式の鍵交換と組み合わせるのが定石"
  summary: "共通鍵暗号は速いが鍵配送が課題。実務では公開鍵方式の鍵交換で共通鍵を共有し、本文は共通鍵で守る。"
tips:
  - 暗号化にはAES-GCMのような改ざん検知付きの方式を選び、IVは毎回新しく生成する
  - 鍵をソースコードやリポジトリに書かず、鍵管理サービスや環境変数等で分離する
  - パスワードから鍵を作る場合は、専用の鍵導出関数を使い単純なハッシュで代用しない
---

## 概要

共通鍵暗号は、暗号化と復号に同じ鍵を使う方式。代表格のAESは高速で、大容量データの暗号化に向く。一方で「その鍵を相手へどう安全に渡すか」という鍵配送問題が常につきまとう。

## 仕組み

- 鍵長はAESで128/192/256ビット。鍵を知らない者が総当たりで解くことは現実的でない
- 同じ平文でも毎回違う暗号文になるよう、IV(初期化ベクトル)やノンスを毎回新しく使う
- AES-GCMのような認証付き暗号は、復号時に改ざんを検出できる。現在の標準的な選択
- TLSでは、(EC)DHE等の鍵交換で共通鍵を安全に共有し、実際の通信は共通鍵暗号で高速に守る組み合わせが使われる

## つまずきやすい点

- IVやノンスを同じ鍵で再利用すると、方式によっては平文が漏れる。ランダム生成かカウンタ等で、同じ鍵では重複させない
- 暗号化だけでは改ざんを防げない。認証付き暗号か、別途MAC(メッセージ認証コード)が必要
- 自分で暗号方式を発明しない。標準ライブラリの実績ある方式を使う
- 鍵を失うと復号できない。鍵の保管とバックアップは暗号化設計の一部

## 実装例(コード)

Node.js標準のcryptoでAES-256-GCMを使う例:

```javascript
const crypto = require("crypto");
const key = crypto.randomBytes(32);       // 256ビットの共通鍵
const iv = crypto.randomBytes(12);        // 毎回新しく生成する

const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const enc = Buffer.concat([cipher.update("hello", "utf8"), cipher.final()]);
const tag = cipher.getAuthTag();          // 改ざん検知用のタグ

const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
decipher.setAuthTag(tag);
const dec = Buffer.concat([decipher.update(enc), decipher.final()]);
console.log(dec.toString()); // "hello"
```
