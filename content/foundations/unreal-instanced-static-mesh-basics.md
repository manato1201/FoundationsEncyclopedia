---
name: Instanced Static Mesh(ISM)の基礎
category: ツール別
subcategory: UnrealEngine
summary: 同じメッシュを大量に置くとき、1つのコンポーネントにまとめて描画回数を減らす仕組み。
operationSteps:
  - label: "同じメッシュを大量に置く場面を見つける"
    note: "木・岩・柵など、形が同じものを何百も置く場面が対象"
  - label: "ISMコンポーネントを用意する"
    note: "メッシュとマテリアルを1つ決めた、インスタンス専用のコンポーネントを作る"
  - label: "AddInstanceで配置する"
    note: "位置・回転・拡大率のTransformだけを渡して、個体を増やす"
  - label: "まとめて描画される"
    note: "同じメッシュとマテリアルなので、描画の指示をまとめられる"
  - label: "個別の扱いが必要か見直す"
    note: "1つずつ動かす・壊すものは、通常のActorや別コンポーネントに分ける"
visual:
  kind: compare
  question: "木を100本置くとき、描画の指示は何回になる?"
  approx: true
  columns:
    - { id: separate, label: "個別Actor", tag: "100 ACTORS", tone: amber, units: { count: 20, cols: 5, label: "木100本(1マス=5本)" } }
    - { id: ism, label: "ISM", tag: "1 COMPONENT", tone: green, units: { count: 20, cols: 5, label: "木100本(1マス=5本)" } }
  steps:
    - short: "大量配置"
      cells:
        separate: { lit: 20, order: row, mark: poor, text: "1本ずつ描画を指示", note: "約100回" }
        ism: { lit: 0, text: "まだ使わない" }
      verdict: "木を100個のActorとして置くと、描画の指示もおおむね100回分になる"
    - short: "ISMを用意"
      cells:
        separate: { lit: 20, order: row, text: "個別Actorのまま", note: "約100回" }
        ism: { lit: 0, text: "コンポーネントを1つ用意" }
      verdict: "メッシュとマテリアルを決めたISMコンポーネントを1つ用意する"
    - short: "AddInstance"
      cells:
        separate: { lit: 0, text: "ISMへ移す" }
        ism: { lit: 20, order: all, text: "Transformだけ登録", note: "100個分" }
      verdict: "AddInstanceで位置・回転・拡大率だけを100個分登録していく"
    - short: "まとめて描画"
      cells:
        separate: { lit: 0, text: "置き換え済み" }
        ism: { lit: 20, order: all, mark: good, text: "まとめて描画", note: "約1回" }
      verdict: "同じ形と素材なので、100本分を約1回の指示でまとめて描画できる"
    - short: "見直し"
      cells:
        separate: { lit: 1, order: row, text: "動く5本だけ個別", note: "5回" }
        ism: { lit: 19, order: all, mark: good, text: "残り95本を集約", note: "約1回" }
      verdict: "○ 倒れる木のような個別に動くものだけ通常Actorに残し、残りはISMへ"
  summary: "形が同じ大量配置はISMでまとめる。個別に動くものだけを分けるのが使い分け。"
tips:
  - ISM化の前に、本当に同じメッシュとマテリアルで揃えられるか確かめる
  - 個体を消すときはインデックスが変わる前提で、参照の持ち方を確かめる
  - 描画が重い原因がドローコールかは、stat系の表示で先に確かめる
---

## 概要

**Instanced Static Mesh(ISM)**は、同じStatic Meshを大量に置くためのコンポーネント。個体ごとにActorを作る代わりに、1つのコンポーネントが「形は1つ、配置(Transform)は多数」を持ち、まとめて描画する。森の木、岩、柵、弾薬箱のような配置に向く。

## 基礎文法

| 項目 | 個別Actor | ISM |
| --- | --- | --- |
| メッシュ・マテリアル | 個体ごとに持てる | 全個体で共通 |
| 配置 | ActorのTransform | `AddInstance`で渡すTransform |
| 描画の指示 | 個体数ぶん増えやすい | まとめて出せる |
| 個別の動き・破壊 | 得意 | 苦手(分けるのが基本) |

## つまずきやすい点

- 全個体が同じメッシュとマテリアルを共有する。「この木だけ色を変える」「この岩だけ壊れる」といった個別の扱いは苦手で、必要なものは通常Actorに分ける
- よくある誤解は「ISMにすれば何でも速くなる」こと。重さの原因がポリゴン数やマテリアルの複雑さなら、まとめても解決しない
- 個体を削除すると残りのインデックスが変わりうる。「何番の木か」を長期間覚える設計は避ける
- 広い範囲に散らばる配置では、階層化して部分的に描画を止められるHierarchical ISM(HISM)も選択肢になる

## 実装例(コード)

```cpp
// ISMコンポーネントに、配置だけを100個分登録する
for (int32 i = 0; i < 100; ++i)
{
    FVector Location(i * 300.0f, 0.0f, 0.0f); // 300cm間隔に並べる例
    FTransform Transform(FRotator::ZeroRotator, Location, FVector::OneVector);
    TreeInstances->AddInstance(Transform);
}
```

## まとめ

同じ形の大量配置はISMで1つにまとめ、描画の指示を減らす。個別に動く・壊れるものだけを通常のActorに分けるのが基本の使い分け。
