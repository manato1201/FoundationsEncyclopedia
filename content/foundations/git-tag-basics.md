---
name: "git tagの基礎(軽量タグと注釈付きタグ)"
category: "IT知識"
subcategory: "バージョン管理"
summary: "特定のコミットに名前を付けて固定する仕組み。リリース地点の目印に使い、注釈付きタグはメッセージや作成者も記録する。"
operationSteps:
  - label: "リリースするコミットを決める"
    note: "タグはコミットへの目印"
  - label: "注釈付きタグを付ける"
    note: "メッセージ付きで記録が残る"
  - label: "タグをリモートへ送る"
    note: "通常のpushではタグは送られない"
  - label: "タグから過去の版を取り出す"
    note: "名前でその時点のコードを参照できる"
  - label: "付け間違いは消して付け直す"
    note: "公開後の付け替えは混乱のもと"
visual:
  kind: graph
  question: "タグは、コミットの列のどこを指す?"
  legend:
    - { key: commit, label: "コミット", tone: blue, mark: "●" }
    - { key: tagged, label: "タグ付き", tone: green, mark: "札" }
    - { key: head, label: "現在の先端", tone: amber, mark: "先" }
  nodes:
    - { id: c1, label: "c1", x: 10, y: 50 }
    - { id: c2, label: "c2", x: 35, y: 50 }
    - { id: c3, label: "c3", x: 60, y: 50 }
    - { id: c4, label: "c4", x: 85, y: 50 }
  edges:
    - { from: c1, to: c2 }
    - { from: c2, to: c3 }
    - { from: c3, to: c4 }
  directed: true
  steps:
    - short: "決める"
      nodes: { c1: commit, c2: commit, c3: commit }
      focus: [c3]
      notes: { c3: "リリース候補" }
      verdict: "タグを付ける対象はc3のコミット"
    - short: "付ける"
      nodes: { c3: tagged }
      notes: { c3: "v1.0.0" }
      focus: [c3]
      verdict: "○ v1.0.0がc3を指す。ブランチと違い、後から動かない"
    - short: "送る"
      focus: [c3]
      verdict: "タグは通常のpushに含まれない。git push origin v1.0.0で送る"
    - short: "取り出す"
      nodes: { c4: head }
      notes: { c4: "main先端" }
      focus: [c3, c4]
      verdict: "mainがc4へ進んでも、v1.0.0はc3のまま参照できる"
    - short: "付け直し"
      focus: [c3]
      verdict: "× 公開済みタグの付け替えは、取得済みの人の手元と食い違う"
  summary: "タグは動かない目印。リリース地点を名前で固定するために使う。"
tips:
  - "リリース用は注釈付きタグ(-a)にすると、作成者・日時・メッセージが残る"
  - "タグをpushし忘れると手元だけに残る。リリース手順に明記するとよい"
  - "バージョン番号の付け方はセマンティックバージョニングに合わせると伝わりやすい"
---

## 概要

`git tag` は、特定のコミットに名前を付けて固定する仕組み。ブランチが新しいコミットと一緒に進むのに対し、タグは付けたコミットを指し続ける。リリースした版の目印として `v1.0.0` のような名前を付けるのが典型的な使い方で、番号の付け方は[セマンティックバージョニング](/foundations/semantic-versioning-basics)に合わせることが多い。

## 仕組み

```bash
git tag v0.9.0                 # 軽量タグ: コミットへの参照だけ
git tag -a v1.0.0 -m "release" # 注釈付きタグ: メッセージ等も記録(同じ名前では両方作れない)
git tag                        # 一覧
git show v1.0.0                # タグと対象コミットを表示
git push origin v1.0.0         # タグをリモートへ送る
```

- **軽量タグ**: コミットを直接指す参照。作るのは手軽だが記録は残らない
- **注釈付きタグ**: タグ自体がオブジェクトになり、作成者・日時・メッセージを持つ。リリース用はこちらが向く

## つまずきやすい点

- 通常の `git push` ではタグは送られない。`git push origin <タグ名>` で明示的に送る
- 公開済みのタグを消して付け直すと、既に取得した人の手元では古いタグが残り、同じ名前が別のコミットを指す食い違いが起きる。誤りは新しい版番号で直すのが安全
- タグをチェックアウトするとdetached HEAD状態になる。そこで作業を続けるならブランチを作る

## 操作例

```bash
git tag -a v1.2.0 -m "v1.2.0 release"
git push origin v1.2.0
git log --oneline --decorate   # (HEAD -> main, tag: v1.2.0) のように表示される
```
