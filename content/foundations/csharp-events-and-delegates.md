---
name: イベントとデリゲート
category: プログラミング言語
subcategory: C#
summary: 「関数を値として持ち回す」デリゲートと、それを安全に公開するためのイベント機構。
operationSteps:
  - label: イベントを持つクラスを用意する
    menuPath: "public event Action<int> OnDamaged;"
  - label: 購読側がハンドラを登録する
    menuPath: "health.OnDamaged += handler;"
    note: "+= で購読すると、イベント発生時にhandlerが呼ばれるようになる"
  - label: イベントが発火する
    menuPath: "OnDamaged?.Invoke(amount);"
    note: 登録された全てのハンドラが順番に呼び出される
  - label: 不要になったら購読を解除する
    menuPath: "health.OnDamaged -= handler;"
    note: 発行元が長生きする場合、解除を忘れるとメモリリークの原因になる
visual:
  kind: sequence
  question: ダメージを受けたとき、誰のハンドラが呼ばれる?
  legend:
    - key: sub
      label: 購読(+=)
      tone: blue
      mark: +
    - key: fire
      label: 発火(Invoke)
      tone: amber
      mark: →
    - key: unsub
      label: 解除(-=)
      tone: pink
      mark: −
  actors:
    - id: health
      label: Health
      note: event OnDamaged
    - id: ui
      label: UI表示
      note: 購読側
    - id: sound
      label: 効果音
      note: 購読側
  messages:
    - id: decl
      from: health
      to: health
      label: event Action<int> を公開
      note: 外部は += と -= だけ
      key: sub
    - id: subUi
      from: ui
      to: health
      label: OnDamaged += handler
      key: sub
    - id: subSound
      from: sound
      to: health
      label: OnDamaged += handler
      key: sub
    - id: dmg
      from: health
      to: health
      label: TakeDamage(30)
      key: fire
    - id: toUi
      from: health
      to: ui
      label: Invoke(30)
      note: 30のダメージを受けた
      key: fire
    - id: toSound
      from: health
      to: sound
      label: Invoke(30)
      note: 効果音を鳴らす
      key: fire
    - id: unsubUi
      from: ui
      to: health
      label: OnDamaged -= handler
      key: unsub
  steps:
    - short: 用意する
      send:
        - decl
      verdict: event で公開すると、外部からは購読と解除しかできない
    - short: 購読する
      send:
        - subUi
        - subSound
      verdict: UI表示と効果音の2つが += でハンドラを登録した
    - short: 発火する
      send:
        - dmg
        - toUi
        - toSound
      verdict: ○ TakeDamage(30) で登録済みの全ハンドラが順番に呼ばれ、30が渡る
    - short: 解除する
      send:
        - unsubUi
      verdict: 不要になった UI表示は -= で解除する。発行元が長生きする場合は、忘れると参照が残りメモリリークになる
  summary: event は購読(+=)と解除(-=)だけを外部に許す公開方法。発火時は登録済みハンドラが順に呼ばれ、発行元が長生きする場合、解除忘れは購読側への参照を残しメモリリークになる。
tips:
  - 購読した場所と対になる解除の場所を決めておくと、シーン遷移時の解除忘れを防げる。
  - public Action のまま公開せず event を付けると、外部からの上書きや直接 Invoke を防げる。
  - ハンドラ同士の実行順に依存する処理は、購読順が変わると壊れるので避けるとよい。
---

## 概要

デリゲート(delegate)は、メソッドを参照する型。C#では関数もデータのように変数に代入したり引数として渡したりでき、その仕組みの土台になっている。イベント(event)は、デリゲートを「外部からは購読(+=)と解除(-=)しかできない」形に制限して公開するための機構で、Unityの`UnityEvent`やC#標準の`event`キーワードで広く使われる。

## 基礎文法

```csharp
public class Health
{
    public event Action<int> OnDamaged; // デリゲート型Actionを使ったイベント

    public void TakeDamage(int amount)
    {
        OnDamaged?.Invoke(amount); // 購読者がいなければ何もしない(null条件演算子)
    }
}

// 購読側
health.OnDamaged += (amount) => Debug.Log($"{amount}のダメージを受けた");
```

## つまずきやすい点

- イベントの購読を解除(`-=`)し忘れると、発行元が購読側より長生きする場合に、購読していたオブジェクトが破棄されてもイベント発行元から参照され続け、メモリリークの原因になる(特にUnityでシーン遷移時にオブジェクトが破棄される場合)
- `event`を使わず`public Action OnDamaged;`のように公開すると、外部から`OnDamaged = null;`のように上書きされたり、`Invoke()`を外部から直接呼ばれたりしてしまう。`event`キーワードはこれらの誤用を型システムレベルで防ぐ
- イベントの購読者が多い場合、発行順序は購読した順に依存する。順序に依存したロジックを組むと、購読タイミングによって挙動が変わる脆いコードになりやすい

## 実装例(コード)

```csharp
public class ScoreManager
{
    public event Action<int> OnScoreChanged;
    private int score;

    public void AddScore(int amount)
    {
        score += amount;
        OnScoreChanged?.Invoke(score);
    }
}
```
