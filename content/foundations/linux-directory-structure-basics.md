---
name: "Linuxのディレクトリ構成の基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "Linuxのファイルシステムはルート(/)を頂点とする1本の木で、用途ごとに置き場所が決まっている。/etcは設定、/varは変化するデータ、/homeはユーザーの領域、という対応を押さえる。"
operationSteps:
  - label: "ルート(/)から木が始まる"
    note: "ドライブ文字はなく、すべて/の下に収まる"
  - label: "設定ファイルの置き場所を見る"
    menuPath: "/etc"
  - label: "ログなど変化するデータの場所を見る"
    menuPath: "/var/log"
  - label: "自分の作業領域を確認する"
    menuPath: "/home/<ユーザー名>" 
visual:
  kind: tree
  mode: tree
  question: "設定・ログ・自分のファイルは、それぞれどこに置かれる?"
  legend:
    - { key: system, label: "システム用", tone: blue }
    - { key: user, label: "ユーザー用", tone: green }
  items:
    - { id: root, label: "/" }
    - { id: etc, label: "etc", parent: root, note: "設定ファイル", hidden: true }
    - { id: var, label: "var", parent: root, note: "変化するデータ", hidden: true }
    - { id: varlog, label: "log", parent: var, note: "ログ", hidden: true }
    - { id: usr, label: "usr", parent: root, note: "プログラム類", hidden: true }
    - { id: home, label: "home", parent: root, note: "ユーザー領域", hidden: true }
    - { id: tmp, label: "tmp", parent: root, note: "一時ファイル", hidden: true }
  steps:
    - focus: [root]
      verdict: "ドライブ文字はなく、すべてのファイルが/の下の1本の木に収まる"
    - reveal: [etc, usr]
      state: { etc: system, usr: system }
      focus: [etc]
      verdict: "設定は/etc、配布プログラムやライブラリは/usrの下に置かれる"
    - reveal: [var, varlog, tmp]
      state: { var: system, varlog: system }
      focus: [varlog]
      verdict: "ログは/var/log。一時ファイルの/tmpは再起動等で消えることがある"
    - reveal: [home]
      state: { home: user }
      focus: [home]
      verdict: "○ 自分のファイルは/home配下。ここは基本的に自分が自由に使える"
  summary: "置き場所は用途で決まる。設定は/etc、ログは/var/log、自分のものは/home。" 
tips:
  - "設定を探すときは、まず/etcの下にサービス名のディレクトリがないか見る"
  - "/tmpに置いたファイルは恒久保存の前提にしない"
  - "ディスク逼迫時は/var/logの肥大を疑うと切り分けが早い"
---

## 概要

Linuxのファイルシステムは、ルートディレクトリ `/` を頂点とする1本の木構造で、Windowsのようなドライブ文字はない。ディスクや外部ストレージは、この木のどこかのディレクトリにマウントして組み込む。どのディレクトリに何を置くかはFHS(Filesystem Hierarchy Standard)という標準で大枠が決まっている。

## 基礎文法

代表的なディレクトリと用途:

- `/etc`: システムやサービスの設定ファイル
- `/var`: ログ(`/var/log`)など、運用中に変化・増加するデータ
- `/usr`: 配布されるプログラム、ライブラリ、ドキュメント
- `/home`: 一般ユーザーのホームディレクトリ
- `/tmp`: 一時ファイル。消えてもよい前提で使う
- `/bin`, `/sbin`, `/lib`: 基本コマンドやライブラリ。多くのディストリビューションでは `/usr` 配下へのシンボリックリンクになっている

## つまずきやすい点

- `/usr` は「ユーザーのもの」ではなく、配布プログラムの置き場所。自分のファイルは `/home` 配下に置く
- `/tmp` の中身は再起動や定期清掃で消えることがあるため、必要なファイルの保存先にしない
- ディストリビューションによって細部は異なる。たとえばログがファイルではなくjournaldに集約されている環境もある

## 操作例

```bash
ls /                # ルート直下の一覧
ls /etc | head      # 設定ファイルやディレクトリの例
echo "$HOME"        # 自分のホームディレクトリのパス
pwd                 # 現在の作業ディレクトリ
```

迷ったら、まず `pwd` と `echo "$HOME"` で自分が木のどこにいるかを確認する。
