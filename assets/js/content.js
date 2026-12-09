/*
 * content.js — 店の情報・品目・トッピング・文言を1か所にまとめた差し替え用のファイル。
 * 写真は assets/img/ に置き、ここでファイル名を指す。色と書体は assets/css/theme.css。
 * 文言を変えたら `python tools/make-fonts.py` で書体のサブセットを作り直す。
 */
window.CAFE = {
  shop: {
    name: "NOKI STAND",
    nameJa: "軒スタンド",
    tagline: "THE DRINK MENU",
    // 架空の店。見本であることをページの中で明示する
    note: "架空の店のデモです。実在の店・団体とは関係ありません。",
    hours: "8:00〜18:00（水曜定休）",
    place: "架空の町の、角の軒先",
    receiptFooter: "またのお越しを"
  },
  labels: {
    menu: "Menu",
    visit: "Visit",
    customize: "カスタマイズ",
    swipe: "Swipe to browse",
    stepCustomize: "Customize",
    toppingHead: "トッピング",
    toppingNote: "任意・複数選択可",
    qty: "数量",
    toConfirm: "注文を確認",
    stepOrder: "Your order",
    backToCustomize: "カスタマイズに戻る",
    orderHead: "ご注文内容",
    total: "合計",
    demoNote: "デモ決済のため、お支払いは発生しません。",
    pay: "デモ決済する",
    stepReceipt: "Order receipt",
    paid: "デモ決済が完了しました。",
    backToMenu: "メニューに戻る",
    cup: "杯"
  },
  drinks: [
    {
      id: "hojicha",
      word: "HOJICHA",
      name: "Hojicha Latte",
      tab: "Hojicha",
      ja: "ほうじ茶ラテ",
      temp: "ICED",
      price: 650,
      desc: "焙じたての茶葉を濃く淹れて、冷たいミルクの上へ。香ばしさが先に立ちます。",
      image: "assets/img/glass_hojicha.webp",
      tint: "hojicha",
      toppings: ["kinako", "kuromitsu", "sesame"]
    },
    {
      id: "yuzu",
      word: "YUZU",
      name: "Yuzu Soda",
      tab: "Yuzu",
      ja: "柚子のソーダ",
      temp: "ICED",
      price: 600,
      desc: "皮ごと煮た柚子のシロップを、強めの炭酸で割りました。苦みが少し残ります。",
      image: "assets/img/glass_yuzu.webp",
      tint: "yuzu",
      toppings: ["peel", "honey", "ginger"]
    },
    {
      id: "drip",
      word: "DRIP",
      name: "Hand Drip",
      tab: "Hand Drip",
      ja: "ハンドドリップ",
      temp: "HOT",
      price: 560,
      desc: "中煎りの豆を一杯ずつ淹れます。湯気と一緒に、甘い香りが上がります。",
      image: "assets/img/glass_drip.webp",
      tint: "drip",
      toppings: ["cacao", "cinnamon", "kinako"]
    }
  ],
  toppings: {
    kinako:    { name: "Kinako",   ja: "きなこ",       price: 50, swatch: "kinako" },
    kuromitsu: { name: "Kuromitsu", ja: "黒蜜",        price: 60, swatch: "kuromitsu" },
    sesame:    { name: "Sesame",   ja: "黒ごま",       price: 50, swatch: "sesame" },
    peel:      { name: "Yuzu Peel", ja: "柚子の皮",     price: 50, swatch: "peel" },
    honey:     { name: "Honey",    ja: "はちみつ",     price: 60, swatch: "honey" },
    ginger:    { name: "Ginger",   ja: "しょうが",     price: 50, swatch: "ginger" },
    cacao:     { name: "Cacao",    ja: "カカオパウダー", price: 50, swatch: "cacao" },
    cinnamon:  { name: "Cinnamon", ja: "シナモン",     price: 50, swatch: "cinnamon" }
  }
};
