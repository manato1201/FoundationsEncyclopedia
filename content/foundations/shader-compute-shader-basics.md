---
name: コンピュートシェーダーの基礎
category: プログラミング言語
subcategory: シェーダー言語
masteryBadge: advanced
summary: 描画パイプラインを介さず、GPUを汎用的な並列計算装置として使うためのシェーダーステージ。
operationSteps:
  - label: "計算用のバッファを用意する"
    note: "入出力のデータを、GPUのメモリへ置く"
  - label: "コンピュートシェーダーを書く"
    note: "1つのスレッドが行う処理を、書く"
  - label: "スレッド数を決める"
    note: "1グループのスレッド数(numthreads)と、Dispatchするグループ数を決める"
  - label: "Dispatchで実行する"
    note: "GPUへ、計算を依頼する"
  - label: "結果を読み出す"
    note: "バッファの中の結果を、使う、または読み出す"
visual:
  kind: grid
  question: 64個のパーティクルを毎フレーム一定量下げる計算は、どう並列に進む?
  legend:
    - key: buf
      label: バッファの要素
      tone: blue
      mark: ・
    - key: run
      label: スレッドが計算中
      tone: amber
      mark: 計
    - key: done
      label: 更新済み
      tone: green
      mark: ✓
  rows:
    - 要素
    - スレッド
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
  rowLabel: 対応
  colLabel: 先頭8要素で代表(全64要素)
  steps:
    - short: バッファ用意
      cells:
        0,0: buf
        0,1: buf
        0,2: buf
        0,3: buf
        0,4: buf
        0,5: buf
        0,6: buf
        0,7: buf
      values:
        0,0: y=10
        0,1: y=10
        0,2: y=10
        0,3: y=10
        0,4: y=10
        0,5: y=10
        0,6: y=10
        0,7: y=10
      callout:
        value: 64 要素
      verdict: 入出力のPositions[64]をGPUメモリへ置く
    - short: シェーダーを書く
      cells:
        0,0: run
        1,0: run
      values:
        1,0: id.x=0
      focus:
        - 0,0
        - 1,0
      verdict: 書くのは1スレッド分の処理。id.xで自分の要素を知る
    - short: スレッド数を決める
      cells:
        1,0: run
        1,1: run
        1,2: run
        1,3: run
        1,4: run
        1,5: run
        1,6: run
        1,7: run
        0,0: buf
      focus:
        - 1,0
        - 1,1
        - 1,2
        - 1,3
        - 1,4
        - 1,5
        - 1,6
        - 1,7
      callout:
        value: 64 スレッド
      verdict: '[numthreads(64,1,1)]で1グループ64スレッドと決める。Dispatchのグループ数は別に決める'
    - short: Dispatch
      cells:
        0,0: done
        0,1: done
        0,2: done
        0,3: done
        0,4: done
        0,5: done
        0,6: done
        0,7: done
        1,0: done
        1,1: done
        1,2: done
        1,3: done
        1,4: done
        1,5: done
        1,6: done
        1,7: done
      values:
        0,0: y−Δt
        0,1: y−Δt
        0,2: y−Δt
        0,3: y−Δt
        0,4: y−Δt
        0,5: y−Δt
        0,6: y−Δt
        0,7: y−Δt
      callout:
        value: 64 並列
      verdict: ○ Dispatchで64要素が同時に更新される。1つずつ回さない
    - short: 結果を使う
      focus:
        - 0,0
        - 0,7
      verdict: 結果はGPU側でそのまま描画に使うと速い。CPUへ読み戻すと同期で重くなる
  summary: バッファを用意し、1スレッド分の処理を書き、Dispatchで全要素を並列に更新する。
tips:
  - numthreadsは32や64の倍数にすると、ハードウェアの都合で無駄なスレッドが出にくい
  - 結果の読み戻しは同期で重くなりやすいので、本当に必要か設計段階で確かめる
  - 同じ場所へ複数スレッドが書くときは、アトミック操作か書き込み先の分離で競合を避ける
---

## 概要

コンピュートシェーダーは、頂点シェーダー・フラグメントシェーダーのような描画パイプラインの一部ではなく、GPUの並列計算能力を任意の計算に使うための独立したシェーダーステージ。パーティクルシミュレーション、ポストエフェクト、地形生成のような「大量のデータに同じ計算を並列に適用したい」処理に向く。

## 基礎文法

```hlsl
// HLSLでのコンピュートシェーダーの例
RWStructuredBuffer<float3> Positions; // 読み書き可能なバッファ

[numthreads(64, 1, 1)] // 1グループあたり64スレッド
void CSMain(uint3 id : SV_DispatchThreadID) {
    Positions[id.x] += float3(0, -1.0, 0) * _DeltaTime; // 一定速度で下げる例（重力で加速させるなら速度も保持する）
}
```

```csharp
// C#側(Unity)からのディスパッチ例
computeShader.SetBuffer(kernel, "Positions", positionsBuffer);
computeShader.Dispatch(kernel, particleCount / 64, 1, 1);
```

## つまずきやすい点

- `[numthreads(x, y, z)]`で指定するスレッドグループのサイズは、GPUのハードウェア特性(ワープ/ウェーブサイズ)に合わせて64や32の倍数にするのが一般的。適当な値にすると一部のスレッドが無駄になる
- CPU側からGPUのバッファへ結果を読み戻す(`GetData`等)処理は、GPUの計算完了を待つ同期処理になりやすく、フレームレートに直結する重い操作になりがち。読み戻しが本当に必要かどうかを設計段階で見極める必要がある
- 通常の描画シェーダーと異なり、コンピュートシェーダーは「同じデータへの複数スレッドからの同時書き込み」が起きうる。競合を避けるにはアトミック操作や、書き込み先を分離する設計が必要になる

## 実装例(コード)

```hlsl
// アトミック加算で複数スレッドからの同時書き込みを安全に行う例
RWStructuredBuffer<int> Counter;

[numthreads(64, 1, 1)]
void CSMain(uint3 id : SV_DispatchThreadID) {
    InterlockedAdd(Counter[0], 1);
}
```
