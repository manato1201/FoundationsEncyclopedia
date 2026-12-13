---
name: Web画像フォーマットの使い分け
category: IT知識
subcategory: Webの基礎
summary: 写真はJPEG/WebP/AVIF、図やロゴはPNG/SVG。圧縮方式の得意・不得意で選ぶと容量と画質を両立できる。
operationSteps:
  - label: 画像の種類を見分ける
    note: 写真か、図・文字・ロゴかで候補が分かれる
  - label: 写真向け形式を選ぶ
    note: JPEGを基準に、対応環境ではWebPやAVIFでさらに軽くする
  - label: 図向け形式を選ぶ
    note: 透過が要ればPNG、拡大に強くしたい図形はSVG
  - label: サイズと配信を最適化する
    note: 表示寸法に合わせて縮小し、picture要素で出し分ける
visual:
  kind: grid
  question: "写真・図・ロゴは、どの形式が得意?"
  approx: "○△×は得意さの模式"
  legend:
    - { key: good, label: "得意", tone: green, mark: "○" }
    - { key: fair, label: "条件つき", tone: amber, mark: "△" }
    - { key: poor, label: "苦手", tone: pink, mark: "×" }
  rows: ["写真", "図・文字", "ロゴ"]
  cols: ["JPEG", "PNG", "SVG"]
  rowLabel: "画像の種類"
  initial:
    - ["○ 軽い", "× 重い", "× 向かない"]
    - ["△ にじむ", "○ くっきり", "△ 図形なら得意"]
    - ["△ 透過不可", "○ 透過できる", "○ 拡大に強い"]
  steps:
    - short: "種類を見分ける"
      cells: { "0,0": good, "0,1": poor, "0,2": poor, "1,0": fair, "1,1": good, "1,2": fair, "2,0": fair, "2,1": good, "2,2": good }
      focus: ["0,0", "1,1", "2,2"]
      verdict: "得意な形式は画像の性質で決まる。まず写真か、図・ロゴかを見分ける"
    - short: "写真向け"
      focus: ["0,0"]
      verdict: "写真はJPEGを基準に、対応環境ではWebPやAVIFでさらに軽くする"
    - short: "図向け"
      focus: ["1,1", "2,1", "2,2"]
      verdict: "図・文字はPNGで境界を保ち、透過が要る場合もPNG。図形はSVGが拡大に強い"
    - short: "配信の最適化"
      focus: ["0,0", "1,1", "2,2"]
      callout: { value: "表示寸法へ縮小", label: "picture要素で出し分け" }
      verdict: "○ 形式選びに加え、表示寸法への縮小が容量を最も確実に減らす"
  summary: "写真はJPEG/WebP/AVIF、図はPNG、図形はSVG。表示寸法への縮小と出し分けで仕上げる。"
tips:
  - 写真をPNGのまま置くと容量が数倍になりやすいので、まずJPEGかWebPへ変換して比べる
  - picture要素でAVIF・WebP・JPEGの順に並べると、対応ブラウザから順に使われる
  - Retina向けに2倍寸法を用意する場合は、srcsetで端末の解像度に応じて出し分ける
---

## 概要

Webで使う画像形式は、圧縮方式の違いで得意分野が分かれる。写真のように色数が多く階調のなめらかな画像と、図やロゴのように境界の鋭い画像では、最適な形式が正反対になる。

## 仕組み

- JPEG: 非可逆圧縮。写真を小さくできるが、文字や線の周りににじみ(圧縮ノイズ)が出る。透過はできない
- PNG: 可逆圧縮。境界がくっきり保たれ透過もできるが、写真では容量が大きくなる
- WebP: 写真・図の両方に対応し、透過も可能。JPEGやPNGより小さくなりやすい
- AVIF: さらに圧縮率が高い新しい形式。エンコードは重めで、古い環境では表示できない場合がある
- SVG: ベクター形式。図形を数式で表すため拡大しても劣化せず、ロゴやアイコンに向く。写真の圧縮には向かない(埋め込みはできる)
- GIF: 256色まで。短いアニメーション用途が主で、静止画ではPNGやWebPに劣る

## つまずきやすい点

- 形式より先に寸法: 表示幅400pxの場所に4000pxの画像を置くと、形式を変えても無駄が大きい
- 非可逆圧縮を繰り返すと劣化が積み重なる。元画像は可逆形式で保管し、配信用に変換する
- SVGはXMLテキストなので、外部から受け取ったSVGにはスクリプトが混入しうる。信頼できないSVGはそのまま埋め込まない
- AVIFやWebPは対応状況が環境で違う。`picture`要素でフォールバックを用意する

## 実装例(コード)

```html
<picture>
  <source srcset="photo.avif" type="image/avif">
  <source srcset="photo.webp" type="image/webp">
  <img src="photo.jpg" width="800" height="450" alt="説明">
</picture>
```

ブラウザは上から順に対応形式を選び、どれも対応しなければ`img`のJPEGを表示する。
