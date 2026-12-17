---
name: HTTP圧縮(gzip・Brotli)の基礎
category: IT知識
subcategory: Webの基礎
summary: HTMLやCSSなどのテキストを圧縮して送り、ブラウザが展開することで、転送量と表示時間を減らす仕組み。
operationSteps:
  - label: ブラウザが対応形式を伝える
    note: Accept-Encodingヘッダで、展開できる圧縮形式を申告する
  - label: サーバーが形式を選んで圧縮する
    note: gzipやBrotliなど、双方が対応する形式で縮める
  - label: 圧縮したまま送る
    note: Content-Encodingヘッダで形式を知らせて本文を送る
  - label: ブラウザが展開して表示する
    note: 元のテキストに戻してから描画に使う
  - label: 圧縮済みの画像はほぼ縮まない
    note: JPEGなどは既に圧縮されており、効果が小さい
visual:
  kind: bars
  question: "圧縮すると、ファイルごとの転送量はどう変わるのか?"
  approx: true
  unit: KB
  scaleLabel: "転送量(KB・目安)"
  max: 100
  legend:
    - { key: text, label: テキスト, tone: blue, mark: 文 }
    - { key: image, label: 圧縮済み画像, tone: violet, mark: 画 }
  bars:
    - { id: html, label: "HTML", tone: blue }
    - { id: css, label: "CSS", tone: cyan }
    - { id: js, label: "JS", tone: amber }
    - { id: img, label: "JPEG画像", tone: violet }
  steps:
    - short: "対応形式を伝える"
      values: { html: 100, css: 60, js: 80, img: 100 }
      labels: { html: "100KB", css: "60KB", js: "80KB", img: "100KB" }
      state: { html: text, css: text, js: text, img: image }
      callout: { value: "合計340KB", label: 圧縮前の転送量 }
      verdict: "圧縮前は合計340KB。ブラウザはAccept-Encodingで対応形式を申告する"
    - short: "形式を選んで圧縮(gzip例)"
      values: { html: 25, css: 15, js: 25, img: 98 }
      labels: { html: "25KB", css: "15KB", js: "25KB", img: "98KB" }
      focus: [html, css, js]
      callout: { value: "合計163KB", label: gzip例の転送量 }
      verdict: "テキストはおおむね4分の1程度まで縮む。画像はほぼ変わらない"
    - short: "圧縮したまま送る(Brotli例)"
      values: { html: 20, css: 12, js: 20, img: 98 }
      labels: { html: "20KB", css: "12KB", js: "20KB", img: "98KB" }
      focus: [html, css, js]
      callout: { value: "合計150KB", label: Brotli例の転送量 }
      verdict: "Content-Encodingで形式を知らせて送る。Brotli例はgzipより小さくなりやすいが、圧縮に時間がかかる場合がある"
    - short: "展開して表示"
      values: { html: 100, css: 60, js: 80, img: 100 }
      labels: { html: "展開後100KB", css: "展開後60KB", js: "展開後80KB", img: "展開後100KB" }
      callout: { value: 元どおり, label: 表示内容は圧縮前と同じ }
      verdict: "○ ブラウザが元の大きさに戻す。表示される内容は圧縮前と同じ"
    - short: "画像は縮まない"
      values: { html: 20, css: 12, js: 20, img: 98 }
      labels: { html: "20KB", css: "12KB", js: "20KB", img: "98/100KB" }
      focus: [img]
      callout: { value: "98/100KB", label: JPEGはほぼそのまま }
      verdict: "△ JPEGなど圧縮済みの形式は、重ねて圧縮してもほとんど小さくならない"
  summary: "HTTP圧縮はテキストの転送量を大きく減らす。形式はヘッダで交渉し、圧縮済みデータには効きにくい。"
tips:
  - 圧縮の対象はテキスト系に絞り、画像や動画など圧縮済みの形式は除外する
  - キャッシュと組み合わせるときは、形式ごとに別々に保存されるようVaryヘッダを付ける
  - 小さすぎる応答は圧縮の手間が勝つので、最低サイズのしきい値を設ける
---

## 概要

HTTP圧縮は、応答の本文をgzipやBrotliなどの形式で圧縮して送り、ブラウザ側で展開する仕組みである。HTML・CSS・JavaScript・JSONのようなテキストは繰り返しが多く、転送量が大きく減る。回線が細い環境ほど表示の速さに効く。

## 仕組み

1. ブラウザはリクエストの `Accept-Encoding` ヘッダで、展開できる形式を申告する。例: `Accept-Encoding: gzip, br`
2. サーバーは双方が対応する形式を選び、本文を圧縮する。静的ファイルはあらかじめ圧縮しておくこともできる
3. 応答の `Content-Encoding` ヘッダで形式を知らせ、圧縮した本文を送る
4. ブラウザは展開して元のテキストに戻し、描画に使う
5. JPEG画像や動画など、既に圧縮された形式は重ねて圧縮してもほとんど縮まない

図の数値は目安であり、実際の圧縮率は内容によって変わる。Brotliはgzipより小さくなりやすい一方、強い圧縮設定では圧縮に時間がかかるため、静的ファイルの事前圧縮と相性がよい。

## つまずきやすい点

- よくある誤解: 「圧縮すれば全部速くなる」。圧縮と展開にはCPU時間がかかるため、小さな応答や既に圧縮済みのデータでは、かえって遅くなることがある
- キャッシュに保存する場合は、圧縮形式ごとに別の応答として扱う必要がある。`Vary: Accept-Encoding` を付けないと、gzipを受け取れない相手に圧縮済み本文を渡す事故が起きうる
- 圧縮率が内容に依存することを悪用し、秘密情報を含む応答の長さから中身を推測する攻撃(BREACHなど)が知られている。秘密と利用者入力が混ざる応答では注意が要る
- サーバー設定で有効にしたつもりでも、プロキシやCDNの段で外れていることがある。実際の応答ヘッダで確認する

## 実装例(コード)

テキストがどれだけ縮むかは、標準ライブラリで確かめられる。繰り返しの多い文ほどよく縮む例である。

```python
import gzip

text = ("hello world " * 100).encode()
compressed = gzip.compress(text)
print(len(text))        # 1200
print(len(compressed))  # 43
```

実際のWebサーバーでは、設定で圧縮を有効化するのが一般的であり、アプリケーションコードで個別に圧縮することは少ない。

## まとめ

HTTP圧縮は、ヘッダで形式を交渉し、テキストの転送量を大きく減らす仕組みである。圧縮済みデータには効かず、キャッシュとの組み合わせではVaryヘッダが要点になる。[HTTPキャッシュの基礎](/foundations/http-caching-basics)と合わせて設定を確認するとよい。
