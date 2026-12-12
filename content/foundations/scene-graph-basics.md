---
name: シーングラフの基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: シーン内のオブジェクトを親子関係の木構造で管理し、変換(位置・回転・スケール)を連鎖的に伝播させる仕組み。
operationSteps:
  - label: "オブジェクトを木で表す"
    note: "ルートの下に、親子関係で、オブジェクトをぶら下げる"
  - label: "親の変換を決める"
    note: "親の位置・回転・拡大を、設定する"
  - label: "子は親からの相対で表す"
    note: "子の値は、親から見た相対の値になる"
  - label: "親を動かすと子も動く"
    note: "親の変換が、子へ連鎖して伝わる"
  - label: "世界での位置を求める"
    note: "親から順に変換を掛け合わせて、世界での位置を求める"
visual:
  kind: tree
  question: 親を動かすと、なぜ子まで一緒に動く?
  legend:
    - key: moved
      label: 動いた
      tone: amber
      mark: 動
    - key: world
      label: ワールド座標
      tone: green
      mark: 世
  mode: tree
  valueLabel: ローカル座標
  items:
    - id: world
      label: World
    - id: player
      label: Player
      parent: world
    - id: holder
      label: WeaponHolder
      parent: player
    - id: sword
      label: Sword
      parent: holder
    - id: camera
      label: Camera
      parent: player
  steps:
    - short: 木で表す
      reveal:
        - world
        - player
        - holder
        - sword
        - camera
      values:
        player: (2,0)
        holder: (0,1)
        sword: (1,0)
        camera: (-3,2)
      verdict: Worldの下にPlayer、その下にWeaponHolderとSword、Cameraをぶら下げる
    - short: 親の変換
      focus:
        - player
      values:
        player: 位置(2,0)
      verdict: 親Playerの位置を(2,0)に決める
    - short: 相対で表す
      focus:
        - holder
        - sword
      values:
        holder: 親から(0,1)
        sword: 親から(1,0)
      verdict: 子の値は親から見た相対値。SwordはHolderから右へ1
    - short: 親を動かす
      state:
        player: moved
        holder: moved
        sword: moved
        camera: moved
      values:
        player: 位置(5,0)
      verdict: ○ Playerを(5,0)へ動かすと、子も全員一緒に右へ3ずれる
    - short: 世界位置
      state:
        sword: world
      values:
        sword: (5+0+1, 0+1+0)=(6,1)
      focus:
        - sword
      verdict: ○ この例は平行移動だけなので足し算で求まり、Swordのワールド座標は(6,1)。一般には変換を順に合成する
  summary: 子は親からの相対値を持ち、ワールド座標は親から順に掛け合わせて求める。親のスケールも子へ伝わる。
tips:
  - 子の大きさが想定と違う場合は、親のスケールが連動していないか階層をさかのぼって確かめるとよい
  - 階層が深いほどワールド座標の計算が増えるので、大量の物では階層を浅く保つとよい
  - 物理で動く物を他の物の子にすると変換伝播と競合するので、親子付けは慎重に決めるとよい
---

## 概要

シーングラフは、ゲーム(または3Dシーン)内の全てのオブジェクトを、親子関係を持つ木構造として管理する仕組み。あるオブジェクト(親)を動かすと、その子オブジェクト全てが連動して動く、という直感的な振る舞いは、このシーングラフの構造によって実現されている。

## 基礎文法

```
World(ルート)
  └── Player
        ├── WeaponHolder
        │     └── Sword
        └── Camera
```

- 各オブジェクトは「ローカル座標」(親から見た相対的な位置)を持つ
- 実際にワールド上でどこにあるか(ワールド座標)は、親から順にローカル座標を掛け合わせて(変換行列を連鎖させて)計算される

## つまずきやすい点

- 親オブジェクトのスケールを変更すると、子オブジェクトのスケールも連動して変化する。意図せず親のスケールを触ってしまい、子のサイズが想定と異なる、という混乱が起きやすい
- 深い階層の親子関係([フラスタムカリングの基礎](/foundations/frustum-culling-basics)のような最適化とも関わる)は、ワールド座標を求めるための行列計算の回数が増え、大量のオブジェクトを扱う場合にパフォーマンスへ影響することがある
- 物理演算で動くオブジェクト([Unity物理エンジンの基礎](/foundations/unity-physics-basics))を、他のオブジェクトの子として親子付けすると、物理エンジンの計算と親からの変換伝播が競合し、不安定な挙動を起こすことがある

## 実装例(コード)

```csharp
// Unityでの親子関係の設定例
weapon.transform.SetParent(weaponHolder.transform, worldPositionStays: false);
```
