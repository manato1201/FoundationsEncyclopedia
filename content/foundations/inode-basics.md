---
name: inodeとハードリンクの基礎
category: IT知識
subcategory: Linux・シェル操作
summary: ファイルの実体を管理するのがinodeで、名前はディレクトリ側の対応付けにすぎない。同じinodeへ複数の名前を付けたものがハードリンク。
operationSteps:
  - label: a.txtとb.txtという2つの名前がある
    note: 同じ実体へのハードリンク
  - label: 名前がinodeを指している
    note: サイズや権限などの情報はinode側にある
  - label: inodeがデータブロックを指す
    note: リンク数は2と記録されている
  - label: a.txtを削除する
    note: 名前が1つ減り、リンク数は1になる
  - label: b.txtも削除する
    note: リンク数が0になり、実体が解放される
visual:
  kind: tree
  mode: tree
  question: 名前を1つ消しても、なぜファイルの中身は残る?
  valueLabel: 状態
  legend:
    - { key: name, label: 名前(ディレクトリエントリ), tone: blue, mark: 名 }
    - { key: meta, label: inode(メタデータ), tone: violet, mark: i }
    - { key: data, label: データブロック, tone: green, mark: 実 }
    - { key: freed, label: 解放された, tone: pink, mark: 消 }
  items:
    - { id: root, label: ディレクトリ }
    - { id: a, label: a.txt, parent: root }
    - { id: b, label: b.txt, parent: root }
    - { id: ino, label: inode, parent: a, hidden: true }
    - { id: blk, label: データ, parent: ino, hidden: true }
  steps:
    - state: { a: name, b: name }
      values: { a: ハードリンク, b: ハードリンク }
      verdict: 2つの名前があるが、実体は1つだけ
    - reveal: [ino]
      state: { ino: meta }
      values: { ino: リンク数2 }
      focus: [ino]
      verdict: 名前はinode番号への対応付け。b.txtも同じinodeを指す
    - reveal: [blk]
      state: { blk: data }
      focus: [blk]
      verdict: サイズ・権限・時刻とデータの場所はinode側に記録される
    - enabled: { a: false }
      values: { ino: リンク数1 }
      verdict: a.txtの削除は名前の対応付けを消すだけ。中身はb.txtから読める
    - enabled: { b: false }
      state: { ino: freed, blk: freed }
      values: { ino: リンク数0 }
      verdict: ○ リンク数が0になり、開いているプロセスもなければ実体が解放される
  summary: 名前と実体は別物。実体の寿命はinodeのリンク数で決まる。
tips:
  - ls -iで名前ごとのinode番号を見ると、同一実体か判別できる
  - ハードリンクは同じファイルシステムの中でしか作れない
  - inodeを使い切ると、空き容量があってもファイルを作れない
---

## 概要

Linuxのファイルシステムでは、ファイルの実体はinodeと呼ばれる管理単位で表される。inodeにはサイズ、権限、所有者、時刻、データブロックの場所などが記録されるが、ファイル名は含まれない。名前はディレクトリの中に「名前とinode番号の対応」として置かれている。

同じinodeへ複数の名前を付けたものがハードリンクで、どの名前から開いても同じ実体にアクセスする。inodeにはリンク数(名前の数)が記録され、実体が解放されるのはリンク数が0になり、開いているプロセスもなくなった時点。

## 仕組み

- ファイルの削除(`rm`)は、名前とinodeの対応付けを消してリンク数を減らす操作。開いたままのプロセスがあれば、名前が消えた後も読み書きを続けられる
- ハードリンクは同じファイルシステム内でのみ作れる。別ファイルシステムではinode番号の体系が異なるため。ディレクトリへのハードリンクは、循環を避けるため通常許可されない
- シンボリックリンクは「パス文字列を中身に持つ別ファイル」で、実体とは独立している。リンク先を消すと壊れたリンクになる点がハードリンクと異なる
- inodeの総数には上限があり、空き容量が十分でもinodeを使い切ると新規ファイルを作れない。`df -i` で使用状況を確認できる

## つまずきやすい点

- 「ファイルを消したのにディスクが空かない」現象は、削除済みファイルを掴んだままのプロセスがいる場合に起きる。プロセスの終了や再起動で解放される
- ハードリンクされたファイルを片方の名前で編集すると、もう片方から見ても内容が変わる。コピーではなく同一実体である点を見落としやすい
- 名前を変更(`mv`)してもinodeは変わらない。同じファイルシステム内での移動が一瞬で終わるのは、対応付けの書き換えだけだから

## 実装例(コード)

```bash
d=$(mktemp -d)
echo hi > "$d/a.txt"
ln "$d/a.txt" "$d/b.txt"     # ハードリンクを作る
ls -li "$d"                  # a.txtとb.txtのinode番号が同じ
stat -c '%i %h %s' "$d/a.txt"  # inode番号、リンク数、サイズ
rm -rf "$d"
```

## まとめ

名前はディレクトリ側の対応付け、実体とメタデータはinode側、という分離がLinuxのファイル管理の要。削除やリンクの挙動は、リンク数で考えると一貫して理解できる。
