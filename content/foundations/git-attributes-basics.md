---
name: .gitattributesの基礎(改行コードとバイナリ扱い)
category: IT知識
subcategory: バージョン管理
summary: ファイル種別ごとにテキスト/バイナリや改行コードの扱いをリポジトリ側で決める設定ファイル。チーム共通の既定の扱いになる。
operationSteps:
  - label: .gitattributesを書く
    note: パターンごとに属性を指定する
  - label: check-attrで確認する
    note: 各ファイルにどの属性が付くか見る
  - label: テキストは改行をそろえる
    note: text eol=lfでリポジトリ内はLFに統一
  - label: バイナリは変換しない
    note: binary指定で改行変換や差分表示を止める
  - label: 既存ファイルへ適用する
    note: add --renormalizeで正規化し直す
visual:
  kind: grid
  question: どのファイルに、どの属性が付く?
  legend:
    - { key: textfile, label: テキスト扱い, tone: green, mark: T }
    - { key: binaryfile, label: バイナリ扱い, tone: pink, mark: B }
    - { key: unset, label: 未指定, tone: gray, mark: "-" }
  rows: [app.ts, README.md, logo.png, data.bin]
  cols: [text, eol, binary]
  rowLabel: ファイル
  colLabel: 属性
  initial:
    - ["?", "?", "?"]
    - ["?", "?", "?"]
    - ["?", "?", "?"]
    - ["?", "?", "?"]
  steps:
    - short: 書く
      cells: { "0,0": textfile, "0,1": textfile, "1,0": textfile, "1,1": textfile }
      values: { "0,0": set, "0,1": lf, "1,0": set, "1,1": lf }
      focus: ["0,0", "1,1"]
      verdict: "*.ts text eol=lf のような行でパターンごとに決める"
    - short: 確認
      cells: { "2,0": binaryfile, "2,2": binaryfile, "3,0": binaryfile, "3,2": binaryfile, "0,2": unset, "1,2": unset, "2,1": unset, "3,1": unset }
      values: { "2,0": unset, "2,2": set, "3,0": unset, "3,2": set, "0,2": unspecified, "1,2": unspecified, "2,1": unspecified, "3,1": unspecified }
      focus: ["2,2", "3,2"]
      verdict: git check-attrで実際の付与結果を確認できる
    - short: 改行統一
      focus: ["0,1", "1,1"]
      verdict: ○ text指定のファイルは、コミット時に改行がLFへそろえられる
    - short: バイナリ
      focus: ["2,0", "3,0"]
      verdict: binary指定は改行変換を止め、差分もテキストとして表示しない
    - short: 再適用
      cells: { "0,0": textfile, "1,0": textfile }
      focus: ["0,0", "1,0", "2,2"]
      verdict: △ 既存ファイルにはgit add --renormalizeで適用し直す必要がある
  summary: 属性はパターンで決め、check-attrで確かめ、既存分はrenormalizeでそろえる。
tips:
  - .gitattributesをコミットするとチーム共通の既定になる(info/attributes等で上書き可)
  - 改行の差分が大量に出たら、まずcheck-attrでtextとeolの付与を確認する
  - binaryは-text -diff -mergeのまとめ指定。画像や生成データに付ける
---

## 概要

`.gitattributes` は、ファイルのパターンごとに「テキストとして扱うか」「改行コードをどう変換するか」「バイナリとして扱うか」を決める設定ファイルである。個人の `core.autocrlf` 設定に依存せず、リポジトリ側でチーム共通の既定の扱いを置ける点が[.gitignore](/foundations/gitignore-basics)と似た位置づけである。

## 仕組み

```text
# .gitattributes
*.ts  text eol=lf
*.md  text eol=lf
*.png binary
*.bin binary
```

```bash
git check-attr text eol binary -- app.ts logo.png
# app.ts: text: set
# app.ts: eol: lf
# app.ts: binary: unspecified
# logo.png: text: unset
# logo.png: eol: unspecified
# logo.png: binary: set
```

- `text`: 改行コードの変換対象にする。リポジトリ内ではLFにそろえられる
- `eol=lf` / `eol=crlf`: チェックアウト時の改行を指定する
- `binary`: `-text -diff -merge` のまとめ指定。改行変換を止め、差分をテキスト表示しない
- 属性が付いていない場合は `unspecified` と表示され、個人設定や自動判定に委ねられる

## つまずきやすい点

- `.gitattributes` を追加しただけでは、すでにコミット済みのファイルは書き換わらない。`git add --renormalize .` で正規化し直してコミットする必要がある(このとき作業ツリーの他の変更も一緒にステージされるので、差分を確認する)
- バイナリファイルに `text` が付くと、改行変換で中身が壊れることがある。画像・音声・独自形式データには `binary` を明示する
- パターンの書き方は.gitignoreに似ているが、後ろの行が前の行を上書きする点に注意する

## よくある誤解

「改行コードは各自のエディタ設定でそろえればよい」だけでは不十分で、設定の違う環境からコミットされると全行差分になる。リポジトリ側の属性で固定するのが確実である。

## まとめ

テキストには `text eol=lf`、バイナリには `binary` をパターンで指定し、`check-attr` で確認、既存分は `--renormalize` でそろえる。
