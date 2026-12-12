---
name: "キャッシュ(File Cache)の基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "重い計算の結果をファイルに保存して、再利用する。再計算の時間を減らす。"
operationSteps:
  - label: "重い処理を見つける"
    note: "シミュレーションなど、計算に時間がかかるノードを見つける"
  - label: "File Cacheノードを置く"
    note: "重い処理の後ろに、キャッシュのノードを置く"
  - label: "保存先を設定して書き出す"
    note: "保存場所を決めて、結果をファイルに保存する"
  - label: "保存したファイルを読み込む"
    note: "以降は、再計算せず、保存したファイルを読み込んで使う"
  - label: "必要なときだけ更新する"
    note: "上流を変えたときだけ、もう一度、キャッシュを作り直す"
visual:
  kind: zones
  question: 重いシミュレーション結果は、保存すると次からどうなる?
  legend:
    - key: calc
      label: 計算した結果
      tone: amber
      mark: 計
    - key: saved
      label: 保存済み
      tone: green
      mark: 保
    - key: stale
      label: 古い結果
      tone: pink
      mark: 古
  zones:
    - id: sim
      label: シミュレーション
    - id: cache
      label: File Cache
    - id: file
      label: ファイル
    - id: down
      label: 下流の作業
  items:
    - id: result
      label: 計算結果 f1-48
    - id: old
      label: 上流の変更
  steps:
    - short: 重い処理
      verdict: △ キャッシュがないと、クックのたびに再計算の待ち時間がかかる
      place:
        result: sim
        old: null
      state:
        result: calc
      highlight:
        - result
    - short: ノードを置く
      verdict: ○ File Cacheを重い処理の直後に置き、境目を作る
      place:
        result: cache
      zoneFocus:
        - cache
    - short: 書き出す
      verdict: ○ 結果をファイルへ保存し、計算と作業を切り離す
      place:
        result: file
      state:
        result: saved
      highlight:
        - result
    - short: 読み込む
      verdict: ○ 以降はファイルを読み込むだけ。再計算なしで下流を確認できる
      place:
        result: down
      highlight:
        - result
    - short: 更新する
      verdict: △ 上流を変えたら古い結果のまま。必要なときだけ作り直す
      place:
        old: sim
      state:
        result: stale
      highlight:
        - result
        - old
  summary: File Cacheは計算結果をファイルに固定し、下流は読み込みで進める。上流変更時は更新忘れに注意する。
tips:
  - 上流を変えたら、キャッシュが古いまま使われていないか更新時刻で確かめる
  - シミュレーションの保存先は容量が膨らむので、不要な連番を残さない運用にするとよい
  - 下流の調整だけなら読み込みのまま進め、作り直しは上流変更時だけに絞るとよい
---

## 概要

**キャッシュ**は、重い計算の結果を、**ファイルに保存して使い回す**こと。Houdiniでは**File Cache**ノードを使う。シミュレーションなどの計算を毎回やり直さずに済み、確認や後の作業が速くなる。

## 基礎文法

| 操作 | 役割 |
| --- | --- |
| 書き出し | 結果をファイルに保存する |
| 読み込み | 保存したファイルから、結果を使う |

## つまずきやすい点

- 上流の設定を変えたのに、キャッシュを更新し忘れると、古い結果が使われ続ける
- 保存先の容量に注意する。シミュレーションのキャッシュは、大きくなりやすい
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
cache = geo.createNode("filecache")  # 計算結果を保存・読み込みするノード
```
