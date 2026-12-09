# DESIGN.md — NOKI STAND drink menu demo

## Design Read
これは架空のカフェのメニュー兼注文の1ページで、スマホや PC で店を調べる人に向けた、静かで写真が主役のページ。参照した動画の動き・構成・配色の水準にそろえ、店名・ロゴ・文章・写真はオリジナルにする。
- 場面：昼〜夕方、スマホか PC、SNS のリンクから。ライト。
- 目的の行動：一杯を選んでカスタマイズを押す。

## トークン（正は assets/css/theme.css）
| 役割 | 値 | 理由 |
|---|---|---|
| canvas | #fbfbf9 | 写真の白と並べても濁らない、ほぼ白 |
| ink | #17271f | 深い緑の黒。グラスの色を邪魔しない |
| accent | #1f3a2c | ボタンとプリンターの深緑（参照の配色） |
| ink-mute | #6b756e | 注記。地の上で 4.6:1 |
| 書体 | Mattone（巨大な語・品名・窓の見出し）＋ Apfel Grotezk（英字の UI）＋ Zen Kaku Gothic New（和文） | 巨大な語は横に広い grotesk（Mattone）で一語を面として見せる。和文は細身のゴシックで説明を静かに |

## Do / Don't
- Do：色は役割名だけ。巨大な語は舞台の幅に合わせて JS で大きさを決める。動きは transform・opacity・filter だけ。
- Don't：写真の上に文字を重ねない（語はグラスの後ろ）。窓を2重にしない。

## クイックリファレンス
1. 地 #fbfbf9／文字 #17271f／主 #1f3a2c
2. 巨大な語 Mattone 400（`--font-word`）、英字 Apfel Grotezk 400/500/700、和文 Zen Kaku 400/700
3. スライド 860ms、窓 340ms、段の切り替え 160+280ms、茶こし 1.7s、印字 2.3s
4. 角丸：窓 28px、カード 18px、ボタン 999px
5. 本文 16px、注記 12px 以上
6. 差し替えは content.js と theme.css の2つだけ
