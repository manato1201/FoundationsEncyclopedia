---
name: XSS(クロスサイトスクリプティング)の基礎
category: IT知識
subcategory: セキュリティ
masteryBadge: review
summary: 悪意あるスクリプトを他人のブラウザ上で実行させる攻撃手法。Webアプリの最も基本的な脆弱性の1つ。
operationSteps:
  - label: 攻撃者が悪意あるスクリプトを入力する
    note: "掲示板の投稿欄等に <script>...</script> を含む文字列を送信する"
  - label: サーバーがエスケープせずに保存・表示する
    note: 脆弱性があると、入力値がそのままHTMLとして埋め込まれてしまう
  - label: 被害者のブラウザがスクリプトを実行する
    note: ページを開いた別のユーザーのブラウザ上で、攻撃者のスクリプトが実行される
  - label: Cookie窃取等の被害が発生する
    note: HttpOnlyでないCookieの窃取や、意図しない操作の実行につながる
visual:
  kind: sequence
  question: "攻撃者のスクリプトが、なぜ別の人のブラウザで動く?"
  legend:
    - { key: "attack", label: "攻撃者の入力", tone: "amber", mark: "!" }
    - { key: "view", label: "ふつうの閲覧", tone: "blue", mark: "→" }
    - { key: "bad", label: "脆弱な処理・被害", tone: "pink", mark: "×" }
  actors:
    - { id: "attacker", label: "攻撃者" }
    - { id: "site", label: "サイト", note: "掲示板など" }
    - { id: "victim", label: "被害者のブラウザ" }
  messages:
    - { id: "post", from: "attacker", to: "site", label: "投稿", note: "投稿欄に、<script>…</script> を含む文字列を送る", key: "attack" }
    - { id: "store", from: "site", to: "site", label: "エスケープせずに保存・表示", note: "入力値が、そのまま HTML として埋め込まれてしまう", key: "bad" }
    - { id: "open", from: "victim", to: "site", label: "ページを開く", key: "view" }
    - { id: "page", from: "site", to: "victim", label: "HTML(スクリプト入り)", key: "bad" }
    - { id: "run", from: "victim", to: "victim", label: "スクリプトを実行", note: "別のユーザーのブラウザ上で、攻撃者のスクリプトが動く", key: "bad" }
    - { id: "steal", from: "victim", to: "attacker", label: "Cookieなどを送る・操作させる", note: "HttpOnlyでないCookieの窃取や、意図しない操作の実行につながる", key: "bad" }
  steps:
    - short: "投稿"
      send: ["post"]
      verdict: "攻撃者が、スクリプトを含む文字列を入力する"
    - short: "保存・表示"
      send: ["store"]
      verdict: "× エスケープしないと、入力がそのまま HTML になる"
    - short: "実行"
      send: ["open", "page", "run"]
      verdict: "× ページを開いた別のユーザーのブラウザが、スクリプトを実行する"
    - short: "被害"
      send: ["steal"]
      verdict: "× HttpOnlyでないCookieの窃取や、被害者としての意図しない操作につながる"
  summary: "本質的な対策は、表示する瞬間のエスケープ(textContent など)。入力の制限だけでは防げない。CSP で被害を減らせる。"
tips:
  - ユーザー入力を表示するときは、innerHTMLではなくtextContentで入れるとよい
  - dangerouslySetInnerHTMLには信頼できるコンテンツだけを渡し、ユーザー入力を渡さないとよい
  - 表示箇所を洗うときは、フォームだけでなくクエリパラメータやリファラーも含めるとよい
---

## 概要

XSS(Cross-Site Scripting)は、攻撃者が用意したスクリプトを、被害者のブラウザ上で実行させる攻撃。掲示板の投稿欄やプロフィール欄のように、ユーザーが入力した内容をそのままページに表示するような箇所に、エスケープ処理を怠った脆弱性があると発生する。

## 基礎文法

脆弱なコードの例:

```html
<!-- ユーザー入力をそのままHTMLとして埋め込んでしまっている -->
<div>{{ userComment }}</div>
<!-- userCommentが <script>alert('攻撃成功')</script> だった場合、実行されてしまう -->
```

対策の基本はエスケープ処理:

```javascript
// テキストとして安全に挿入する(HTMLとして解釈させない)
element.textContent = userComment; // innerHTML ではなく textContent を使う
```

## つまずきやすい点

- ReactやVueのようなモダンなフレームワークは、デフォルトで出力をエスケープしてくれる(本図鑑の`dangerouslySetInnerHTML`のような名前が付いたAPIは、その安全策を意図的にバイパスすることを警告する命名になっている)。信頼できないユーザー入力をこの種のAPIに渡すのは避けるべき
- 入力時のバリデーション(禁止文字のチェック等)だけではXSSを防げない。表示する瞬間(出力時)にエスケープすることが本質的な対策であり、「入力を制限したから安全」という思い込みは危険
- URLのクエリパラメータやリファラーのような、ユーザーが直接フォームに入力していない値も攻撃の入り口になりうる(反射型XSS)。「フォームからの入力だけ気をつければよい」という認識は不十分

## 実装例(コード)

```jsx
// 危険: userInputに悪意あるHTMLが含まれると実行されてしまう
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// 安全: 信頼できるコンテンツ(ビルド時に生成した自サイトのMarkdown等)にのみ限定して使う
<div dangerouslySetInnerHTML={{ __html: trustedMarkdownHtml }} />
```
