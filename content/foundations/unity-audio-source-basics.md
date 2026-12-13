---
name: "AudioSourceの基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "音を再生するコンポーネント。1つの音の再生と、重ねて鳴らす再生を使い分ける。"
operationSteps:
  - label: "AudioSourceと音源を用意する"
    note: "BGM用と効果音用に分け、再生するAudioClipを設定する"
  - label: "Playで再生する"
    note: "設定した音源を再生する。再生中の音は止めて鳴らし直す"
  - label: "PlayOneShotで重ねる"
    note: "今の音を止めずに、別の音を重ねて鳴らす"
  - label: "ループと音量を決める"
    note: "BGMはループ、効果音は単発のように使い分ける"
  - label: "3Dの聞こえ方を決める"
    note: "距離で音量が変わるかどうかを設定する"
visual:
  kind: timeline
  question: "PlayとPlayOneShotで、音の重なり方はどう違う?"
  duration: 3
  tick: 0.5
  unit: "秒"
  tracks:
    - { id: bgm, label: "BGM", tone: blue }
    - { id: se, label: "効果音", tone: amber }
  spans:
    - { id: bgmSpan, from: 0, to: 3, label: "ループ再生", track: bgm, tone: blue, hidden: true }
    - { id: se1, from: 0.5, to: 1, label: "発射音", track: se, tone: amber, hidden: true }
    - { id: se2, from: 0.8, to: 1.3, label: "発射音(重なる)", track: se, tone: amber, hidden: true }
  steps:
    - short: "用意する"
      playhead: 0
      verdict: "AudioSourceに音源を設定した。まだ何も鳴っていない"
    - short: "Play"
      reveal: [bgmSpan]
      playhead: 0
      verdict: "PlayでBGMが鳴り始める。再生中にPlayし直すと頭から鳴る"
    - short: "重ねる"
      reveal: [se1, se2]
      playhead: 0.8
      verdict: "PlayOneShotは0.5秒と0.8秒の発射音が重なって鳴る"
    - short: "ループ"
      focus: [bgmSpan]
      playhead: 2
      verdict: "ループ設定のBGMは終わりで頭に戻り、鳴り続ける"
    - short: "3D設定"
      playhead: 3
      verdict: "○ 距離で音量を変える3D再生と、常に同じ音量の2D再生を選べる"
  summary: "Playは鳴らし直し、PlayOneShotは重ね鳴らし。BGMと効果音で使い分ける。"
tips:
  - "連打する効果音はPlayOneShotで重ねると、音が途切れずに鳴る"
  - "音が鳴らないときは、音源の設定と音量とミュートを先に確かめる"
  - "距離で小さくしたい音だけ3D再生にし、BGMは2D再生のままにする"
---

## 概要

**AudioSource**は、音を再生するコンポーネント。再生する音源(AudioClip)を持ち、再生・停止・音量・ループなどを制御する。聞く側にはAudioListenerが必要で、通常はカメラに付いている。音量や3D設定はAudioSourceごとに決まるため、BGM用と効果音用は分けるのが基本。

## 基礎文法

```csharp
[SerializeField] private AudioSource source;
[SerializeField] private AudioClip shotClip;

source.Play();                 // 設定した音源を再生(鳴らし直し)
source.PlayOneShot(shotClip);  // 今の音を止めずに重ねて再生
source.loop = true;            // ループ再生
source.volume = 0.8f;          // 音量(0〜1)
source.spatialBlend = 1f;      // 1で3D再生、0で2D再生
```

| 操作 | 意味 |
| --- | --- |
| `Play()` | 設定した音源を頭から再生 |
| `PlayOneShot(clip)` | 重ねて再生。連打する効果音向き |
| `Stop()` | 停止 |
| `spatialBlend` | 0で2D(距離無関係)、1で3D(距離で音量が変わる) |

## つまずきやすい点

- `Play`を再生中に呼ぶと頭から鳴らし直すため、連打する効果音が途切れる。重ねたい音は`PlayOneShot`を使う
- AudioListenerが無いと音が聞こえない。通常はカメラに付いているか確認する
- 3D再生では距離で音量が変わる。BGMまで3Dにすると、移動で音量が変わってしまう

## 実装例(コード)

```csharp
using UnityEngine;

public class SoundPlayer : MonoBehaviour
{
    [SerializeField] private AudioSource seSource;
    [SerializeField] private AudioClip shotClip;

    public void PlayShot()
    {
        seSource.PlayOneShot(shotClip);
    }
}
```
