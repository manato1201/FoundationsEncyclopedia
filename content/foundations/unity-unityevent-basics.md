---
name: UnityEventの基礎
category: ツール別
subcategory: Unity
summary: Inspector上で呼び出し先を割り当てられるイベント。コードを書かずに「押されたら開く」のような配線ができる。
operationSteps:
  - label: UnityEventの欄を用意する
    note: SerializeFieldで公開するとInspectorに割り当て欄が出る
  - label: Inspectorで呼び出し先を登録する
    note: オブジェクトと、そのpublicメソッドを選んで割り当てる
  - label: Invokeで発火する
    note: 登録されたメソッドが呼ばれる。実行順には依存しない配線にする
  - label: 引数付きにする
    note: UnityEvent<int>の派生クラスを定義すると値も渡せる
  - label: コードからも登録・解除する
    note: AddListenerとRemoveListenerで実行時に配線を変えられる
visual:
  kind: nodes
  question: ボタンが押されると、登録した処理はどう呼ばれる?
  legend:
    - { key: fired, label: 呼ばれた, tone: green, mark: 呼 }
    - { key: waiting, label: 待機中, tone: gray, mark: 待 }
  nodes:
    - { id: button, label: ボタン, tag: UI, col: 0, row: 1, tone: cyan, outputs: [onClick] }
    - { id: event, label: UnityEvent, tag: EVENT, col: 1, row: 1, tone: violet, inputs: [発火], outputs: [登録先へ] }
    - { id: door, label: "Door.Open()", tag: METHOD, col: 2, row: 0, tone: green, inputs: [呼び出し] }
    - { id: sound, label: "Sound.Play()", tag: METHOD, col: 2, row: 1, tone: amber, inputs: [呼び出し] }
    - { id: score, label: "Score.Add(値)", tag: METHOD, col: 2, row: 2, tone: pink, inputs: [呼び出し] }
  edges:
    - { id: e1, from: "button.onClick", to: "event.発火" }
    - { id: e2, from: "event.登録先へ", to: "door.呼び出し" }
    - { id: e3, from: "event.登録先へ", to: "sound.呼び出し" }
    - { id: e4, from: "event.登録先へ", to: "score.呼び出し" }
  steps:
    - short: 欄を用意
      show: [event]
      state: { event: waiting }
      verdict: SerializeFieldのUnityEvent欄を用意する。まだ誰も登録されていない
    - short: Inspector登録
      show: [door, sound, score]
      connect: [e2, e3, e4]
      state: { door: waiting, sound: waiting, score: waiting }
      verdict: Inspectorで3つのメソッドを登録する。コード側は呼び出し先を知らない
    - short: Invoke
      show: [button]
      connect: [e1]
      flow: [e1, e2, e3, e4]
      state: { event: fired, door: fired, sound: fired, score: fired }
      verdict: ○ ボタンのonClickが発火すると、登録した3つがまとめて呼ばれる
    - short: 引数付き
      values: { "event.登録先へ": "10を渡す" }
      focus: [score]
      verdict: UnityEvent<int>の派生クラスにすると、発火側から値を渡して受け手で使える
    - short: コード登録
      flow: [e2]
      focus: [event, door]
      verdict: AddListenerで実行時にも登録でき、RemoveListenerで外せる。解除漏れに注意する
  summary: UnityEventはInspectorで配線できるイベント。発火側と処理側を疎結合に保てる。
tips:
  - 呼ばれないときは、登録先メソッドがpublicで引数の型が合っているか確かめる
  - AddListenerした処理は、不要になったらRemoveListenerで外すと二重登録を防げる
  - 処理の順序に依存する配線は避け、各処理が独立に動く形にすると壊れにくい
---

## 概要

**UnityEvent**は、Inspector上で「どのオブジェクトの、どのメソッドを呼ぶか」を割り当てられるイベント。ボタンの `onClick` が代表例で、コードを書かずに「押されたら扉を開き、音を鳴らし、スコアを足す」という配線ができる。

C#標準のイベントやデリゲートとの違いは、登録内容がシーンやPrefabに**保存される**こと。C#側の仕組みは[C#のイベントとデリゲート](/foundations/csharp-events-and-delegates)を参照。

## 仕組み

- `[SerializeField] private UnityEvent onOpened;` のように公開すると、Inspectorに登録欄が出る
- 登録できるのは、対象オブジェクトの**publicメソッド**。引数はなし、または型が合うもの1つまでが基本
- `Invoke()` を呼ぶと、登録されたメソッドが順に実行される。ただし実行順に依存する設計は避ける(tips参照)
- `UnityEvent<int>` のように型引数を付けると、発火時に値を渡せる。Inspectorに出すには、版によっては `[Serializable]` な派生クラスとして定義する必要がある
- コードからは `AddListener` / `RemoveListener` で実行時の登録・解除もできる
- Inspectorで登録したものは永続リスナー、コードで登録したものは実行時リスナーとして区別される

具体例として、宝箱のスクリプトは「開いた」というUnityEventだけを持ち、音・演出・実績解除はInspector側で割り当てる。宝箱のコードを変更せずに、シーンごとに反応を変えられる。

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.Events;

public class TreasureChest : MonoBehaviour
{
    [SerializeField] private UnityEvent onOpened;
    [SerializeField] private IntUnityEvent onGoldGained;

    // 型引数付きは派生クラスにするとInspectorで確実に表示できる
    [System.Serializable]
    public class IntUnityEvent : UnityEvent<int> { }

    private bool opened;

    public void Open()
    {
        if (opened) return;
        opened = true;
        onOpened.Invoke();        // Inspectorで登録した処理が呼ばれる
        onGoldGained.Invoke(100); // 値付きで発火する
    }
}
```

受け手側は通常のpublicメソッドでよい。

```csharp
using UnityEngine;

public class ScoreView : MonoBehaviour
{
    public void AddGold(int amount)
    {
        Debug.Log($"ゴールド +{amount}");
    }
}
```

`onGoldGained` の登録欄でこの `AddGold` を選ぶと、発火時の値が引数として渡る。

## よくある誤解

- **「privateメソッドも登録できる」**: Inspectorから選べるのはpublicメソッドのみ
- **「登録した処理は並行に動く」**: 同じスレッドで順番に呼ばれる。重い処理があればその分止まる
- **「AddListenerは自動で解除される」**: 解除されない。オブジェクト破棄後も残ると、呼ばれたときに問題になることがある

## まとめ

UnityEventは配線をInspectorに外出しする仕組み。発火側は「何が起きたか」だけを伝え、反応はシーンやPrefab側で組み替えることで、疎結合な構成にできる。
