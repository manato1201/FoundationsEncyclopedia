---
name: "tarアーカイブの基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "複数のファイルやディレクトリを1つのアーカイブファイルにまとめる道具。圧縮はgzipなどと組み合わせ、作成・一覧・展開の3操作を押さえる。"
operationSteps:
  - label: "まとめたいファイルを用意する"
  - label: "アーカイブを作成する"
    menuPath: "tar -czf backup.tar.gz dir/"
  - label: "中身の一覧を確認する"
    menuPath: "tar -tzf backup.tar.gz"
  - label: "展開する"
    menuPath: "tar -xzf backup.tar.gz" 
visual:
  kind: zones
  question: "tarでまとめると、ファイルはどこへ行く?"
  legend:
    - { key: packed, label: "アーカイブ内", tone: amber }
    - { key: restored, label: "展開済み", tone: green }
  zones:
    - { id: src, label: "元のファイル" }
    - { id: archive, label: "backup.tar.gz", note: "1ファイルに集約" }
    - { id: dest, label: "展開先" }
  items:
    - { id: a, label: "dir/a.txt" }
    - { id: b, label: "dir/b.txt" }
  steps:
    - place: { a: src, b: src }
      verdict: "まとめたいのはdir配下の2ファイル"
    - place: { a: archive, b: archive }
      state: { a: packed, b: packed }
      verdict: "tar -czfで、パス情報を保ったまま1ファイルにまとめ圧縮する(元のファイルも残る)"
    - highlight: [a, b]
      zoneFocus: [archive]
      verdict: "tar -tzfで、展開せずに中身の一覧だけ確認できる"
    - place: { a: dest, b: dest }
      state: { a: restored, b: restored }
      verdict: "○ tar -xzfで、元のパス構成のまま展開先へ復元される"
  summary: "tarは束ねる道具、圧縮はgzip等の担当。-c作成・-t一覧・-x展開が基本の3操作。" 
tips:
  - "展開前にtar -tzfで中身とパスを確認すると、上書き事故を防げる"
  - "-Cで展開先ディレクトリを指定すると、現在の場所を汚さずに済む"
  - "絶対パスを含むアーカイブは、展開先の外へ書く危険があるため中身を確認する"
---

## 概要

tarは複数のファイルやディレクトリを、パスや権限などの情報を記録して1つのアーカイブファイルにまとめる道具(展開時に権限等がどこまで復元されるかは実行ユーザーやオプションによる)。tar自体は圧縮を行わず、gzip(`.tar.gz`)やxz(`.tar.xz`)などと組み合わせて圧縮する。

## 基礎文法

```bash
tar -czf backup.tar.gz dir/   # 作成: c=create, z=gzip圧縮, f=ファイル名指定
tar -tzf backup.tar.gz        # 一覧: t=list(展開せずに中身を見る)
tar -xzf backup.tar.gz        # 展開: x=extract
tar -xzf backup.tar.gz -C /tmp/restore  # 展開先を指定(ディレクトリは先に作っておく)
```

- `c` / `t` / `x` のどれか1つが操作の指定
- `z` はgzip、`J` はxz圧縮に対応する(GNU tar)
- `f` の次の引数がアーカイブファイル名

## つまずきやすい点

- 展開はカレントディレクトリ基準で行われ、同名ファイルは上書きされる。展開前に `-t` で中身を確認し、必要なら `-C` で空のディレクトリへ展開する
- アーカイブ内に絶対パスや `../` を含む項目があると、意図しない場所へ書き込まれる危険がある。入手先の分からないアーカイブは中身の確認が必須
- `tar -czf backup.tar.gz /home/user/dir` のように絶対パスを指定しても、多くの実装では先頭の `/` が取り除かれて格納される。展開時のパスは一覧で確かめる

## 操作例

```bash
mkdir -p tartest/dir && cd tartest
echo A > dir/a.txt
echo B > dir/b.txt
tar -czf backup.tar.gz dir/
tar -tzf backup.tar.gz   # dir/ と dir/a.txt、dir/b.txt が含まれる(順序は環境による)
mkdir restore
tar -xzf backup.tar.gz -C restore
cat restore/dir/a.txt    # A
```
