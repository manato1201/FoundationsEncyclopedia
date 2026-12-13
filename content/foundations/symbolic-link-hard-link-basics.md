---
name: "シンボリックリンクとハードリンクの基礎"
category: IT知識
subcategory: "Linux・シェル操作"
summary: "どちらもファイルへの別名を作る仕組みだが、ハードリンクは実体(inode)への直接の別名、シンボリックリンクはパスを指す小さなファイル。元を消したときの挙動が違う。"
operationSteps:
  - label: "元のファイルを作る"
    menuPath: "echo hello > original.txt"
  - label: "ハードリンクを作る"
    menuPath: "ln original.txt hard.txt"
  - label: "シンボリックリンクを作る"
    menuPath: "ln -s original.txt sym.txt"
  - label: "元の名前を削除する"
    menuPath: "rm original.txt"
  - label: "残った2つの状態を確認する" 
visual:
  kind: graph
  question: "元の名前を消すと、2種類のリンクはどうなる?"
  legend:
    - { key: alive, label: "読める", tone: green }
    - { key: broken, label: "リンク切れ", tone: pink }
  directed: true
  nodes:
    - { id: orig, label: "original", x: 12, y: 20 }
    - { id: hard, label: "hard", x: 12, y: 80 }
    - { id: sym, label: "sym", x: 12, y: 50 }
    - { id: inode, label: "inode実体", x: 75, y: 50 }
  edges:
    - { from: orig, to: inode }
    - { from: hard, to: inode }
    - { from: sym, to: orig }
  steps:
    - nodes: { orig: alive, inode: alive }
      edges: { "orig>inode": alive }
      focus: [orig]
      verdict: "ファイル名は、実体であるinodeへの入口にすぎない"
    - nodes: { hard: alive }
      edges: { "hard>inode": alive }
      focus: [hard]
      verdict: "ハードリンクは同じinodeを指す、もう1つの名前"
    - nodes: { sym: alive }
      edges: { "sym>orig": alive }
      focus: [sym]
      verdict: "シンボリックリンクはinodeではなく、パス文字列を指す"
    - nodes: { orig: broken }
      edges: { "sym>orig": broken }
      focus: [orig]
      verdict: "originalという名前を消す。実体はhardが指すので残る"
    - nodes: { sym: broken, hard: alive }
      verdict: "○ hardからは読めるが、symは指す先の名前がなくリンク切れになる"
  summary: "ハードリンクは実体への別名、シンボリックリンクは名前への参照。消し方で差が出る。" 
tips:
  - "ls -iでinode番号を見ると、ハードリンク同士が同じ番号だと確認できる"
  - "ディレクトリへのリンクは通常シンボリックリンクを使う"
  - "相対パスのシンボリックリンクは、リンクの置き場所基準で解決される"
---

## 概要

リンクはファイルへの別名を作る仕組みで、2種類ある。ハードリンクはファイルの実体(inode)への直接の別名で、元の名前と対等。シンボリックリンクは「指す先のパス」を内容に持つ小さなファイルで、開くときにそのパスへ辿り直す。

## 基礎文法

```bash
echo hello > original.txt
ln original.txt hard.txt      # ハードリンク: 同じinodeへの別名
ln -s original.txt sym.txt    # シンボリックリンク: パスへの参照
ls -li                        # inode番号とリンク数の確認
```

## つまずきやすい点

- 元の名前を消しても、ハードリンクが残っていれば実体は消えず、その名前から読み書きできる。実体が消えるのは、指す名前がすべてなくなり、開いているプロセスもなくなったとき
- シンボリックリンクは指す先の名前が消えるとリンク切れになる。ただし同じパスにファイルを作り直せば、再び辿れるようになる
- ハードリンクは通常、異なるファイルシステム間では作れず、ディレクトリに対しても作れない。シンボリックリンクにはその制限がない(ただし循環リンクは辿れない)
- シンボリックリンクに相対パスを書くと、リンクファイルの置き場所を基準に解決される。カレントディレクトリ基準ではない

## 操作例

```bash
echo hello > original.txt
ln original.txt hard.txt
ln -s original.txt sym.txt
rm original.txt
cat hard.txt   # hello と読める
cat sym.txt    # No such file or directory になる
```

`ls -l` ではシンボリックリンクが `sym.txt -> original.txt` の形で表示され、指す先が確認できる。
