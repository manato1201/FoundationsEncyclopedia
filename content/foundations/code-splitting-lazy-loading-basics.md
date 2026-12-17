---
name: コード分割と遅延読み込みの基礎
category: Framework
subcategory: Web(Next.js等)
summary: アプリのコードを画面や部品ごとに分け、最初に必要な分だけを読み込む方法。初期表示を軽くし、残りは使うときに読み込む。
operationSteps:
- label: 全部入りで測る
  note: 最初に読み込むコードの量を確認する
- label: 画面ごとに分ける
  note: 設定画面など、後で使う部分を切り分ける
- label: 初期読み込みを減らす
  note: 最初の表示に必要な分だけを届ける
- label: 使うときに読み込む
  note: 画面を開く時点で、切り分けた分を取りに行く
- label: 待ち時間を用意する
  note: 読み込み中の表示を用意して、空白を避ける
visual:
  kind: zones
  approx: 数値は説明のための例
  question: コードを分けると、最初の読み込みはどう変わる?
  legend:
    - { key: loaded, label: 読み込み済み, tone: blue, mark: 済 }
    - { key: waiting, label: 後で読む, tone: amber, mark: 待 }
    - { key: loading, label: 読み込み中表示, tone: violet, mark: … }
  zones:
    - { id: first, label: 最初に読む, note: 表示に必要 }
    - { id: later, label: 後で読む, note: 開くとき取得 }
    - { id: screen, label: 画面, note: 使っている所 }
  items:
    - { id: core, label: "本体 150KB" }
    - { id: settings, label: "設定画面 80KB" }
    - { id: chart, label: "グラフ部品 70KB" }
  steps:
    - short: 全部入りで測る
      place: { core: first, settings: first, chart: first }
      state: { core: loaded, settings: loaded, chart: loaded }
      callout: { value: 300KB, label: 最初に読む量 }
      verdict: △ 全部入りだと、最初に300KB読むまで表示が遅れやすい
    - short: 画面ごとに分ける
      place: { settings: later, chart: later }
      state: { settings: waiting, chart: waiting }
      highlight: [settings, chart]
      callout: { value: "80+70KB", label: 後回しにする分 }
      verdict: ○ 後で使う設定画面とグラフ部品を切り分ける
    - short: 初期を減らす
      zoneFocus: [first]
      highlight: [core]
      callout: { value: 150KB, label: 最初はこれだけ }
      verdict: ○ 最初の読み込みは300KBから150KBへ半分になる
    - short: 使うときに読む
      place: { settings: screen }
      state: { settings: loaded }
      highlight: [settings]
      callout: { value: "+80KB", label: 開くときに取得 }
      verdict: ○ 設定画面を開く時点で、切り分けた分を取りに行く
    - short: 待ち時間を用意
      state: { chart: loading }
      highlight: [chart]
      verdict: ○ グラフ部品の取得中は読み込み中表示を出し、空白を避ける
  summary: 最初に読むのは本体150KBだけ。残りは使うときに読み込み、待ち時間の表示を用意する。
tips:
- 分割は画面や大きな部品など、後で使う単位で行う
- 遅延読み込みの部品には、読み込み中と失敗時の表示を用意する
- 分割しすぎると要求の数が増えるので、量と回数の両方を見る
---

## 概要

**コード分割**は、アプリのJavaScriptを画面や部品ごとに分け、最初に必要な分だけを読み込む方法である。残りは、その画面を開くときなど、使う時点で読み込む(遅延読み込み)。

## 仕組み

- ビルド時に、動的importの境界などでコードが複数のファイルに分かれる
- 初期表示では、最初の画面に必要な分だけが読み込まれる
- 別の画面へ遷移すると、その画面の分が追加で読み込まれる
- 読み込み中は、代替表示(スケルトンやスピナー)を出す
- 読み込みに失敗した場合の再試行やエラー表示も用意する

## 具体例(コード)

```tsx
import { lazy, Suspense } from "react";

const SettingsPage = lazy(() => import("./SettingsPage"));

export function App() {
  return (
    <Suspense fallback={<p>読み込み中…</p>}>
      <SettingsPage />
    </Suspense>
  );
}
```

グラフ描画のような大きな部品も、表示が必要になるまで読み込まないことで、初期表示を軽くできる。フレームワークによっては、画面ごとの分割が自動で行われる場合もある。

## よくある誤解

- 「分けるほど速くなる」— 細かく分けすぎると要求の数が増え、かえって遅くなる場合がある
- 「遅延読み込みすれば合計量が減る」— 合計は基本的には減らない(分割の管理分だけ増えることもある)。読む時点を後ろへずらす仕組みである
- 「読み込み中の表示は不要」— 空白の時間が生まれ、操作できない理由が伝わらない

## まとめ

コード分割と遅延読み込みは、初期表示に必要な分だけを先に届ける工夫である。分割の単位と、読み込み中・失敗時の表示まで含めて設計する。
