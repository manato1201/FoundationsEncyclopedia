---
name: URLエンコード(パーセントエンコーディング)の基礎
category: IT知識
subcategory: Webの基礎
summary: URLに直接書けない文字を、%と16進数2桁の形に置き換えて安全に運ぶための符号化。
operationSteps:
  - label: 元の文字列を用意する
    note: 空白や記号、日本語を含む検索語など
  - label: encodeURIComponentで符号化する
    note: URLの中で特別な意味を持つ文字を%形式に変える
  - label: URLへ組み立てる
    note: クエリパラメータの値として安全に埋め込める
  - label: 受け側で元に戻す
    note: decodeURIComponentで元の文字列に復元できる
visual:
  kind: trace
  question: "検索語の空白や&は、URLの中でどう扱われるのか?"
  language: javascript
  code: |
    const q = "a b&c=日本";
    const enc = encodeURIComponent(q);
    const url = "/search?q=" + enc;
    const back = decodeURIComponent(enc);
  vars:
    - { id: q, label: "q(元の検索語)" }
    - { id: enc, label: "enc(符号化後)" }
    - { id: url, label: "url(組み立て後)" }
    - { id: back, label: "back(復元後)" }
  panes: [vars]
  steps:
    - short: "元の文字列"
      line: 1
      set: { q: "a b&c=日本" }
      verdict: "空白や&や=は、URLの中では区切りなどの特別な意味を持つ"
    - short: "符号化する"
      line: 2
      set: { enc: "a%20b%26c%3D%E6%97%A5%E6%9C%AC" }
      verdict: "空白は%20、&は%26、=は%3Dに置き換わる。日本語はUTF-8のバイトごとに%形式になる"
    - short: "URLへ組み立てる"
      line: 3
      set: { url: "/search?q=a%20b%26c%3D%E6%97%A5%E6%9C%AC" }
      verdict: "○ 区切り文字と混ざらないため、値として安全に埋め込める"
    - short: "元に戻す"
      line: 4
      set: { back: "a b&c=日本" }
      verdict: "受け側で復号すれば、元の検索語がそのまま戻る"
  summary: "URLエンコードは、特別な意味を持つ文字を%形式へ置き換え、値と区切りを取り違えないようにする符号化である。"
tips:
  - クエリの値にはencodeURIComponentを使い、URL全体用とは使い分ける
  - 符号化済みの文字列をもう一度符号化すると%が%25になり、二重符号化の事故になる
  - 受け取った値は、使う前に復号が済んでいるかを確認してから扱う
---

## 概要

URLには、空白や日本語をそのまま書けない。また `&` や `=` のような文字は、クエリパラメータの区切りとして特別な意味を持つ。URLエンコード(パーセントエンコーディング)は、こうした文字を `%` と16進数2桁の形に置き換え、値として安全に運べるようにする符号化である。

## 仕組み

図の例では、検索語 `a b&c=日本` が次のように変換される。

- 空白 → `%20`
- `&` → `%26`(区切りと誤解されないように)
- `=` → `%3D`
- `日` → `%E6%97%A5`(UTF-8で表した3バイトを、それぞれ%形式にしたもの)

JavaScriptでは、値の符号化に `encodeURIComponent`、復号に `decodeURIComponent` を使う。URL全体を対象にする `encodeURI` は、`/` や `&` などの区切り文字を変換しないため、値の符号化には向かない。

フォーム送信の形式(application/x-www-form-urlencoded)では、空白が `+` で表されることがある。これはクエリ文字列の文脈での約束であり、パスの部分では `+` は単なるプラス記号として扱われる。

## つまずきやすい点

- よくある誤解: 「URLエンコードは暗号化」。誰でも復号できる単なる符号化であり、秘密を守る効果はない
- 符号化を忘れると、検索語の中の `&` がパラメータの区切りとして解釈され、値が途中で切れたり、意図しないパラメータが増えたりする
- 逆に、符号化済みの文字列をもう一度符号化すると `%` 自体が `%25` になり、受け側で復号しても `%20` のような文字列が残る二重符号化になる
- 復号を自分で行う必要がある場面と、フレームワークが済ませてくれる場面がある。二重復号や復号忘れは、境界を確認しないと起きやすい

## 実装例(コード)

```javascript
const q = "a b&c=日本";
const enc = encodeURIComponent(q);
console.log(enc);   // a%20b%26c%3D%E6%97%A5%E6%9C%AC

const url = "/search?q=" + enc;
console.log(decodeURIComponent(enc));   // a b&c=日本
```

URLの組み立てには `URL` と `URLSearchParams` を使うと、値の符号化を自動で行ってくれる。

```javascript
const params = new URLSearchParams({ q: "a b&c=日本" });
console.log("/search?" + params.toString());
// /search?q=a+b%26c%3D%E6%97%A5%E6%9C%AC (空白は%20ではなく+になる)
```

## まとめ

URLエンコードは、区切り文字や書けない文字を%形式に置き換え、値を安全に運ぶ符号化である。値には `encodeURIComponent`、組み立てには `URLSearchParams` を使い、二重符号化に注意する。[URLの構造の基礎](/foundations/url-structure-basics)と合わせて読むと理解が深まる。
