---
name: ジャーナリングファイルシステムの基礎
category: IT知識
subcategory: Linux・シェル操作
summary: 変更を本来の場所へ書く前に、ジャーナルへ意図を記録しておく方式。電源断の後でも記録を再生して、ファイルシステムの整合性を回復できる。
operationSteps:
  - label: メタデータの変更が発生する
    note: ファイル作成や削除に伴う管理情報の更新
  - label: 変更内容をジャーナルへ書く
    note: 本来の場所はまだ書き換えない
  - label: コミット記録を書く
    note: ここまで届けば、落ちても再生できる
  - label: 本来の場所へ反映する
    note: ジャーナルの内容を実配置へ書き込む
  - label: ジャーナルの領域を再利用可能にする
    note: 反映済みの記録は捨ててよい
visual:
  kind: zones
  question: 書き込みの途中で電源が落ちても、なぜ壊れにくい?
  legend:
    - { key: pending, label: 未記録の変更, tone: amber, mark: 未 }
    - { key: logged, label: ジャーナル記録済み, tone: blue, mark: 記 }
    - { key: committed, label: コミット済み, tone: violet, mark: 確 }
    - { key: applied, label: 反映済み, tone: green, mark: 済 }
  zones:
    - { id: memory, label: メモリ上の変更, note: まだディスクにない }
    - { id: journal, label: ジャーナル領域, note: 先に意図を記録する場所 }
    - { id: home, label: 本来の場所, note: メタデータの実配置 }
  items:
    - { id: metaA, label: 変更A }
    - { id: metaB, label: 変更B }
    - { id: commit, label: コミット記録 }
  steps:
    - place: { metaA: memory, metaB: memory, commit: null }
      state: { metaA: pending, metaB: pending }
      zoneFocus: [memory]
      verdict: 変更はまずメモリ上にある。この時点で落ちれば変更はなかったことになる
    - place: { metaA: journal, metaB: journal }
      state: { metaA: logged, metaB: logged }
      zoneFocus: [journal]
      verdict: 本来の場所より先に、ジャーナルへ変更内容を書き出す
    - place: { commit: journal }
      state: { commit: committed }
      highlight: [commit]
      verdict: コミット記録まで届けば、電源断の後でも再生して変更を完成できる
    - place: { metaA: home, metaB: home }
      state: { metaA: applied, metaB: applied }
      zoneFocus: [home]
      verdict: ジャーナルの内容を本来の場所へ反映する。途中で落ちても再生し直せる
    - place: { commit: null }
      highlight: [metaA, metaB]
      verdict: ○ 反映が終われば記録は不要になり、ジャーナル領域は再利用される
  summary: 先に記録してから反映する順序が、電源断後の整合性回復を可能にする。
tips:
  - ジャーナルは整合性の仕組みで、データのバックアップではない
  - アプリのデータ自体の永続化にはfsync等の明示的な同期が要る
  - 回復はジャーナルの再生で済むため、全体検査より速く終わる
---

## 概要

ファイルの作成や削除では、ディレクトリやinodeなど複数のメタデータを書き換える必要がある。途中で電源が落ちると、一部だけが書き換わった不整合な状態になりうる。

ジャーナリングファイルシステムは、変更を本来の場所へ反映する前に、変更内容をジャーナルと呼ばれる専用領域へ先に記録する。電源断の後は、ジャーナルに残った完了済みの記録を再生(リプレイ)することで、変更を最後まで適用した状態へ回復できる。ext4などがこの方式を採用している。

## 仕組み

- 変更はトランザクションとしてまとめられ、ジャーナルへの記録、コミット記録の書き込み、本来の場所への反映、という順序で進む
- コミット記録が届く前に落ちた変更は破棄され、届いた後に落ちた変更は再生で完成する。どちらに転んでも中途半端な状態にはならない
- 回復時に読むのはジャーナルの分だけなので、ファイルシステム全体を検査する方式に比べて起動が速い
- ext4の既定モード(ordered)では、メタデータの整合性を中心に守りつつ、データ本体はメタデータより先に書き出す順序付けを行う。データ自体もジャーナルへ書くモードはより安全だが、書き込み量が増える

## つまずきやすい点

- ジャーナリングが守るのはファイルシステムの構造の整合性であり、アプリが書いたデータの内容そのものではない。直前に書いたデータが電源断で消えることはありうる
- データの永続化を保証したい場合は、ファイルへの `fsync` やディレクトリへの同期など、アプリ側の明示的な手続きが必要になる
- ジャーナルへの二重書き込みの分、書き込み量は増える。整合性と性能のトレードオフとして、モード選択が用意されている

## 実装例(コード)

```bash
findmnt -no FSTYPE,OPTIONS /   # ルートのファイルシステム種別とオプション
```

種別がext4等であればジャーナリングが有効な構成で、オプションからマウント時の指定を確認できる。

## まとめ

ジャーナリングは「先に意図を記録してから反映する」順序付けにより、電源断後も構造の整合性を回復できるようにする仕組み。データ自体の永続化とは分けて考え、必要な場面では明示的な同期を行う。
