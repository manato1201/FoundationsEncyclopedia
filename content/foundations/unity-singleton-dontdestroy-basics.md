---
name: "シングルトンとDontDestroyOnLoadの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "シーンをまたいで1つだけ残したいオブジェクトを、DontDestroyOnLoadで保持する。"
operationSteps:
  - label: "1つだけ必要なものを決める"
    note: "音の管理や、ゲーム全体の状態など、シーンをまたいで1つあればよいものを決める"
  - label: "静的なInstanceを持たせる"
    note: "自分自身を、staticな変数に保持して、どこからでも参照できるようにする"
  - label: "2つ目ができたら破棄する"
    note: "すでにあれば、あとから作られたものを破棄して、1つだけにする"
  - label: "DontDestroyOnLoadを呼ぶ"
    note: "シーンを切り替えても、破棄されないようにする"
  - label: "使いすぎない"
    note: "どこからでも触れる便利さの反面、依存が増える。必要なものに絞る"
visual:
  items:
    - id: gm
      label: GameManager
    - id: gm2
      label: GameManager(2つ目)
    - id: bgm
      label: BGM再生(GameManagerの子)
  kind: zones
  legend:
    - key: only
      label: 唯一の実体
      mark: 一
      tone: green
    - key: dup
      label: 重複
      mark: 重
      tone: pink
  question: シーンを切り替えたとき、GameManagerはどう残る?
  steps:
    - place:
        bgm: title
        gm: title
      short: 対象を決める
      verdict: 音の管理など、シーンをまたいで1つあればよいものを決める
    - highlight:
        - gm
      short: Instance保持
      state:
        gm: only
      verdict: static Instance に自分を保持し、どこからでも参照できるようにする
    - place:
        gm2: title
      short: 2つ目破棄
      state:
        gm2: dup
      verdict: すでに Instance があれば、あとから作られた2つ目を破棄する
    - place:
        bgm: keep
        gm: keep
        gm2: null
      short: 保持する
      verdict: ○ DontDestroyOnLoad で、Game へ切り替えても GameManager と子オブジェクトのBGM再生は残る。別オブジェクトなら個別に DontDestroyOnLoad が要る
    - short: 使いすぎない
      verdict: △ 便利さの反面、依存が増えてテストしにくくなる。必要なものに絞る
      zoneFocus:
        - keep
  summary: シングルトンで1つに保ち、DontDestroyOnLoad でシーンをまたいで残す。
  zones:
    - id: title
      label: Titleシーン
    - id: keep
      label: DontDestroyOnLoad
      note: 破棄されない領域
    - id: game
      label: Gameシーン
tips:
  - シーンへ戻ったときに2つ目ができるので、Awake の重複チェックを必ず入れて確かめる
  - どこからでも触れる状態を増やしすぎず、依存が追える範囲に絞るとよい
  - シーン切り替えを往復して、実体が1つのままか Hierarchy で確かめる
---

## 概要

シーンを切り替えると、通常、そのシーンのオブジェクトは破棄される。**DontDestroyOnLoad**を使うと、破棄されず、シーンをまたいで残る。これと、**1つだけ**にする**シングルトン**を組み合わせるのは、音や設定の管理でよく使われる。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| static Instance | どこからでも参照できる、唯一の参照 |
| DontDestroyOnLoad | シーンの切り替えで破棄されなくする |

## つまずきやすい点

- シーンに初めから置くと、戻ったときに、2つ目ができる。重複のチェックを入れる
- シングルトンに頼りすぎると、依存が増えて、テストしにくくなる
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class GameManager : MonoBehaviour
{
    public static GameManager Instance { get; private set; }

    private void Awake()
    {
        if (Instance != null) { Destroy(gameObject); return; }  // 2つ目は破棄する
        Instance = this;
        DontDestroyOnLoad(gameObject);
    }
}
```
