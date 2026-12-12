---
name: レンダーレイヤーの基礎
category: DCC
subcategory: Maya
summary: 同じシーンを複数の「見え方」に分けてレンダリングし、後工程での合成の自由度を高める仕組み。
operationSteps:
  - label: "分けて出したい要素を決める"
    note: "キャラクター・背景はレイヤー、影・反射はAOVで分けるなど、別々に取り出したいものを決める"
  - label: "レンダーレイヤーを作る"
    note: "要素ごとに、レイヤーを作って、オブジェクトを割り当てる"
  - label: "レイヤーごとに設定を変える"
    note: "マテリアルやライトの設定を、レイヤーごとに調整する"
  - label: "レイヤーごとにレンダリングする"
    note: "レイヤーは別々の画像として出力し、AOVは同じレンダリング内から出力する"
  - label: "後工程で合成する"
    note: "出力した画像を、コンポジットソフトで合成して調整する"
visual:
  kind: compare
  question: 同じシーンを、分けて出すと何が得られる?
  columns:
    - id: char
      label: キャラクター
      tag: LAYER 1
      tone: cyan
      units:
        count: 16
        cols: 4
        label: 描画する要素
    - id: bg
      label: 背景
      tag: LAYER 2
      tone: green
      units:
        count: 16
        cols: 4
    - id: shadow
      label: 影AOV
      tag: AOV
      tone: violet
      units:
        count: 16
        cols: 4
    - id: refl
      label: 反射AOV
      tag: AOV
      tone: amber
      units:
        count: 16
        cols: 4
  steps:
    - cells:
        char:
          lit: 16
          order: all
          mark: fair
          text: 全部入り
        bg:
          lit: 16
          order: all
          mark: fair
          text: 全部入り
        shadow:
          lit: 16
          order: all
          mark: fair
          text: 全部入り
        refl:
          lit: 16
          order: all
          mark: fair
          text: 全部入り
      short: 要素を決める
      verdict: △ 1枚に全部入っていると、後から個別に直せない
    - cells:
        char:
          lit: 6
          order: all
          mark: good
          text: キャラだけ
        bg:
          lit: 10
          order: all
          mark: good
          text: 背景だけ
        shadow:
          lit: 4
          order: all
          mark: good
          text: 影だけ
        refl:
          lit: 3
          order: all
          mark: good
          text: 反射だけ
      short: レイヤー作成
      verdict: ○ キャラ・背景はレイヤーに割り当て、影・反射はAOVとして取り出す
    - cells:
        char:
          lit: 6
          order: all
          mark: good
          text: ライト強め
        bg:
          lit: 10
          order: all
          mark: fair
          text: 露出を下げる
        shadow:
          lit: 4
          order: all
          mark: good
          text: 濃さを調整
        refl:
          lit: 3
          order: all
          mark: fair
          text: 反射を弱める
      short: 設定を変える
      verdict: レイヤーは設定を上書きでき、AOVは抽出する成分を決める
    - cells:
        char:
          lit: 6
          order: all
          mark: good
          text: 画像1
        bg:
          lit: 10
          order: all
          mark: good
          text: 画像2
        shadow:
          lit: 4
          order: all
          mark: good
          text: AOV出力
        refl:
          lit: 3
          order: all
          mark: good
          text: AOV出力
      short: 分けて出力
      verdict: レイヤーは別々の画像、AOVは同じレンダリング内から出力する
    - cells:
        char:
          lit: 6
          order: all
          mark: good
          text: 合成に使う
        bg:
          lit: 10
          order: all
          mark: good
          text: 合成に使う
        shadow:
          lit: 4
          order: all
          mark: good
          text: 合成に使う
        refl:
          lit: 3
          order: all
          mark: good
          text: 合成に使う
      short: 合成
      verdict: ○ 合成側で濃さや色を調整できる自由度が残る
  summary: 分けるほど後工程の自由度は上がるが、レイヤーごとにレンダリングが走る分、総時間は増えやすい(AOVは同じレンダリング内に出力できる)。
tips:
  - 分ける粒度は、後工程でどこまで調整したいかから決めるとよい
  - レイヤー単体でなく、合成結果を見ながら露出を合わせるとよい
  - 影や反射のパスはレンダラーごとに設定が違うため、使用中の文書で確かめるとよい
---

## 概要

レンダーレイヤーは、同じシーンから複数の異なるレンダリング結果(キャラクターだけ、背景だけ等)を出力できるようにする仕組み。影・反射だけの抽出はAOVとして同じレンダリング内に出力されることが多い。レイヤーを別々の画像として出力し、コンポジットソフト(After Effects、Nuke等)で組み合わせることで、レンダリング後の調整の自由度を高められる。

## 基礎文法

典型的なレイヤー分割の例:

```
レンダーレイヤー1: キャラクターのみ(オブジェクト割り当てで分ける)
レンダーレイヤー2: 背景のみ
AOV: 影だけを抽出したパス(Shadow Pass、同じレンダリング内に出力)
AOV: 反射だけを抽出したパス(Reflection Pass、同じレンダリング内に出力)
```

レンダーレイヤーはオブジェクト割り当てで分け、各レイヤーごとに表示するオブジェクトやレンダリング設定(ライトの有無等)を個別に上書きできる。影・反射の抽出は通常レンダラーのAOVとして、同一レンダリング内に出力されるもので、仕組みが異なる。

## つまずきやすい点

- レイヤーを細かく分けすぎると、レイヤーごとにレンダリングが走る分、総時間は増えやすい(各レイヤーは対象が絞られるため1枚あたりは短くなり得て、AOVは追加レンダリングなしに出力できる)。「後工程でどこまで調整したいか」を踏まえて、必要なレイヤー分割の粒度を判断する必要がある
- 各レイヤーの露出やライティングを個別に調整すると、それぞれのレイヤーを単体で見たときは正しく見えても、実際に合成した結果が意図した見た目と一致しないことがある。最終的な合成結果を都度確認しながら調整するワークフローが重要
- 影や反射だけを抽出した特殊なパス(AOV: Arbitrary Output Variable)は、レンダラーの種類によって対応状況や設定方法が異なる。使用するレンダラー(Arnold等)のドキュメントに沿った設定が必要になる

## 実装例(コード)

このエントリはレンダリングワークフローの概念が主題のため、コード例の代わりに上記のレイヤー構成例で説明しています。
