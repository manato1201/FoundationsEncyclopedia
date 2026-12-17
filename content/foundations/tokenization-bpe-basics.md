---
name: トークン化とBPEの基礎
category: IT知識
subcategory: AI基礎
summary: 文章をモデルが扱う単位(トークン)に分ける前処理。BPEは頻出する隣り合った部品を繰り返し結合して語彙を作る方法。
operationSteps:
- label: 文字に分ける
  note: 単語を1文字ずつの記号に分け、語末の印を付ける
- label: 隣り合うペアを数える
  note: コーパス全体で隣り合う記号の組の出現回数を数える
- label: 最も頻出するペアを選ぶ
  note: 例では w と e の組が8回で最多になる
- label: ペアを結合する
  note: w と e を we という新しい部品に置き換える
- label: 結合を繰り返す
  note: 目標の語彙数まで繰り返し、未知語も部品の組み合わせで表す
visual:
  kind: trace
  question: BPEは、どのペアから結合していく?
  language: python
  code: |
    from collections import Counter
    words = {"l o w </w>": 5, "l o w e r </w>": 2, "n e w e s t </w>": 6}
    pairs = Counter()
    for word, count in words.items():
        s = word.split()
        for a, b in zip(s, s[1:]):
            pairs[(a, b)] += count
    best = pairs.most_common(1)[0]
    print(best)
    merged = {w.replace("w e", "we"): c for w, c in words.items()}
    print(merged)
  vars:
  - { id: pairs, label: pairs }
  - { id: best, label: best }
  - { id: merged, label: merged }
  panes: [vars, output]
  steps:
  - short: 文字に分ける
    line: 2
    set: { pairs: "まだ空" }
    verdict: 単語を文字に分け、語末に </w> を付けて境界を残す
  - short: ペアを数える
    line: 7
    set: { pairs: "(w,e)=8, (l,o)=7, (o,w)=7 …" }
    verdict: 出現回数で重み付けして、隣り合う組を数える
  - short: 最頻ペアを選ぶ
    line: 8
    set: { best: "(('w', 'e'), 8)" }
    output: "(('w', 'e'), 8)"
    verdict: 最多の w と e を、次に結合するペアに選ぶ
  - short: 結合する
    line: 10
    set: { merged: "lower→l o we r、newest→n e we s t" }
    verdict: we が新しい部品になり、両方の単語が短くなる
  - short: 繰り返す
    line: 11
    output: "{'l o w </w>': 5, 'l o we r </w>': 2, 'n e we s t </w>': 6}"
    verdict: ○ 結合を繰り返すと、よく出る並びほど大きな部品になる
  summary: 頻出ペアの結合を繰り返して語彙を作るのがBPE。未知の単語も既知の部品の組み合わせで表せる。
tips:
- 語彙が大きいほど文は短いトークン列になるが、埋め込み表も大きくなる。
- 同じ日本語でもモデルごとに切り方が違うため、トークン数はモデル依存。
- 数字や記号の並びは予想外に細かく切られることがあり、計算の苦手さの一因になる。
---

## 概要

**トークン化**は、文章をモデルが扱える単位(トークン)に分ける前処理で、各トークンには語彙表の中のIDが割り当てられる。[トークンとコンテキストウィンドウ](/foundations/tokens-context-window)で扱った「トークン数」の数え方は、この切り方で決まる。**BPE(Byte Pair Encoding)**は、頻出する隣り合った部品を繰り返し結合して語彙を作る、代表的なトークン化の学習方法。

## 仕組み

- 学習時は、単語を文字に分け、隣り合うペアの出現回数をコーパス全体で数える
- 最も頻出するペアを1つの部品に結合し、これを目標の語彙数まで繰り返す
- よく出る単語は丸ごと1トークンになり、珍しい単語は小さな部品に分かれる
- 推論時は、学習済みの結合規則を順に適用して文をトークン列に変換する
- バイト単位で始める方式では、どんな文字もバイト列として表せるため未知文字で詰まらない

## 具体例

上の例では low が5回、lower が2回、newest が6回現れる。ペア (w, e) は lower と newest の両方に出るので合計8回となり、(l, o) の7回を上回って最初に結合される。結合後は (l, o) が7回で最多となり次に結合され、やがて low のような頻出語は大きな部品になっていく。学習コーパスに無かった単語でも、既知の部品に分解できれば処理できる。

## よくある誤解

- トークンは単語と同義ではない。1単語が複数トークンになることも、複数文字で1トークンになることもある
- 文字数とトークン数は比例しない。言語や記号の種類で切り方が変わる
- BPEの結合は意味ではなく頻度で決まるため、部品の境界が形態素の境界と一致するとは限らない

## 実装例(コード)

```python
from collections import Counter

words = {"l o w </w>": 5, "l o w e r </w>": 2, "n e w e s t </w>": 6}
pairs = Counter()
for word, count in words.items():
    s = word.split()
    for a, b in zip(s, s[1:]):
        pairs[(a, b)] += count
print(pairs.most_common(1))  # [(('w', 'e'), 8)]
```

## まとめ

BPEは「頻出ペアを結合する」という単純な規則の繰り返しで、頻出語は短く、未知語は部品で表せる語彙を作る。トークン数の見積もりや費用計算は、使うモデルのトークナイザで数えるのが確実。
