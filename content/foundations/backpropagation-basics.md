---
name: 誤差逆伝播法(バックプロパゲーション)
category: IT知識
subcategory: AI基礎
summary: 順伝播で損失を求め、連鎖律で各重みの勾配を出力側から入力側へ逆向きに計算する方法。
claim: 勾配は、損失から入力側へ連鎖律で掛けながら逆向きに伝わる。
operationSteps:
- label: 順伝播する
  note: x=2、w=3でy=6。正解は10で、損失は(6-10)の2乗=16
- label: 損失の勾配を求める
  note: 損失のyに対する勾配は2(y-10)=-8
- label: 逆向きに伝える
  note: y=w×xなので、wの勾配は-8×x=-16
- label: 重みを更新する
  note: 学習率0.01で、wは3-0.01×(-16)=3.16へ動く
- label: 層をさかのぼる
  note: 多層でも同じ要領で、勾配を掛けながら入力側へ伝える
quiz:
- question: 誤差逆伝播法で勾配を計算する向きはどれか
  choices:
  - 入力から出力へ
  - 損失(出力)から入力側へ
  - 重みの大きい順に
  answer: 1
  explanation: 損失から連鎖律で逆向きにたどり、各重みの勾配を求める。
visual:
  kind: graph
  question: 損失16から、wの勾配-16はどう求まる?
  directed: true
  legend:
  - key: fwd
    label: 順伝播
    tone: blue
    mark: 順
  - key: bwd
    label: 逆伝播(勾配)
    tone: pink
    mark: 逆
  - key: upd
    label: 更新後
    tone: green
    mark: 新
  nodes:
  - id: x
    label: x=2
    x: 8
    y: 70
  - id: w
    label: w=3
    x: 8
    y: 25
  - id: y
    label: y=6
    x: 50
    y: 50
  - id: loss
    label: 損失16
    x: 92
    y: 50
  edges:
  - from: x
    to: y
  - from: w
    to: y
  - from: y
    to: loss
  steps:
  - short: 順伝播
    nodes:
      x: fwd
      w: fwd
      y: fwd
      loss: fwd
    edges:
      x>y: fwd
      w>y: fwd
      y>loss: fwd
    focus:
    - y
    - loss
    verdict: y=3×2=6、正解10との差から損失(6-10)の2乗=16
  - short: 損失の勾配
    nodes:
      loss: bwd
    edges:
      y>loss: bwd
    notes:
      loss: 勾配-8
    focus:
    - loss
    verdict: 損失のyに対する勾配は2×(6-10)=-8
  - short: 逆向きに伝える
    nodes:
      w: bwd
    edges:
      w>y: bwd
    notes:
      w: 勾配-16
    focus:
    - w
    verdict: wの勾配は-8×x=-8×2=-16。連鎖律で掛けながら伝わる
  - short: 更新
    nodes:
      w: upd
    notes:
      w: w=3.16
    focus:
    - w
    verdict: 学習率0.01でw=3-0.01×(-16)=3.16。yは6.32へ増え正解10に近づく
  - short: 層をさかのぼる
    focus:
    - x
    - w
    - y
    - loss
    verdict: ○ 多層でも出力側から入力側へ、勾配を掛けながら一気に求める
  summary: 順伝播で損失16を求め、逆伝播で勾配-8→-16と伝え、wを3から3.16へ更新する。
tips:
- 損失の定義(2乗か平均2乗か)で勾配の係数が変わるため、式を確認してから実装する
- 勾配が大きい例では学習率を小さくし、更新後の損失が下がるか1回で確かめる
- 順伝播の中間値を保存するため、深いモデルではメモリ使用量が増える
---

## 概要

**誤差逆伝播法**は、ニューラルネットワークの全ての重みの勾配を効率よく求める方法。まず順伝播で予測と損失を計算し、途中の値を保存する。次に損失から入力側へ、連鎖律(合成関数の微分)を使って勾配を掛けながら伝え、各重みが損失にどれだけ影響したかを求める。最後に勾配降下法で重みを更新する。

## 仕組み

- 連鎖律: `損失のwへの影響 = 損失のyへの影響 × yのwへの影響`
- 順伝播で保存した中間の値が、逆伝播の計算に必要になる
- 深いネットワークでは、勾配が小さくなりすぎる(勾配消失)・大きくなりすぎる(勾配爆発)ことがある

## つまずきやすい点

- 逆伝播は重みを直接直す方法ではなく、勾配を求める方法。更新は勾配降下法などが担う
- 活性化関数の微分が0に近いと、その先へ勾配が伝わりにくくなる
- 順伝播の値を保存するため、大きなモデルではメモリを多く使う

## 実装例(コード)

```python
x, w, target, lr = 2.0, 3.0, 10.0, 0.01
y = w * x                    # 6.0
loss = (y - target) ** 2     # 16.0
grad_y = 2 * (y - target)    # -8.0
grad_w = grad_y * x          # -16.0(連鎖律)
w = w - lr * grad_w          # 3.16
print(y, loss, grad_w, w)    # 6.0 16.0 -16.0 3.16
```
