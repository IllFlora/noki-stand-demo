# NOKI STAND — drink menu demo

**架空の店のデモです。実在の店・団体とは関係ありません。**
(A demo page for a fictional cafe. Not affiliated with any real shop or organization.)

一杯を選んで、トッピングを足して、デモ決済でレシートを受け取るまでを、1枚のページで動かす見本です。

## 動き
- メニューのスライド：グラスが横へ流れて入れ替わり、後ろの巨大な英字がぶれながら切り替わる（←→ボタン・タブ・スワイプ・矢印キー）
- グラスはマウスの位置に合わせて少し向きを変える（3D の傾き）
- カスタマイズの窓：トッピングにチェックすると、茶こしが入ってきて粉をふるう。合計が数字の送りで変わる
- 注文の確認 → デモ決済（お支払いは発生しません）→ プリンターからレシートが段を付けて押し出される
- スマホ：窓は下からの全幅、スワイプで送る。`prefers-reduced-motion` では動きを止めて表示だけ切り替える

## 差し替え
| 何を | どこで |
|---|---|
| 店名・品目・価格・トッピング・文言 | `assets/js/content.js` |
| 色・書体・角丸・影 | `assets/css/theme.css`（役割トークン） |
| 写真 | `assets/img/`（グラスは 640×1680 の透過 WebP） |

文言を変えたら `python tools/make-fonts.py`（元の書体は `tools/fonts-src/`、リポジトリには入れない）。

## 構成
素の HTML/CSS/JS。外部 CDN・ライブラリなし。CSP は `'self'` だけ（インラインの style 属性・script なし）。

## 素材
`ASSETS-LICENSE.md` を参照。
