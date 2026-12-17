---
name: 依存関係のロックファイルの基礎
category: IT知識
subcategory: バージョン管理
summary: package.jsonの範囲指定に対して、実際に解決された正確な版を記録するファイル。全員の環境とCIで同じ依存を再現するためにコミットする。
operationSteps:
  - label: 範囲で依存を宣言する
    note: package.jsonには^1.2.0のような範囲を書く
  - label: installで解決する
    note: 範囲内の具体的な版が選ばれる
  - label: ロックファイルに記録される
    note: 正確な版と整合性情報が残る
  - label: CIではロックどおり入れる
    note: npm ciはロックファイルを変更しない
  - label: 更新は差分で確認する
    note: ロックの差分をレビューして取り込む
visual:
  kind: sequence
  question: 範囲指定の依存は、どうやって全員同じ版にそろう?
  legend:
    - { key: range, label: 範囲指定, tone: amber, mark: 範 }
    - { key: pinned, label: 正確な版に固定, tone: green, mark: 固 }
  actors:
    - { id: manifest, label: package.json, note: 宣言 }
    - { id: lock, label: package-lock.json, note: 記録 }
    - { id: modules, label: node_modules, note: 実体 }
    - { id: ci, label: CI, note: 再現 }
  messages:
    - { id: declare, from: manifest, to: manifest, label: '"lib": "^1.2.0"と宣言', key: range }
    - { id: resolve, from: manifest, to: lock, label: 範囲内で解決した版を記録, note: 例 1.4.2, key: pinned }
    - { id: install, from: lock, to: modules, label: 記録どおりに配置, key: pinned }
    - { id: reproduce, from: ci, to: lock, label: npm ciでロックを読み取る, key: pinned }
    - { id: same, from: lock, to: ci, label: 同じ版の組み合わせを返す, key: pinned }
    - { id: update, from: manifest, to: lock, label: 更新時はロックの差分が出る, key: range }
  steps:
    - short: 宣言
      send: [declare]
      state: { manifest: range }
      verdict: package.jsonは許容する版の範囲を宣言する
    - short: 解決
      send: [resolve]
      state: { lock: pinned }
      verdict: ○ install時に選ばれた正確な版がロックへ記録される
    - short: 配置
      send: [install]
      state: { modules: pinned }
      verdict: node_modulesには記録された版の実体が入る
    - short: CI再現
      send: [reproduce, same]
      state: { ci: pinned }
      verdict: ○ npm ciはロックどおりに入れ、勝手に版を変えない
    - short: 更新
      send: [update]
      verdict: △ 版を上げるときはロックの差分を確認してコミットする
  summary: 宣言は範囲、再現はロック。ロックファイルはコミットして共有する。
tips:
  - ロックファイルは生成物でもコミットする。全員の再現性はこれで担保される
  - CIではnpm installではなくnpm ciを使うと、ロックとのずれを検出できる
  - ロックの差分が大きい更新は、意図しない依存の変化が混ざっていないか見る
---

## 概要

`package.json` の依存指定は `^1.2.0` のような**範囲**であることが多い。範囲のままでは、インストールする時期によって選ばれる版が変わり、「自分の環境では動くがCIでは落ちる」ずれの原因になる。ロックファイル(`package-lock.json` など)は、実際に解決された正確な版の組み合わせを記録し、全員が同じ依存を再現できるようにする。

## 仕組み

```json
{ "dependencies": { "lib": "^1.2.0" } }
```

`^1.2.0` は、互換性を壊さない範囲(この場合は2.0.0未満)で新しい版を許す指定である。`npm install` を実行すると範囲内の具体的な版(例: 1.4.2)が選ばれ、その版と整合性チェック用の情報が `package-lock.json` に記録される。

```bash
npm install   # 解決してロックファイルを更新する
npm ci        # ロックどおりにクリーンインストールする(CI向き)
```

`npm ci` はロックファイルを変更せず、宣言とロックが食い違っていればエラーになる。そのためCIや本番ビルドでは、再現性のために `npm ci` が使われる。依存を更新したいときは `npm install` や更新コマンドでロックを書き換え、その差分をレビューしてコミットする。

## つまずきやすい点

- ロックファイルを `.gitignore` に入れてしまうと、再現性の担保が消える。アプリのリポジトリではコミットするのが基本である
- ロックファイルのコンフリクトは手で直さず、宣言側を確定させてから再生成する方が安全である
- 範囲指定が広いほど、更新時に意図しない変化を取り込みやすい。ロックの差分確認とテストが防波堤になる

## よくある誤解

「ロックファイルがあると版が古いまま固定される」わけではない。ロックがある間は通常のインストールでも記録された版が使われるが、更新操作をすれば新しい版へ進み、差分として記録される。

## まとめ

宣言は範囲、再現はロック。ロックファイルはコミットし、CIでは `npm ci`、更新時は差分を確認する。
