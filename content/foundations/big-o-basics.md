---
name: 計算量(Big-O記法)の読み方
category: IT知識
subcategory: データ構造・計算量
summary: 入力サイズnが増えたときに処理時間・メモリ使用量がどう増えるかを表す記法。実測値ではなく増加傾向を表す。
operationSteps:
  - label: 入力サイズnを大きくしていく
    note: nを2倍、4倍…と増やしたときの挙動を観察する
  - label: 処理時間の増え方を観察する
    note: 一定か、比例するか、それ以上に急増するかを見る
  - label: 増加パターンを記法で分類する
    menuPath: "O(1), O(log n), O(n), O(n log n), O(n^2) ..."
  - label: 十分大きいnで比較し優劣を判断する
    note: nが小さいうちは定数倍の影響で順位が逆転することもある点に注意
visual:
  approx: log n は2を底とする対数の概数。回数は式にnを入れた目安
  bars:
    - id: o1
      label: O(1)
      tone: green
    - id: olog
      label: O(log n)
      tone: cyan
    - id: 'on'
      label: O(n)
      tone: blue
    - id: onlog
      label: O(n log n)
      tone: amber
    - id: on2
      label: O(n²)
      tone: pink
  kind: bars
  max: 6400
  question: nを10から80へ増やすと、計算量ごとの処理回数はどう開く?
  scaleLabel: 処理回数の目安
  steps:
    - short: n=10
      values:
        o1: 1
        olog: 3
        'on': 10
        on2: 100
        onlog: 33
      verdict: n=10ではO(n²)でも100回で、差はまだ小さい
    - focus:
        - on2
      short: n=20
      values:
        o1: 1
        olog: 4
        'on': 20
        on2: 400
        onlog: 86
      verdict: nが2倍でO(n²)は4倍の400回になる
    - focus:
        - on2
        - olog
      short: n=40
      values:
        o1: 1
        olog: 5
        'on': 40
        on2: 1600
        onlog: 213
      verdict: O(log n)は1回しか増えず、O(n²)は1600回に開く
    - focus:
        - on2
      short: n=80
      values:
        o1: 1
        olog: 6
        'on': 80
        on2: 6400
        onlog: 506
      verdict: ○ 十分大きいnでは増え方の差が決定的になる
  summary: Big-Oは実測の秒数ではなく、nを増やしたときの増え方を表す。nが小さいうちは定数倍で順位が逆転することもある。
  unit: 回
tips:
  - 二重ループを見たら、内側が何回回るかをnで書いてから計算量を判断するとよい
  - nが小さい入力しか来ない処理では、計算量より定数倍と単純さを優先して実測で確かめるとよい
  - 平均・最悪・償却のどれの話かを区別して読むと、性能予測の食い違いを避けられる
---

## 概要

Big-O記法は、アルゴリズムの処理時間やメモリ使用量が入力サイズ`n`の増加に対してどのように増えていくかを表す記法。「何秒かかるか」という実測値ではなく、「nを2倍にしたら何倍になるか」という増加の傾向を表す点が重要。

## 基礎文法

代表的な計算量(増加が緩やかな順):

- `O(1)`: 定数時間。入力サイズに関係なく一定
- `O(log n)`: 対数時間。二分探索など、毎回選択肢が半分になる処理
- `O(n)`: 線形時間。配列を1回だけ全走査する処理
- `O(n log n)`: 準線形時間。多くの高速なソートアルゴリズム
- `O(n²)`: 二乗時間。二重ループで全ペアを比較する処理
- `O(2^n)`: 指数時間。全部分集合を試すような総当たり

## つまずきやすい点

- 「O(n²)は常にO(n log n)より遅い」と早合点しがちだが、これは`n`が十分大きいときの漸近的な傾向であり、`n`が小さい場合は定数倍の影響でO(n²)の方が速いこともある
- Big-Oは「最悪の場合」を指すことが多いが、平均計算量や償却計算量(amortized)と混同すると、実際の性能予測を誤る
- 計算量が同じでも、キャッシュ効率や定数倍の違いで実測速度は大きく変わりうる(CPUキャッシュとメモリ階層の基礎も参照)

## 実装例(コード)

```python
# O(n): 1回の走査で最大値を探す
def find_max(arr: list[int]) -> int:
    best = arr[0]
    for x in arr:
        if x > best:
            best = x
    return best

# O(n^2): 二重ループで全ペアの和がtargetに一致するか調べる(素朴な実装)
def has_pair_sum(arr: list[int], target: int) -> bool:
    for i in range(len(arr)):
        for j in range(i + 1, len(arr)):
            if arr[i] + arr[j] == target:
                return True
    return False
```
