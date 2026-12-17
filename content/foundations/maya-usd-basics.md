---
name: USDの基礎(Maya)
category: DCC
subcategory: Maya
summary: USDは、シーンをプリムの階層とレイヤーの重ね合わせで表す形式。Mayaでは参照として開き、差分を別レイヤーに書ける。
operationSteps:
  - label: USDステージを開く
    note: Maya USDの機能でUSDファイルを開くと、ステージとして参照表示される
  - label: プリムの階層を確認する
    note: /World/Hero/Bodyのようなパスで、部品が階層として並ぶ
  - label: 編集先のレイヤーを決める
    note: 元データを書き換えず、差分を書くレイヤーを編集対象にする
  - label: 位置や表示を上書き(オーバーライド)する
    note: 変更は編集先レイヤーに差分として記録され、元の値は残る
  - label: レイヤーを保存して受け渡しを確認する
    note: 元への参照と重ね順を含めて渡せば、元のシーンに差分を重ねて再現できる
visual:
  kind: tree
  mode: tree
  question: USDで位置を変えると、元のデータは書き換わる?
  valueLabel: 値
  legend:
    - key: base
      label: 元レイヤーの値
      tone: blue
      mark: 元
    - key: over
      label: 差分レイヤーの上書き
      tone: amber
      mark: 差
  items:
    - id: world
      label: /World
    - id: hero
      label: Hero
      parent: world
    - id: body
      label: Body(Mesh)
      parent: hero
    - id: light
      label: KeyLight
      parent: world
  steps:
    - short: ステージを開く
      state: { hero: base, body: base, light: base }
      values: { hero: "X=0", body: メッシュ, light: 点灯 }
      verdict: USDを開くとプリムの階層がステージとして表示される。値は元レイヤーのもの
    - short: 階層を確認
      focus: [hero, body]
      verdict: /World/Hero/Bodyのようにパスで部品を指せる。階層がそのまま住所になる
    - short: 編集先を決める
      focus: [world]
      verdict: 差分を書くレイヤーを編集対象にする。元ファイルは開いたまま書き換えない
    - short: 上書きする
      state: { hero: over }
      values: { hero: "X=2(差分)" }
      verdict: HeroをX=2へ動かすと、変更は差分レイヤーに記録され、元のX=0は残る
    - short: 保存して確認
      state: { body: base, light: base }
      verdict: ○ 差分レイヤーを外せば元の配置に戻る。重ね合わせで最終形が決まる
  summary: USDはプリム階層とレイヤーの重ね合わせ。変更は差分として書き、元は残せる。
tips:
  - 変更が保存されないときは、編集対象レイヤーが意図したものか最初に確かめる
  - 取り込み(import)と参照のまま開く方法では、元の更新への追従が違う
  - プリムのパス名を変えると差分の宛先がずれるので、命名は早めに固定する
---

## 概要

**USD(Universal Scene Description)**は、3Dシーンを**プリム(Prim)**の階層と、**レイヤー**の重ね合わせで表す形式。メッシュ単体の受け渡し形式というより、配置・ライト・マテリアル・差分まで含めた「シーンの記述」を扱う。MayaではMaya USDの機能でUSDファイルを開き、ステージとして参照しながら作業できる。

最大の特徴は、変更を元データの書き換えではなく、別レイヤーへの**上書き(オーバーライド)**として記録できること。差分レイヤーを外せば元に戻り、重ねる順序で最終形が決まる。

## 仕組み

| 要素 | 意味 |
| --- | --- |
| ステージ | レイヤーを重ねた結果として見えるシーン全体 |
| プリム | 階層の各部品。/World/Heroのようなパスで指す |
| レイヤー | 値の記録単位。重ね合わせで上書き関係が決まる |
| 編集対象レイヤー | 変更の書き込み先。ここを間違えると保存先がずれる |

参照・ペイロード・バリアントなど、部品の取り込み方や切り替えの仕組みもUSDにはあるが、まずは階層とレイヤーの考え方が土台になる。

## 具体例

レイアウト担当が背景シーンのUSDを開き、キャラクターの配置だけを差分レイヤーに書き、元への参照と重ね順と一緒にアニメーション担当へ渡す。背景の元データは書き換わっていないため、背景側が更新されても差分を重ね直すだけで済む。上の図のように、X=0という元の値とX=2という差分が同時に存在し、重ねた結果が表示される。

## つまずきやすい点(よくある誤解)

- USDは単なるメッシュ形式ではなく、階層・差分・参照を含むシーン記述である
- Mayaシーンへ取り込む方法と、参照のまま開く方法では、元ファイル更新への追従が異なる
- 変更したのに保存されていない場合、編集対象レイヤーが別のレイヤーになっていることが多い
- プリム名や階層を変えると、既存の差分が宛先を失って効かなくなる

## 実装例(コード)

```python
from pxr import Usd

stage = Usd.Stage.Open("scene.usda")       # ステージを開く
for prim in stage.Traverse():              # プリムを階層順にたどる
    print(prim.GetPath(), prim.GetTypeName())
```

Maya USDが有効な環境では、MayaのPythonからも同じUSD APIを使える。ファイル名は実際のパスに置き換える。

## まとめ

USDの核は「プリムの階層」と「レイヤーの重ね合わせによる差分」。元を書き換えずに変更を積めることが、複数担当・複数ソフトでの受け渡しを支える。
