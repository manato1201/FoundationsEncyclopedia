---
name: Next.jsでの環境変数の扱い
category: Framework
subcategory: Web(Next.js等)
summary: サーバー専用の変数と、ブラウザにも公開される変数を、NEXT_PUBLIC_プレフィックスで区別する仕組み。
operationSteps:
  - label: "環境変数のファイルを用意する"
    note: "`.env.local` に、値を書く(Gitには入れない)"
  - label: "サーバー専用の変数を使う"
    note: "プレフィックスなしの変数は、サーバー側でだけ読める"
  - label: "公開する変数にはプレフィックスを付ける"
    note: "`NEXT_PUBLIC_` で始まる変数は、ブラウザへ渡される"
  - label: "ビルド時に値が埋め込まれる"
    note: "公開する変数は、ビルド時にコードへ埋め込まれる"
  - label: "秘密の値を公開しない"
    note: "APIキーなどの秘密は、プレフィックスを付けない"
visual:
  items:
    - id: dburl
      label: DATABASE_URL
    - id: analytics
      label: NEXT_PUBLIC_ANALYTICS_ID
  kind: zones
  legend:
    - key: secret
      label: 秘密
      mark: 秘
      tone: pink
    - key: public
      label: 公開可
      mark: 公
      tone: green
  question: DATABASE_URLとNEXT_PUBLIC_付きの変数は、どこまで届く?
  steps:
    - highlight:
        - dburl
        - analytics
      place:
        analytics: envfile
        dburl: envfile
      short: ファイルを用意
      state:
        analytics: public
        dburl: secret
      verdict: ○ 値は.env.localに置きGitへ入れない
    - highlight:
        - dburl
      place:
        dburl: server
      short: サーバー専用
      verdict: ○ プレフィックスなしはサーバー側でだけ読める
      zoneFocus:
        - server
    - highlight:
        - analytics
      place:
        analytics: bundle
      short: 公開変数
      verdict: ○ NEXT_PUBLIC_付きだけがブラウザへ渡る
      zoneFocus:
        - bundle
    - highlight:
        - analytics
      short: ビルドで埋込
      verdict: △ 公開変数はビルド時に固定され実行時に変わらない
      zoneFocus:
        - bundle
    - highlight:
        - dburl
      short: 秘密を守る
      verdict: × APIキーにNEXT_PUBLIC_を付けると平文で公開される
      zoneFocus:
        - server
  summary:
    columns:
      - 読める場所
      - 注意
    note: ホスティング側でも環境変数を別途設定する
    rows:
      - cells:
          - ○ サーバーのみ
          - 秘密情報はこちら
        label: プレフィックスなし
      - cells:
          - △ ブラウザにも公開
          - 変更には再ビルドが要る
        label: NEXT_PUBLIC_付き
    title: プレフィックスの意味
  zones:
    - id: envfile
      label: .env.local
      note: Gitには入れない
    - id: server
      label: サーバー
      note: Server Component
    - id: bundle
      label: ブラウザのJS
      note: 誰でも閲覧できる
tips:
  - 変数を足す前に「公開してよいか」を決め、秘密にはNEXT_PUBLIC_を付けない
  - 公開変数の値を変えたら、再ビルドしないと反映されない点で確かめる
  - ビルド時に必要な変数はnext.config.tsで、実行時だけの変数は利用箇所で検証する
---

## 概要

Next.jsは[環境変数の基礎](/foundations/environment-variables-basics)で扱った一般的な環境変数の仕組みに加え、「サーバー側でのみ参照可能な変数」と「ブラウザ側のコードにも埋め込まれる変数」を明確に区別する独自のルールを持つ。`NEXT_PUBLIC_`というプレフィックスが付いた変数だけが、ビルド時にクライアント側のバンドルにも含まれる。

## 基礎文法

```
# .env.local
DATABASE_URL=postgresql://localhost/mydb       # サーバー側のみ
NEXT_PUBLIC_ANALYTICS_ID=UA-XXXXXXXXX            # クライアント側にも公開される
```

```typescript
// Server Component内: どちらの変数にもアクセスできる
const dbUrl = process.env.DATABASE_URL;

// Client Component内: NEXT_PUBLIC_プレフィックスの変数のみアクセス可能
const analyticsId = process.env.NEXT_PUBLIC_ANALYTICS_ID;
```

## つまずきやすい点

- APIキーやデータベースの接続文字列のような秘密情報に、誤って`NEXT_PUBLIC_`を付けてしまうと、ビルド後のJavaScriptファイルに平文で埋め込まれ、ブラウザの開発者ツールから誰でも閲覧できてしまう。「公開してよい情報かどうか」を必ず意識してプレフィックスを付ける必要がある
- `NEXT_PUBLIC_`付きの環境変数は、ビルド時に値が固定的に埋め込まれる(実行時に動的に変わらない)。デプロイ後に値を変更したい場合、環境変数の値を変えるだけでなく、再ビルドが必要になることが多い
- `.env.local`は[Gitの除外設定](/foundations/gitignore-basics)に含めるのが基本だが、Vercelのようなホスティングサービスにデプロイする場合は、そのサービスの管理画面側で環境変数を別途設定する必要がある

## 実装例(コード)

```typescript
// next.config.tsはビルド時にも読み込まれるため、ビルド時に必要な変数の検証に向く
// 実行時だけ渡される変数(DATABASE_URL等)は、サーバー起動時・利用箇所で検証する
if (!process.env.NEXT_PUBLIC_ANALYTICS_ID) {
  throw new Error("NEXT_PUBLIC_ANALYTICS_IDが設定されていません");
}
```
