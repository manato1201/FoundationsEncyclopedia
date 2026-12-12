---
name: Niagara(エフェクト)の基礎
category: ツール別
subcategory: UnrealEngine
masteryBadge: next
summary: パーティクル(火花、煙、魔法エフェクト等)を、モジュール化された仕組みで柔軟に構築するUnreal Engineのビジュアルエフェクトシステム。
operationSteps:
  - label: "Niagara Systemを作る"
    note: "エフェクトの、全体を持つ、システムを作る"
  - label: "エミッターを追加する"
    note: "粒を出す、エミッターを追加する"
  - label: "モジュールで動きを組む"
    note: "生成・初速・重力・色などを、モジュールで設定する"
  - label: "時間による変化を加える"
    note: "寿命の間に、大きさや色を、変える"
  - label: "レベルに配置して再生する"
    note: "エフェクトを、置いて、確認する"
visual:
  items:
    - id: system
      label: Niagara System
      tag: 全体
    - hidden: true
      id: emitter
      label: Emitter 火花
      parent: system
    - hidden: true
      id: espawn
      label: Emitter Spawn
      parent: emitter
    - hidden: true
      id: eupdate
      label: Emitter Update
      parent: emitter
    - hidden: true
      id: pspawn
      label: Particle Spawn
      parent: emitter
    - hidden: true
      id: pupdate
      label: Particle Update
      parent: emitter
    - hidden: true
      id: render
      label: Render
      parent: emitter
  kind: tree
  legend:
    - key: spawn
      label: 生成時だけ
      mark: 生
      tone: cyan
    - key: update
      label: 毎フレーム更新
      mark: 更
      tone: amber
    - key: render
      label: 描画
      mark: 描
      tone: green
  mode: tree
  question: 火花は、発生から消えるまでにどう変わる?
  steps:
    - focus:
        - system
      short: システム
      values:
        system: 火花エフェクト全体
      verdict: Niagara Systemがエフェクト全体を持つ
    - focus:
        - emitter
      reveal:
        - emitter
      short: エミッター
      values:
        emitter: 粒を出す発生源
      verdict: 火花を出すEmitterを1つ追加する
    - reveal:
        - espawn
        - eupdate
        - pspawn
        - pupdate
        - render
      run:
        - espawn
        - eupdate
        - pspawn
        - pupdate
        - render
      short: モジュール
      state:
        espawn: spawn
        eupdate: update
        pspawn: spawn
        pupdate: update
        render: render
      values:
        espawn: 生成時に一度だけ
        eupdate: 発生数などを更新
        pspawn: 初速・寿命を設定
        pupdate: 重力で落とす
        render: 小さいスプライト
      verdict: 生成時の初期化と毎フレーム更新を分けて組む
    - focus:
        - pupdate
      loop:
        - pupdate
      short: 時間変化
      values:
        emitter: 寿命の後半
        pupdate: 小さく・赤から灰へ
        render: 薄く描く
      verdict: 寿命の間に粒は小さくなり、色も赤から灰へ変わる
    - focus:
        - system
      run:
        - emitter
        - render
      short: 配置再生
      values:
        emitter: 火花が飛ぶ
        system: レベルで再生中
      verdict: ○ レベルに置くと発生・更新・描画が順に回る
  summary: Emitter Spawn→Emitter Update→Particle Spawn→Particle Updateの順序を押さえ、Renderは描画設定として分けて見る。
  valueLabel: 粒の状態
tips:
  - 初期化のつもりの処理はParticle Spawnへ置き、毎フレーム実行されていないか確かめる
  - 粒数を増やす前にGPUとCPUのどちらで処理するか決め、負荷を実機で確かめる
  - パラメーターが多いので、プリセットやテンプレートから始めて差分だけ調整するとよい
---

## 概要

Niagaraは、Unreal Engineのビジュアルエフェクト(パーティクル)を構築するためのシステム。[Blenderのパーティクルシステム](/foundations/blender-particle-system-basics)と同様に大量の小さな要素を扱うが、Niagaraは各処理段階(発生、更新、描画)をモジュール単位で自由に組み合わせられる、より柔軟な設計になっている。

## 基礎文法

Niagaraのシステム構成:

```
System(全体)
  └── Emitter(発生源1つ分)
        ├── Emitter Update(発生源自体の設定)
        ├── Particle Spawn(パーティクル生成時の初期化)
        ├── Particle Update(毎フレームの更新、重力・速度等)
        └── Render(描画方法、スプライト/メッシュ等)
```

## つまずきやすい点

- パーティクル数を増やすほど視覚的な密度は上がるが、GPU/CPUの負荷が直線的またはそれ以上に増加する。特にGPUシミュレーション(大量のパーティクルを高速に処理する方式)とCPUシミュレーション(より複雑なロジックが書けるが数が少なめ)は用途によって使い分ける必要がある
- モジュールの実行順序(Emitter Update → Particle Spawn → Particle Update)を理解していないと、「初期化のつもりで書いた処理が、実は毎フレーム実行されていた」といった意図しない挙動に気づきにくい
- Niagaraのエフェクトは見た目の調整を繰り返しながら作り込む性質が強く、パラメータの数が非常に多い。プリセットやテンプレートを活用し、ゼロから全てを組み立てないことが効率的な制作の鍵になる

## 実装例(コード)

```cpp
// C++からNiagaraエフェクトを再生する例
UNiagaraFunctionLibrary::SpawnSystemAtLocation(
    GetWorld(), NiagaraEffect, GetActorLocation()
);
```
