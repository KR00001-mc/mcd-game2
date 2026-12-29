(() => {
  const STORAGE_KEY_STATS_PREFIX = "mcd_kitchen_stats_user_";
  const STORAGE_KEY_ROSTER = "mcd_kitchen_roster_v2";
  const STORAGE_KEY_CURRENT_USER = "mcd_kitchen_current_user_v1";
  const STORAGE_KEY_LAST_ACTIVE = "mcd_kitchen_last_active_v1";
  const STORAGE_KEY_STUDY_CHECKS = "mcd_kitchen_study_checks_v1";
  const STORAGE_KEY_RUSH_BEST_PREFIX = "mcd_kitchen_rush_best_user_";
  const STORAGE_KEY_VIEW_MODE = "mcd_kitchen_view_mode_v1";
  const IDLE_TIMEOUT_MS = 20 * 60 * 1000;
  const ADMIN_PASS = "197107";
  const ADMIN_SHEET_URL = "https://docs.google.com/spreadsheets/d/1zVrJH6fX9nBimHYlcc_eExBd3yzW4y_lviB2EVcjgLk/edit?gid=0#gid=0";
  const GAS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxg2QcJS8R1kcuicN3hVX3N9sbokzH90L4FqQchFw3m3kCOL6Hvjb12atGDRv9iM2L8/exec";

  const DEFAULT_ROSTER = [
    "青木陸", "新井カリナ", "新井ダニエレ", "イアンスレイマニ", "池田朋美",
    "石黒洸太朗", "市井真虎", "伊藤歩夢", "井上葵", "井之口健司",
    "今村啓亮", "今村凪沙", "岩下広樹", "岩田知実", "上田翔琉",
    "上野臣", "浦谷陽", "雲林院莉愛", "大井有加", "大川駿介",
    "大川琳太郎", "大杉沙織", "大隅明日香", "大坪希望", "大西駿誠",
    "大野杏奏", "大野結々", "大橋佳代", "大平涼華", "岡田萌衣",
    "小川陽輝", "小川美咲", "奥村千尋", "織田朱莉", "加藤穂高",
    "鐘鋳凌", "鎌田里桜奈", "川井彩夢", "川副正明", "木島莉菜",
    "北川奨", "木下桃花", "久保田史", "源太耀", "河内亮太",
    "兒玉萌", "小森楓乃", "小山和希", "作本奏瑠", "佐藤美織",
    "山王由稀", "島田悠翔", "杉村誓哉", "杉本加奈子", "竹田まひる",
    "田中李音", "田鍋樟真", "谷龍之介", "築田奈緒子", "津崎愛",
    "津崎瑞穂", "辻葉乃花", "砥綿俊介", "中井那津子", "中川隆登",
    "中島雪那", "中野真希", "中村快", "中村心柚", "長坂幸菜",
    "鍋田唯人", "仁賀文埜", "西口朱莉", "西澤千尋", "西村太一",
    "野上翔", "野田彰佑", "橋爪椿生", "畑中大河", "藤井翼",
    "藤川夏希", "藤林慧汰朗", "藤原慶", "船木美琴", "古川ジトラー",
    "逸見武志", "堀田真弓", "堀池美笹", "松田或都", "松本悠吾",
    "眞鍋晶伍", "水井愛花梨", "水野政子", "南井紳之介", "宮嵜悠",
    "宮田保子", "森健悟", "薮木洋子", "山口葵", "山田陽菜",
    "山本千波", "吉澤彦十", "芳原叶", "依田万葉", "淀隆星",
    "和田康佑"
  ];

  const GAME_MODES = [
    {
      id: "endless_easy",
      stars: "★☆☆☆☆",
      name: "じっくりノーミス",
      desc: "時間制限なし・ガイドON・ミスで終了",
      initialTime: null,
      lives: 1,
      forceAssist: true,
      targetOrders: null,
      scoreMode: true,
      maxMultiplier: 2.0,
      speedBonusSec: 0,
      cardClass: ""
    },
    {
      id: "speedrun_5",
      stars: "★★☆☆☆",
      name: "5品スピードラン",
      desc: "ランダム5品を最速で提供・ガイドOFF",
      initialTime: null,
      lives: 99,
      forceAssist: false,
      targetOrders: 5,
      scoreMode: false,
      maxMultiplier: 1.0,
      speedBonusSec: 0,
      cardClass: ""
    },
    {
      id: "rush_90",
      stars: "★★★☆☆",
      name: "ピークタイム・ラッシュ",
      desc: "90秒・ライフ3・ガイドON・+5秒ボーナス",
      initialTime: 90,
      lives: 3,
      forceAssist: true,
      targetOrders: null,
      scoreMode: true,
      maxMultiplier: 3.0,
      speedBonusSec: 5,
      cardClass: ""
    },
    {
      id: "rush_hard",
      stars: "★★★★☆",
      name: "ノーガイド・ラッシュ",
      desc: "75秒・ライフ2・ガイド完全OFF",
      initialTime: 75,
      lives: 2,
      forceAssist: false,
      targetOrders: null,
      scoreMode: true,
      maxMultiplier: 3.5,
      speedBonusSec: 4,
      cardClass: "gm-hard"
    },
    {
      id: "sudden_death",
      stars: "★★★★★",
      name: "サドンデス（神の領域）",
      desc: "1ミス即終了・ガイドOFF・倍率MAX4倍",
      initialTime: null,
      lives: 1,
      forceAssist: false,
      targetOrders: null,
      scoreMode: true,
      maxMultiplier: 4.0,
      speedBonusSec: 0,
      cardClass: "gm-god"
    }
  ];

  const BUN_TYPES = {
    muffin: { id: "muffin", name: "イングリッシュマフィン", surface: "bun-surface-muffin" },
    griddle: { id: "griddle", name: "マックグリドルバンズ", surface: "bun-surface-griddle" },
    gracoro: { id: "gracoro", name: "グラコロバンズ", surface: "bun-surface-regular" },
    regular: { id: "regular", name: "レギュラーバンズ", surface: "bun-surface-regular" },
    sesame: { id: "sesame", name: "セサミバンズ", surface: "bun-surface-regular" },
    w_sesame: { id: "w_sesame", name: "トラクター Wセサミバンズ", surface: "bun-surface-regular" },
    poppy: { id: "poppy", name: "ポピーシードバンズ", surface: "bun-surface-regular" },
    bigmac: { id: "bigmac", name: "ビッグマックバンズ", surface: "bun-surface-regular" }
  };

  const LAYOUT_CONFIGS = {
    h_heel_left: { orientation: "horizontal", slots: ["heel", "crown"], posLabels: ["左", "右"], summary: "左[ヒール] / 右[クラウン]" },
    h_crown_left: { orientation: "horizontal", slots: ["crown", "heel"], posLabels: ["左", "右"], summary: "左[クラウン] / 右[ヒール]" },
    h_bigmac: { orientation: "horizontal", slots: ["crown", "club", "heel"], posLabels: ["左", "中央", "右"], summary: "左[クラウン] / 中[クラブ] / 右[ヒール]" },
    v_heel_top: { orientation: "vertical", slots: ["heel", "crown"], posLabels: ["上", "下"], summary: "上[ヒール] / 下[クラウン]" }
  };

  const HEAT_TYPES = {
    toast: { id: "toast", name: "焼成する", color: "#d97724" },
    steam: { id: "steam", name: "蒸す", color: "#3b82f6" }
  };

  const WRAP_TYPES = {
    wrap_muffin: { id: "wrap_muffin", name: "マフィン共用ラップ", bg: "#e8d8b5", stripe: "#c85a17", code: "McMUFFIN / SAUSAGE / EGG" },
    wrap_mega: { id: "wrap_mega", name: "メガマフィンラップ", bg: "#f4d4d8", stripe: "#d93848", code: "MEGA MUFFIN" },
    wrap_chicken_mf: { id: "wrap_chicken_mf", name: "チキンマックマフィンラップ", bg: "#ead996", stripe: "#2b7bbb", code: "CHICKEN McMUFFIN" },
    wrap_bacon_egg: { id: "wrap_bacon_egg", name: "ベーコンエッグラップ", bg: "#d2e8ec", stripe: "#6a3d7d", code: "BACON EGG McSANDWICH" },
    wrap_griddle: { id: "wrap_griddle", name: "グリドル共用ラップ", bg: "#dfd0b8", stripe: "#8b4513", code: "McGRIDDLES" },
    box_fof: { id: "box_fof", name: "フィレオフィッシュBOX", bg: "#e8eef2", stripe: "#0088cc", code: "FILET-O-FISH BOX" },
    wrap_gracoro: { id: "wrap_gracoro", name: "グラコロラップ", bg: "#f7e38c", stripe: "#d94e1f", code: "GRACORO" },
    wrap_gracoro_onion: { id: "wrap_gracoro_onion", name: "とろ〜りオニオングラタン風グラコロラップ", bg: "#efe2d1", stripe: "#6d3b24", code: "ONION GRATIN GRACORO" },
    wrap_hb: { id: "wrap_hb", name: "ハンバーガーラップ", bg: "#f7f5f0", stripe: "#c8102e", code: "HAMBURGER" },
    wrap_cb: { id: "wrap_cb", name: "チーズバーガーラップ", bg: "#f7f5f0", stripe: "#ffc72c", code: "CHEESEBURGER" },
    wrap_dcb: { id: "wrap_dcb", name: "ダブルチーズラップ", bg: "#f7f5f0", stripe: "#7a3e1d", code: "DOUBLE CHEESEBURGER" },
    wrap_eguchi: { id: "wrap_eguchi", name: "エグチラップ", bg: "#f7f5f0", stripe: "#f39c12", code: "EGG CHEESEBURGER" },
    wrap_blb: { id: "wrap_blb", name: "ベーコンレタスラップ", bg: "#f7f5f0", stripe: "#56a832", code: "BACON LETTUCE BURGER" },
    box_bigmac: { id: "box_bigmac", name: "ビッグマックBOX", bg: "#f2e6d8", stripe: "#b85d19", code: "BIG MAC BOX" },
    wrap_tmb: { id: "wrap_tmb", name: "てりやきマックラップ", bg: "#f7f5f0", stripe: "#8e1c58", code: "TERIYAKI McBURGER" },
    wrap_mcpork: { id: "wrap_mcpork", name: "マックポークラップ", bg: "#f2f2f2", stripe: "#589c32", code: "McPORK" },
    wrap_mcchicken: { id: "wrap_mcchicken", name: "マックチキンラップ", bg: "#f2f2f2", stripe: "#689f38", code: "McCHICKEN" },
    wrap_zakuzaku: { id: "wrap_zakuzaku", name: "ザクザクジューシーラップ", bg: "#f9e4d2", stripe: "#e06d1b", code: "ZAKUZAKU JUICY" },
    wrap_spicy_zaku: { id: "wrap_spicy_zaku", name: "スパイシーザクザクラップ", bg: "#f7d4d0", stripe: "#c92218", code: "SPICY ZAKUZAKU" },
    wrap_teri_ckn: { id: "wrap_teri_ckn", name: "てりやきチキンジューシーラップ", bg: "#f5e3e0", stripe: "#7a2018", code: "TERIYAKI CHICKEN JUICY" },
    wrap_ebifile: { id: "wrap_ebifile", name: "えびフィレオラップ", bg: "#f7f5f0", stripe: "#e84c8a", code: "EBI FILET-O" },
    wrap_samurai_egg: { id: "wrap_samurai_egg", name: "サムライ(たまごベーコン)ラップ", bg: "#f2e6e8", stripe: "#8c4a58", code: "SAMURAI MAC TAMAGO" },
    wrap_samurai_dbl: { id: "wrap_samurai_dbl", name: "サムライ(ダブル肉厚)ラップ", bg: "#e8edf2", stripe: "#2c3e50", code: "SAMURAI MAC DOUBLE" },
    wrap_samurai_tpl: { id: "wrap_samurai_tpl", name: "サムライ(トリプル肉厚)ラップ", bg: "#e5f0eb", stripe: "#2e6f56", code: "SAMURAI MAC TRIPLE" },
    wrap_kokutaru: { id: "wrap_kokutaru", name: "コクタルーチキンラップ", bg: "#eedbc5", stripe: "#8b4513", code: "KOKUTARU CHICKEN" },
    wrap_c_dbl_tmb: { id: "wrap_c_dbl_tmb", name: "チーズダブルてりやきラップ", bg: "#d9eef2", stripe: "#1b7a8c", code: "CHEESE DOUBLE TERIYAKI" },
    wrap_potebeef: { id: "wrap_potebeef", name: "ポテビーフラップ", bg: "#1b4d3e", stripe: "#111111", code: "POTE BEEF" },
    wrap_bai_potebeef: { id: "wrap_bai_potebeef", name: "バイーポテビーフラップ", bg: "#2b2b2b", stripe: "#8c6d46", code: "BAI POTATO BEEF" }
  };

  const INGREDIENTS = {
    ketchup: { id: "ketchup", name: "ケチャップ", tag: "ケチャップ", color: "#d9261c", shape: "dots-red" },
    mustard: { id: "mustard", name: "マスタード", tag: "マスタード", color: "#f2c300", shape: "dots-yellow" },
    tartar: { id: "tartar", name: "タルタルソース", tag: "タルタル", color: "#f5f5dc", shape: "dots-light" },
    sweet_lemon: { id: "sweet_lemon", name: "Mスイートレモンソース", tag: "レモン", color: "#fff3b0", shape: "dots-light" },
    mustard_pepper: { id: "mustard_pepper", name: "マスタードペッパー", tag: "ペッパー", color: "#e6c27a", shape: "sauce-white" },
    bigmac_sauce: { id: "bigmac_sauce", name: "ビッグマックソース", tag: "BMソース", color: "#f4a460", shape: "sauce-white" },
    spicy_sauce: { id: "spicy_sauce", name: "スパイシーソース", tag: "スパイシー", color: "#e85d24", shape: "dots-red" },
    garlic_pepper: { id: "garlic_pepper", name: "ガーリックペッパーソース", tag: "ガーリック", color: "#2b211a", shape: "dots-dark" },
    aburi_soy: { id: "aburi_soy", name: "炙り醤油風ソース", tag: "炙り醤油", color: "#3d1e0d", shape: "dots-dark" },
    charcoal_onion_sauce: { id: "charcoal_onion_sauce", name: "炭火焼き風焦がしたまねぎソース", tag: "焦がし玉葱", color: "#3b2314", shape: "dots-dark" },
    wafu_mayo: { id: "wafu_mayo", name: "和風マヨソース", tag: "和風マヨ", color: "#f3ebd3", shape: "sauce-white" },
    egg_sauce: { id: "egg_sauce", name: "タマゴソース", tag: "タマゴS", color: "#f7c844", shape: "dots-yellow" },
    tamago_tartar: { id: "tamago_tartar", name: "たまごタルタル風フィリング", tag: "玉子タルタル", color: "#f7e07e", shape: "sauce-filling" },
    premium_croquette_sauce: { id: "premium_croquette_sauce", name: "プレミアムコロッケソース 4g", tag: "コロッケS", color: "#3b1c0e", shape: "ring-dark" },
    cheese_sauce: { id: "cheese_sauce", name: "チーズソース", tag: "チーズS", color: "#f7eed2", shape: "dots-light" },
    onion_gratin: { id: "onion_gratin", name: "オニオングラタンフィリング", tag: "オニオンG", color: "#542d1a", shape: "sauce-filling" },
    onion: { id: "onion", name: "オニオン 3.5g", tag: "オニオン", color: "#ffffff", shape: "onion" },
    pickles: { id: "pickles", name: "ピクルス", tag: "ピクルス", color: "#4d7c2b", shape: "pickles" },
    shred_lettuce: { id: "shred_lettuce", name: "シュレッドレタス", tag: "Sレタス", color: "#7cc943", shape: "lettuce" },
    slice_lettuce: { id: "slice_lettuce", name: "スライスレタス", tag: "レタス", color: "#68b832", shape: "lettuce" },
    slice_cabbage: { id: "slice_cabbage", name: "スライスキャベツ 10g", tag: "キャベツ", color: "#b5e079", shape: "cabbage" },
    cheese: { id: "cheese", name: "スライスチーズ", tag: "チーズ", color: "#ffae00", shape: "cheese" },
    white_cheddar: { id: "white_cheddar", name: "ホワイトチェダーチーズ", tag: "Wチェダー", color: "#f7eed2", shape: "cheese-white" },
    half_cheese: { id: "half_cheese", name: "ハーフチーズ", tag: "1/2チーズ", color: "#ffae00", shape: "half-cheese" },
    bacon: { id: "bacon", name: "スモークベーコン", tag: "ベーコン", color: "#b83b3b", shape: "bacon" },
    canadian_bacon: { id: "canadian_bacon", name: "カナディアンベーコン", tag: "CBAC", color: "#e07a8c", shape: "round-pink" },
    egg: { id: "egg", name: "ラウンドエッグ", tag: "EGG", color: "#ffffff", shape: "egg" },
    sausage_patty: { id: "sausage_patty", name: "ソーセージパティ", tag: "SAUS", color: "#5c3317", shape: "patty" },
    beef_10_1: { id: "beef_10_1", name: "10:1 ビーフパティ", tag: "10:1", color: "#4f2c16", shape: "patty" },
    beef_6_1: { id: "beef_6_1", name: "6:1 肉厚ビーフパティ", tag: "6:1", color: "#45230f", shape: "patty-thick" },
    pork_patty: { id: "pork_patty", name: "ポークパティ", tag: "ポーク", color: "#7a4928", shape: "patty" },
    chicken_patty: { id: "chicken_patty", name: "マックチキンパティ", tag: "CKNP", color: "#d48b28", shape: "patty-square" },
    mj_chicken: { id: "mj_chicken", name: "MJチキンパティ", tag: "MJチキン", color: "#c97a1e", shape: "patty-square" },
    shrimp_portion: { id: "shrimp_portion", name: "シュリンプポーション", tag: "エビ", color: "#e8842c", shape: "patty" },
    fish_portion: { id: "fish_portion", name: "フィッシュポーション", tag: "FISH", color: "#e09f3e", shape: "patty-square" },
    gratin_croquette: { id: "gratin_croquette", name: "グラタンコロッケ", tag: "グラコロ", color: "#b8621b", shape: "patty" },
    potato_patty: { id: "potato_patty", name: "ポテトパティ", tag: "ポテト", color: "#d4a238", shape: "patty-square" },
    teriyaki_patty: { id: "teriyaki_patty", name: "てりやきソース付きパティ", tag: "てりやき済", color: "#3b1808", shape: "patty-glazed" }
  };

  const PALETTE_ITEMS = [
    "ketchup", "mustard", "tartar", "sweet_lemon", "mustard_pepper", "bigmac_sauce",
    "spicy_sauce", "garlic_pepper", "aburi_soy", "charcoal_onion_sauce", "wafu_mayo",
    "egg_sauce", "tamago_tartar", "premium_croquette_sauce", "cheese_sauce", "onion_gratin",
    "cheese", "white_cheddar", "half_cheese", "onion", "pickles", "slice_lettuce", "shred_lettuce", "slice_cabbage",
    "bacon", "canadian_bacon", "egg", "sausage_patty", "beef_10_1", "beef_6_1",
    "pork_patty", "chicken_patty", "mj_chicken", "shrimp_portion", "fish_portion", "gratin_croquette", "potato_patty"
  ];

  const CATEGORY_ORDER = {
    morning: ["マフィン", "グリドル", "サンド・その他"],
    day: ["レギュラー・定番", "サムライマック", "新メニュー・期間限定", "倍マック（夜）"]
  };

  const RECIPES = [
    {
      id: "bf_sausage", shift: "morning", category: "マフィン", name: "ソーセージマフィン", kvs: "ソーセージ", bun: "muffin", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_muffin", targetTime: 12,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(左)] スライスチーズ 1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "[ヒール(左)] ソーセージパティ 1枚" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_em", shift: "morning", category: "マフィン", name: "エッグマックマフィン", kvs: "EM", bun: "muffin", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_muffin", targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(左)] スライスチーズ 1枚" },
        { type: "place", item: "egg", target: "heel", label: "[ヒール(左)] ラウンドエッグ 1個" },
        { type: "place", item: "canadian_bacon", target: "heel", label: "[ヒール(左)] カナディアンベーコン 1枚" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_sem", shift: "morning", category: "マフィン", name: "ソーセージエッグマックマフィン", kvs: "SEM", bun: "muffin", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_muffin", targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(左)] スライスチーズ 1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "[ヒール(左)] ソーセージパティ 1枚" },
        { type: "place", item: "egg", target: "heel", label: "[ヒール(左)] ラウンドエッグ 1個" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_mega", shift: "morning", category: "マフィン", name: "メガマフィン", kvs: "メガマフィン", bun: "muffin", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_mega", targetTime: 18,
      steps: [
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(右)] ケチャップ 1ショット" },
        { type: "place", item: "bacon", target: "crown", label: "[クラウン(右)] スモークベーコン 1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "[ヒール(左)] ソーセージパティ 1枚目" },
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(左)] スライスチーズ 1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "[ヒール(左)] ソーセージパティ 2枚目" },
        { type: "place", item: "egg", target: "heel", label: "[ヒール(左)] ラウンドエッグ 1個" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_chicken_mf", shift: "morning", category: "マフィン", name: "チキンマックマフィン", kvs: "チキン MF", bun: "muffin", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_chicken_mf", targetTime: 14,
      steps: [
        { type: "place", item: "sweet_lemon", target: "heel", label: "[ヒール(左)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "heel", label: "[ヒール(左)] スライスレタス 9g" },
        { type: "place", item: "chicken_patty", target: "heel", label: "[ヒール(左)] マックチキンパティ 1枚" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_griddle_s", shift: "morning", category: "グリドル", name: "マックグリドル ソーセージ", kvs: "グリ ソーセージ", bun: "griddle", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_griddle", targetTime: 11,
      steps: [
        { type: "place", item: "sausage_patty", target: "heel", label: "[ヒール(左)] ソーセージパティ 1枚" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_griddle_se", shift: "morning", category: "グリドル", name: "マックグリドル ソーセージ＆エッグ", kvs: "グリ SE", bun: "griddle", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_griddle", targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(左)] スライスチーズ 1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "[ヒール(左)] ソーセージパティ 1枚" },
        { type: "place", item: "egg", target: "heel", label: "[ヒール(左)] ラウンドエッグ 1個" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_griddle_be", shift: "morning", category: "グリドル", name: "マックグリドル ベーコン＆エッグ", kvs: "グリ ベーコン E", bun: "griddle", layoutType: "h_heel_left", heat: "toast", wrap: "wrap_griddle", targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(左)] スライスチーズ 1枚" },
        { type: "place", item: "bacon", target: "heel", label: "[ヒール(左)] スモークベーコン 1枚" },
        { type: "place", item: "egg", target: "heel", label: "[ヒール(左)] ラウンドエッグ 1個" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_bacon_egg", shift: "morning", category: "サンド・その他", name: "ベーコンエッグマックサンド", kvs: "ベーコンエッグ", bun: "regular", layoutType: "h_crown_left", heat: "steam", wrap: "wrap_bacon_egg", targetTime: 15,
      steps: [
        { type: "place", item: "bacon", target: "crown", label: "[クラウン(左)] スモークベーコン 1枚" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 1枚" },
        { type: "place", item: "egg", target: "crown", label: "[クラウン(左)] ラウンドエッグ 1個" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "bf_fof", shift: "morning", category: "サンド・その他", name: "フィレオフィッシュ", kvs: "FOF", bun: "regular", layoutType: "h_crown_left", heat: "steam", wrap: "box_fof", targetTime: 14,
      steps: [
        { type: "place", item: "tartar", target: "crown", label: "[クラウン(左)] タルタルソース 1ショット" },
        { type: "place", item: "half_cheese", target: "heel", label: "[ヒール(右)] ハーフチーズ 1枚" },
        { type: "place", item: "fish_portion", target: "crown", label: "[クラウン(左)] フィッシュポーション 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "bf_gracoro", shift: "morning", category: "サンド・その他", name: "グラコロ", kvs: "グラコロ", bun: "gracoro", layoutType: "h_heel_left", heat: "steam", wrap: "wrap_gracoro", targetTime: 16,
      steps: [
        { type: "place", item: "egg_sauce", target: "heel", label: "[ヒール(左)] タマゴソース 1ショット" },
        { type: "place", item: "slice_cabbage", target: "heel", label: "[ヒール(左)] スライスキャベツ 10g" },
        { type: "place", item: "gratin_croquette", target: "heel", label: "[ヒール(左)] グラタンコロッケ 1枚" },
        { type: "place", item: "premium_croquette_sauce", target: "heel", label: "[ヒール(左)] プレミアムコロッケソース 4g(端)" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "bf_gracoro_onion", shift: "morning", category: "サンド・その他", name: "とろ〜りオニオングラタン風グラコロ", kvs: "オニオングラコロ", bun: "gracoro", layoutType: "h_heel_left", heat: "steam", wrap: "wrap_gracoro_onion", targetTime: 18,
      steps: [
        { type: "place", item: "cheese_sauce", target: "crown", label: "[クラウン(右)] チーズソース 1ショット" },
        { type: "place", item: "onion_gratin", target: "crown", label: "[クラウン(右)] オニオングラタンフィリング すりきり1杯" },
        { type: "place", item: "egg_sauce", target: "heel", label: "[ヒール(左)] タマゴソース 1ショット" },
        { type: "place", item: "slice_cabbage", target: "heel", label: "[ヒール(左)] スライスキャベツ 10g" },
        { type: "place", item: "gratin_croquette", target: "heel", label: "[ヒール(左)] グラタンコロッケ 1枚" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "day_hb", shift: "day", category: "レギュラー・定番", name: "ハンバーガー", kvs: "HB", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_hb", targetTime: 15,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_cb", shift: "day", category: "レギュラー・定番", name: "チーズバーガー", kvs: "チーズB", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_cb", targetTime: 16,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 1枚" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_dcb", shift: "day", category: "レギュラー・定番", name: "ダブルチーズバーガー", kvs: "DCB", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_dcb", targetTime: 19,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 2枚" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚目" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 2枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_eguchi", shift: "day", category: "レギュラー・定番", name: "エグチ（エッグチーズバーガー）", kvs: "エグチ", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_eguchi", targetTime: 18,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 1枚" },
        { type: "place", item: "egg", target: "crown", label: "[クラウン(左)] ラウンドエッグ 1個" },
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(右)] スライスチーズ 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_blb", shift: "day", category: "レギュラー・定番", name: "ベーコンレタスバーガー", kvs: "BLB", bun: "sesame", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_blb", targetTime: 18,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "[クラウン(左)] マスタードペッパー 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 1枚" },
        { type: "place", item: "bacon", target: "crown", label: "[クラウン(左)] スモークベーコン 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bigmac", shift: "day", category: "レギュラー・定番", name: "ビッグマック", kvs: "BIGMAC", bun: "bigmac", layoutType: "h_bigmac", heat: "toast", wrap: "box_bigmac", targetTime: 24,
      steps: [
        { type: "place", item: "bigmac_sauce", target: "heel", label: "[ヒール(右)] ビッグマックソース 1ショット" },
        { type: "place", item: "bigmac_sauce", target: "club", label: "[クラブ(中)] ビッグマックソース 1ショット" },
        { type: "place", item: "onion", target: "heel", label: "[ヒール(右)] オニオン 3.5g" },
        { type: "place", item: "onion", target: "club", label: "[クラブ(中)] オニオン 3.5g" },
        { type: "place", item: "shred_lettuce", target: "heel", label: "[ヒール(右)] シュレッドレタス 14g" },
        { type: "place", item: "shred_lettuce", target: "club", label: "[クラブ(中)] シュレッドレタス 14g" },
        { type: "place", item: "pickles", target: "heel", label: "[ヒール(右)] ピクルス 2枚" },
        { type: "place", item: "cheese", target: "club", label: "[クラブ(中)] スライスチーズ 1枚" },
        { type: "place", item: "beef_10_1", target: "heel", label: "[ヒール(右)] 10:1パティ 1枚" },
        { type: "place", item: "beef_10_1", target: "club", label: "[クラブ(中)] 10:1パティ 1枚" },
        { type: "close", source: "club", target: "heel", label: "[仕上げ1] クラブ(中)をヒール(右)にのせる" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ2] クラウン(左)を一番上にのせる" }
      ]
    },
    {
      id: "day_tmb", shift: "day", category: "レギュラー・定番", name: "てりやきマックバーガー", kvs: "TMB", bun: "sesame", layoutType: "v_heel_top", heat: "steam", wrap: "wrap_tmb", targetTime: 18,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "[クラウン(下)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(下)] スライスレタス 14g" },
        { type: "dip_teriyaki", item: "pork_patty", label: "[ソース槽] ポークパティを選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティをレタスの上にのせる" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_mcpork", shift: "day", category: "レギュラー・定番", name: "マックポーク", kvs: "Mポーク", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_mcpork", targetTime: 15,
      steps: [
        { type: "place", item: "garlic_pepper", target: "crown", label: "[クラウン(左)] ガーリックペッパーソース 1ショット" },
        { type: "place", item: "shred_lettuce", target: "crown", label: "[クラウン(左)] シュレッドレタス 14g" },
        { type: "place", item: "pork_patty", target: "crown", label: "[クラウン(左)] ポークパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_mcchicken", shift: "day", category: "レギュラー・定番", name: "マックチキン", kvs: "Mチキン", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_mcchicken", targetTime: 15,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "[クラウン(左)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "chicken_patty", target: "crown", label: "[クラウン(左)] マックチキンパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_zakuzaku", shift: "day", category: "レギュラー・定番", name: "ザクザクジューシーマック", kvs: "ザクザクCKN", bun: "sesame", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_zakuzaku", targetTime: 15,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "[クラウン(左)] マスタードペッパー 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "mj_chicken", target: "crown", label: "[クラウン(左)] MJチキンパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_spicy_zaku", shift: "day", category: "レギュラー・定番", name: "スパイシーザクザクジューシーマック", kvs: "スパイシーCKN", bun: "sesame", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_spicy_zaku", targetTime: 15,
      steps: [
        { type: "place", item: "spicy_sauce", target: "crown", label: "[クラウン(左)] スパイシーソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "mj_chicken", target: "crown", label: "[クラウン(左)] MJチキンパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_teri_ckn", shift: "day", category: "レギュラー・定番", name: "てりやきチキンジューシーマック", kvs: "テリCKN", bun: "sesame", layoutType: "v_heel_top", heat: "steam", wrap: "wrap_teri_ckn", targetTime: 18,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "[クラウン(下)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(下)] スライスレタス 14g" },
        { type: "dip_teriyaki", item: "mj_chicken", label: "[ソース槽] MJチキンパティを選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティをレタスの上にのせる" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_ebifile", shift: "day", category: "レギュラー・定番", name: "えびフィレオ", kvs: "エビフィレオ", bun: "sesame", layoutType: "h_crown_left", heat: "steam", wrap: "wrap_ebifile", targetTime: 15,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "[クラウン(左)] マスタードペッパー 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "shrimp_portion", target: "crown", label: "[クラウン(左)] シュリンプポーション 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_fof", shift: "day", category: "レギュラー・定番", name: "フィレオフィッシュ", kvs: "FOF", bun: "regular", layoutType: "h_crown_left", heat: "steam", wrap: "box_fof", targetTime: 14,
      steps: [
        { type: "place", item: "tartar", target: "crown", label: "[クラウン(左)] タルタルソース 1ショット" },
        { type: "place", item: "half_cheese", target: "heel", label: "[ヒール(右)] ハーフチーズ 1枚" },
        { type: "place", item: "fish_portion", target: "crown", label: "[クラウン(左)] フィッシュポーション 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_samurai_egg", shift: "day", category: "サムライマック", name: "炙り醤油風 たまごベーコン肉厚ビーフ", kvs: "タマゴベーコン", bun: "poppy", layoutType: "v_heel_top", heat: "toast", wrap: "wrap_samurai_egg", targetTime: 20,
      steps: [
        { type: "place", item: "aburi_soy", target: "crown", label: "[クラウン(下)] 炙り醤油風ソース 2ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(下)] オニオン 3.5g" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(下)] スライスレタス 14g" },
        { type: "place", item: "white_cheddar", target: "heel", label: "[ヒール(上)] ホワイトチェダーチーズ 1枚" },
        { type: "place", item: "bacon", target: "crown", label: "[クラウン(下)] スモークベーコン 1枚" },
        { type: "place", item: "egg", target: "crown", label: "[クラウン(下)] ラウンドエッグ 1個" },
        { type: "place", item: "beef_6_1", target: "crown", label: "[クラウン(下)] 6:1肉厚ビーフパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_samurai_dbl", shift: "day", category: "サムライマック", name: "炙り醤油風 ダブル肉厚ビーフ", kvs: "アブリダブル", bun: "poppy", layoutType: "v_heel_top", heat: "toast", wrap: "wrap_samurai_dbl", targetTime: 19,
      steps: [
        { type: "place", item: "aburi_soy", target: "crown", label: "[クラウン(下)] 炙り醤油風ソース 2ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(下)] オニオン 3.5g" },
        { type: "place", item: "white_cheddar", target: "heel", label: "[ヒール(上)] ホワイトチェダーチーズ 1枚目" },
        { type: "place", item: "white_cheddar", target: "crown", label: "[クラウン(下)] ホワイトチェダーチーズ 2枚目" },
        { type: "place", item: "beef_6_1", target: "crown", label: "[クラウン(下)] 6:1肉厚ビーフパティ 1枚目" },
        { type: "place", item: "beef_6_1", target: "crown", label: "[クラウン(下)] 6:1肉厚ビーフパティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_samurai_tpl", shift: "day", category: "サムライマック", name: "炙り醤油風 トリプル肉厚ビーフ", kvs: "トリプル-サムライ", bun: "poppy", layoutType: "v_heel_top", heat: "toast", wrap: "wrap_samurai_tpl", targetTime: 22,
      steps: [
        { type: "place", item: "aburi_soy", target: "crown", label: "[クラウン(下)] 炙り醤油風ソース 2ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(下)] オニオン 3.5g" },
        { type: "place", item: "white_cheddar", target: "heel", label: "[ヒール(上)] ホワイトチェダーチーズ 1枚目" },
        { type: "place", item: "white_cheddar", target: "crown", label: "[クラウン(下)] ホワイトチェダーチーズ 2枚目(左ずらし)" },
        { type: "place", item: "white_cheddar", target: "crown", label: "[クラウン(下)] ホワイトチェダーチーズ 3枚目(右ずらし)" },
        { type: "place", item: "beef_6_1", target: "crown", label: "[クラウン(下)] 6:1肉厚ビーフパティ 3枚(交互重ね)" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_gracoro", shift: "day", category: "新メニュー・期間限定", name: "グラコロ", kvs: "グラコロ", bun: "gracoro", layoutType: "h_heel_left", heat: "steam", wrap: "wrap_gracoro", targetTime: 16,
      steps: [
        { type: "place", item: "egg_sauce", target: "heel", label: "[ヒール(左)] タマゴソース 1ショット" },
        { type: "place", item: "slice_cabbage", target: "heel", label: "[ヒール(左)] スライスキャベツ 10g" },
        { type: "place", item: "gratin_croquette", target: "heel", label: "[ヒール(左)] グラタンコロッケ 1枚" },
        { type: "place", item: "premium_croquette_sauce", target: "heel", label: "[ヒール(左)] プレミアムコロッケソース 4g(端)" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "day_gracoro_onion", shift: "day", category: "新メニュー・期間限定", name: "とろ〜りオニオングラタン風グラコロ", kvs: "オニオングラコロ", bun: "gracoro", layoutType: "h_heel_left", heat: "steam", wrap: "wrap_gracoro_onion", targetTime: 18,
      steps: [
        { type: "place", item: "cheese_sauce", target: "crown", label: "[クラウン(右)] チーズソース 1ショット" },
        { type: "place", item: "onion_gratin", target: "crown", label: "[クラウン(右)] オニオングラタンフィリング すりきり1杯" },
        { type: "place", item: "egg_sauce", target: "heel", label: "[ヒール(左)] タマゴソース 1ショット" },
        { type: "place", item: "slice_cabbage", target: "heel", label: "[ヒール(左)] スライスキャベツ 10g" },
        { type: "place", item: "gratin_croquette", target: "heel", label: "[ヒール(左)] グラタンコロッケ 1枚" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ] クラウン(右)をヒール(左)にのせる" }
      ]
    },
    {
      id: "day_kokutaru", shift: "day", category: "新メニュー・期間限定", name: "コク旨たまごタルタル ジューシーチキン", kvs: "コクタルーチキン", bun: "w_sesame", layoutType: "v_heel_top", heat: "toast", wrap: "wrap_kokutaru", targetTime: 18,
      steps: [
        { type: "place", item: "aburi_soy", target: "crown", label: "[クラウン(下)] 炙り醤油風ソース 1ショット" },
        { type: "place", item: "tamago_tartar", target: "crown", label: "[クラウン(下)] たまごタルタル風フィリング すりきり1杯" },
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(上)] スライスチーズ 1枚" },
        { type: "place", item: "mj_chicken", target: "crown", label: "[クラウン(下)] MJチキンパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_c_dbl_tmb", shift: "day", category: "新メニュー・期間限定", name: "チーズダブルてりやき", kvs: "CダブルTMB", bun: "w_sesame", layoutType: "v_heel_top", heat: "toast", wrap: "wrap_c_dbl_tmb", targetTime: 24,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "[クラウン(下)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(下)] スライスレタス 14g" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(下)] スライスチーズ 1枚" },
        { type: "dip_teriyaki", item: "pork_patty", label: "[ソース槽] てりやきパティ 1枚目を選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティ 1枚目をのせる" },
        { type: "dip_teriyaki", item: "pork_patty", label: "[ソース槽] てりやきパティ 2枚目を選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティ 2枚目をのせる" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_potebeef", shift: "day", category: "新メニュー・期間限定", name: "ザク切りポテト＆肉厚ビーフ 炭火焼き風焦がしたまねぎ", kvs: "ポテビーフ", bun: "w_sesame", layoutType: "v_heel_top", heat: "toast", wrap: "wrap_potebeef", targetTime: 20,
      steps: [
        { type: "place", item: "charcoal_onion_sauce", target: "heel", label: "[ヒール(上)] 炭火焼き風焦がしたまねぎソース 1ショット" },
        { type: "place", item: "wafu_mayo", target: "crown", label: "[クラウン(下)] 和風マヨソース 1ショット" },
        { type: "place", item: "bacon", target: "heel", label: "[ヒール(上)] スモークベーコン 1枚" },
        { type: "place", item: "beef_6_1", target: "crown", label: "[クラウン(下)] 6:1肉厚ビーフパティ 1枚" },
        { type: "place", item: "potato_patty", target: "crown", label: "[クラウン(下)] ポテトパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_bai_potebeef", shift: "day", category: "新メニュー・期間限定", name: "ザク切りポテト＆ダブル肉厚ビーフ 炭火焼き風焦がしたまねぎ", kvs: "バイーポテビーフ", bun: "w_sesame", layoutType: "v_heel_top", heat: "toast", wrap: "wrap_bai_potebeef", targetTime: 22,
      steps: [
        { type: "place", item: "charcoal_onion_sauce", target: "heel", label: "[ヒール(上)] 炭火焼き風焦がしたまねぎソース 1ショット" },
        { type: "place", item: "wafu_mayo", target: "crown", label: "[クラウン(下)] 和風マヨソース 1ショット" },
        { type: "place", item: "bacon", target: "heel", label: "[ヒール(上)] スモークベーコン 1枚" },
        { type: "place", item: "beef_6_1", target: "crown", label: "[クラウン(下)] 6:1肉厚ビーフパティ 1枚目" },
        { type: "place", item: "beef_6_1", target: "crown", label: "[クラウン(下)] 6:1肉厚ビーフパティ 2枚目" },
        { type: "place", item: "potato_patty", target: "crown", label: "[クラウン(下)] ポテトパティ 1枚" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_bai_tmb", shift: "day", category: "倍マック（夜）", name: "倍てりやきマックバーガー", kvs: "倍TMB", bun: "sesame", layoutType: "v_heel_top", heat: "steam", wrap: "wrap_tmb", targetTime: 23,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "[クラウン(下)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(下)] スライスレタス 14g" },
        { type: "dip_teriyaki", item: "pork_patty", label: "[ソース槽] ポークパティ 1枚目を選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティ 1枚目をのせる" },
        { type: "dip_teriyaki", item: "pork_patty", label: "[ソース槽] ポークパティ 2枚目を選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティ 2枚目をのせる" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_bai_dcb", shift: "day", category: "倍マック（夜）", name: "倍ダブルチーズバーガー", kvs: "倍DCB", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_dcb", targetTime: 22,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 2枚" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 2枚目" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 2枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 3枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 4枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_zakuzaku", shift: "day", category: "倍マック（夜）", name: "倍ザクザクジューシーマック", kvs: "倍ザクザクCKN", bun: "sesame", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_zakuzaku", targetTime: 17,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "[クラウン(左)] マスタードペッパー 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "mj_chicken", target: "crown", label: "[クラウン(左)] MJチキンパティ 1枚目" },
        { type: "place", item: "mj_chicken", target: "crown", label: "[クラウン(左)] MJチキンパティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_teri_ckn", shift: "day", category: "倍マック（夜）", name: "倍てりやきチキンジューシーマック", kvs: "倍テリCKN", bun: "sesame", layoutType: "v_heel_top", heat: "steam", wrap: "wrap_teri_ckn", targetTime: 23,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "[クラウン(下)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(下)] スライスレタス 14g" },
        { type: "dip_teriyaki", item: "mj_chicken", label: "[ソース槽] MJチキンパティ 1枚目を選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティ 1枚目をのせる" },
        { type: "dip_teriyaki", item: "mj_chicken", label: "[ソース槽] MJチキンパティ 2枚目を選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "[ソース槽] てりやきソースを再タップして取り出す" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "[クラウン(下)] てりやきソース付きパティ 2枚目をのせる" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(上)をクラウン(下)にのせる" }
      ]
    },
    {
      id: "day_bai_spicy_zaku", shift: "day", category: "倍マック（夜）", name: "倍スパイシーザクザクジューシーマック", kvs: "倍スパイシーCKN", bun: "sesame", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_spicy_zaku", targetTime: 17,
      steps: [
        { type: "place", item: "spicy_sauce", target: "crown", label: "[クラウン(左)] スパイシーソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "mj_chicken", target: "crown", label: "[クラウン(左)] MJチキンパティ 1枚目" },
        { type: "place", item: "mj_chicken", target: "crown", label: "[クラウン(左)] MJチキンパティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_bigmac", shift: "day", category: "倍マック（夜）", name: "倍ビッグマック", kvs: "倍BIGMAC", bun: "bigmac", layoutType: "h_bigmac", heat: "toast", wrap: "box_bigmac", targetTime: 27,
      steps: [
        { type: "place", item: "bigmac_sauce", target: "heel", label: "[ヒール(右)] ビッグマックソース 1ショット" },
        { type: "place", item: "bigmac_sauce", target: "club", label: "[クラブ(中)] ビッグマックソース 1ショット" },
        { type: "place", item: "onion", target: "heel", label: "[ヒール(右)] オニオン 3.5g" },
        { type: "place", item: "onion", target: "club", label: "[クラブ(中)] オニオン 3.5g" },
        { type: "place", item: "shred_lettuce", target: "heel", label: "[ヒール(右)] シュレッドレタス 14g" },
        { type: "place", item: "shred_lettuce", target: "club", label: "[クラブ(中)] シュレッドレタス 14g" },
        { type: "place", item: "pickles", target: "heel", label: "[ヒール(右)] ピクルス 2枚" },
        { type: "place", item: "cheese", target: "club", label: "[クラブ(中)] スライスチーズ 1枚" },
        { type: "place", item: "beef_10_1", target: "heel", label: "[ヒール(右)] 10:1パティ 1枚目" },
        { type: "place", item: "beef_10_1", target: "heel", label: "[ヒール(右)] 10:1パティ 2枚目" },
        { type: "place", item: "beef_10_1", target: "club", label: "[クラブ(中)] 10:1パティ 1枚目" },
        { type: "place", item: "beef_10_1", target: "club", label: "[クラブ(中)] 10:1パティ 2枚目" },
        { type: "close", source: "club", target: "heel", label: "[仕上げ1] クラブ(中)をヒール(右)にのせる" },
        { type: "close", source: "crown", target: "heel", label: "[仕上げ2] クラウン(左)を一番上にのせる" }
      ]
    },
    {
      id: "day_bai_fof", shift: "day", category: "倍マック（夜）", name: "倍フィレオフィッシュ", kvs: "倍FOF", bun: "regular", layoutType: "h_crown_left", heat: "steam", wrap: "box_fof", targetTime: 16,
      steps: [
        { type: "place", item: "tartar", target: "crown", label: "[クラウン(左)] タルタルソース 1ショット" },
        { type: "place", item: "half_cheese", target: "heel", label: "[ヒール(右)] ハーフチーズ 1枚" },
        { type: "place", item: "fish_portion", target: "crown", label: "[クラウン(左)] フィッシュポーション 1枚目" },
        { type: "place", item: "fish_portion", target: "crown", label: "[クラウン(左)] フィッシュポーション 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_blb", shift: "day", category: "倍マック（夜）", name: "倍ベーコンレタスバーガー", kvs: "倍BLB", bun: "sesame", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_blb", targetTime: 20,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "[クラウン(左)] マスタードペッパー 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 1枚" },
        { type: "place", item: "bacon", target: "crown", label: "[クラウン(左)] スモークベーコン 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_ebifile", shift: "day", category: "倍マック（夜）", name: "倍えびフィレオ", kvs: "倍エビフィレオ", bun: "sesame", layoutType: "h_crown_left", heat: "steam", wrap: "wrap_ebifile", targetTime: 17,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "[クラウン(左)] マスタードペッパー 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "shrimp_portion", target: "crown", label: "[クラウン(左)] シュリンプポーション 1枚目" },
        { type: "place", item: "shrimp_portion", target: "crown", label: "[クラウン(左)] シュリンプポーション 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_mcpork", shift: "day", category: "倍マック（夜）", name: "倍マックポーク", kvs: "倍Mポーク", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_mcpork", targetTime: 17,
      steps: [
        { type: "place", item: "garlic_pepper", target: "crown", label: "[クラウン(左)] ガーリックペッパーソース 1ショット" },
        { type: "place", item: "shred_lettuce", target: "crown", label: "[クラウン(左)] シュレッドレタス 14g" },
        { type: "place", item: "pork_patty", target: "crown", label: "[クラウン(左)] ポークパティ 1枚目" },
        { type: "place", item: "pork_patty", target: "crown", label: "[クラウン(左)] ポークパティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_mcchicken", shift: "day", category: "倍マック（夜）", name: "倍マックチキン", kvs: "倍Mチキン", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_mcchicken", targetTime: 17,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "[クラウン(左)] Mスイートレモンソース 1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "[クラウン(左)] スライスレタス 14g" },
        { type: "place", item: "chicken_patty", target: "crown", label: "[クラウン(左)] マックチキンパティ 1枚目" },
        { type: "place", item: "chicken_patty", target: "crown", label: "[クラウン(左)] マックチキンパティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_eguchi", shift: "day", category: "倍マック（夜）", name: "倍エッグチーズバーガー", kvs: "倍エグチ", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_eguchi", targetTime: 20,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 1枚" },
        { type: "place", item: "egg", target: "crown", label: "[クラウン(左)] ラウンドエッグ 1個" },
        { type: "place", item: "cheese", target: "heel", label: "[ヒール(右)] スライスチーズ 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] チーズ付きヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_hb", shift: "day", category: "倍マック（夜）", name: "倍ハンバーガー", kvs: "倍HB", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_hb", targetTime: 17,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    },
    {
      id: "day_bai_cb", shift: "day", category: "倍マック（夜）", name: "倍チーズバーガー", kvs: "倍チーズB", bun: "regular", layoutType: "h_crown_left", heat: "toast", wrap: "wrap_cb", targetTime: 18,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "[クラウン(左)] マスタード 1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "[クラウン(左)] ケチャップ 1ショット" },
        { type: "place", item: "onion", target: "crown", label: "[クラウン(左)] オニオン 3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "[クラウン(左)] ピクルス 1枚" },
        { type: "place", item: "cheese", target: "crown", label: "[クラウン(左)] スライスチーズ 1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "[クラウン(左)] 10:1パティ 2枚目" },
        { type: "close", source: "heel", target: "crown", label: "[仕上げ] ヒール(右)をクラウン(左)にのせる" }
      ]
    }
  ];

  let roster = loadLocalRoster();
  let currentUser = null;
  let stats = createEmptyStats();
  let currentShift = "morning";
  let assistEnabled = true;
  let idleTimerId = null;
  let activeGameMode = GAME_MODES[2];

  let studyShiftFilter = "morning";
  let studySearchQuery = "";
  let studyCheckOnly = false;
  let studyCheckedIds = loadStudyChecks();

  let session = {
    mode: "single",
    queue: [],
    queueIndex: 0,
    recipe: null,
    prepQueue: [],
    prepStep: 0,
    stepIndex: 0,
    selectedItem: null,
    selectedBunSlot: null,
    vatState: "empty",
    placedLayers: { heel: [], club: [], crown: [] },
    mergedSlots: { heel: false, club: false, crown: false },
    missCount: 0,
    currentOrderMisses: [],
    sessionLogs: [],
    startTime: 0,
    timerId: null,
    rushActive: false,
    rushTimeLeft: 0,
    rushScore: 0,
    rushCombo: 0,
    rushMaxCombo: 0,
    rushServed: 0,
    rushLives: 3,
    rushTimerId: null
  };

  async function init() {
    applyViewMode(loadViewMode());
    ensureViewModeToggle();
    ensureWeaknessModal();
    ensureRushUI();
    hideTimeAttackButton();
    bindEvents();
    setupIdleMonitor();
    await syncRosterFromCloud();

    const savedUser = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    const lastActive = Number(localStorage.getItem(STORAGE_KEY_LAST_ACTIVE) || 0);
    const isExpired = lastActive > 0 && (Date.now() - lastActive >= IDLE_TIMEOUT_MS);

    if (savedUser && findMatchingRosterName(savedUser)) {
      const matched = findMatchingRosterName(savedUser);
      if (isExpired) {
        performAutoLogout(matched, true);
      } else {
        loginAsUser(matched, false);
      }
    } else {
      localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
      localStorage.removeItem(STORAGE_KEY_LAST_ACTIVE);
      showView("view-login");
    }
  }

  function loadViewMode() {
    const saved = localStorage.getItem(STORAGE_KEY_VIEW_MODE);
    return saved === "tablet" ? "tablet" : "mobile";
  }

  function applyViewMode(mode) {
    const isTablet = mode === "tablet";
    document.body.classList.toggle("tablet-mode", isTablet);
    localStorage.setItem(STORAGE_KEY_VIEW_MODE, isTablet ? "tablet" : "mobile");

    document.querySelectorAll(".view-mode-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === (isTablet ? "tablet" : "mobile"));
    });
  }

  function ensureViewModeToggle() {
    const targets = [
      document.getElementById("view-login"),
      document.getElementById("view-home")
    ];
    targets.forEach((view, idx) => {
      if (!view || view.querySelector(".view-mode-switcher")) return;
      const box = document.createElement("div");
      box.className = "view-mode-switcher";
      box.innerHTML = `
        <span class="vm-label">画面サイズ:</span>
        <button type="button" class="view-mode-btn" data-mode="mobile">📱 スマホ</button>
        <button type="button" class="view-mode-btn" data-mode="tablet">💻 タブレット(iPad)</button>
      `;
      box.querySelectorAll(".view-mode-btn").forEach(btn => {
        btn.addEventListener("click", () => applyViewMode(btn.dataset.mode));
      });
      if (idx === 0) {
        view.insertBefore(box, view.firstChild);
      } else {
        const listEl = document.getElementById("menu-list");
        if (listEl && listEl.parentElement) {
          listEl.parentElement.insertBefore(box, listEl.parentElement.firstChild);
        } else {
          view.insertBefore(box, view.firstChild);
        }
      }
    });
    applyViewMode(loadViewMode());
  }

  function hideTimeAttackButton() {
    const taBtn = document.getElementById("btn-time-attack");
    if (taBtn) taBtn.style.display = "none";
  }

  function ensureWeaknessModal() {
    if (document.getElementById("modal-weakness")) return;
    const modal = document.createElement("div");
    modal.id = "modal-weakness";
    modal.className = "modal";
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3>苦手克服メニュー一覧</h3>
          <button type="button" class="btn-close-modal" data-close="modal-weakness">閉じる</button>
        </div>
        <div class="weakness-top-actions">
          <button type="button" id="btn-weakness-random" class="btn-weakness-random">ランダムに練習</button>
        </div>
        <div id="weakness-list" class="weakness-list"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function setupIdleMonitor() {
    ["touchstart", "mousedown", "keydown", "scroll"].forEach(evt => {
      window.addEventListener(evt, recordUserActivity, { passive: true });
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && currentUser) checkIdleExpiration();
    });
    setInterval(() => {
      if (currentUser) checkIdleExpiration();
    }, 15000);
  }

  function recordUserActivity() {
    if (!currentUser) return;
    localStorage.setItem(STORAGE_KEY_LAST_ACTIVE, String(Date.now()));
    resetIdleTimer();
  }

  function resetIdleTimer() {
    if (idleTimerId) clearTimeout(idleTimerId);
    if (!currentUser) return;
    idleTimerId = setTimeout(() => {
      if (currentUser) performAutoLogout(currentUser, false);
    }, IDLE_TIMEOUT_MS);
  }

  function checkIdleExpiration() {
    if (!currentUser) return;
    const lastActive = Number(localStorage.getItem(STORAGE_KEY_LAST_ACTIVE) || 0);
    if (lastActive > 0 && (Date.now() - lastActive >= IDLE_TIMEOUT_MS)) {
      performAutoLogout(currentUser, false);
    }
  }

  function performAutoLogout(targetUserName, isOnStartup) {
    if (session.timerId) clearInterval(session.timerId);
    if (session.rushTimerId) clearInterval(session.rushTimerId);
    if (idleTimerId) clearTimeout(idleTimerId);
    session.rushActive = false;
    updateRushHUD();

    const userLabel = targetUserName || "ゲスト";
    logAuthEvent(userLabel, "ログアウト(20分自動)", isOnStartup ? "前回操作から20分以上経過のため起動時に自動ログアウト" : "20分間操作がなかったため自動ログアウト");

    currentUser = null;
    stats = createEmptyStats();
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    localStorage.removeItem(STORAGE_KEY_LAST_ACTIVE);

    document.querySelectorAll(".modal").forEach(m => m.classList.remove("active"));
    document.getElementById("login-name-input").value = "";
    document.getElementById("login-error").textContent = "20分間操作がなかったため自動ログアウトしました。";
    showView("view-login");
  }

  function logAuthEvent(userName, modeLabel, detailText) {
    sendPlayLogToGAS({
      timestamp: formatTimestamp(new Date()),
      userName: userName || "ゲスト",
      mode: modeLabel,
      resultText: detailText,
      questions: []
    });
  }

  function createEmptyStats() {
    return { bestTimes: {}, missHistory: {}, clears: {} };
  }

  function loadStudyChecks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STUDY_CHECKS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch (e) {}
    return new Set();
  }

  function saveStudyChecks() {
    localStorage.setItem(STORAGE_KEY_STUDY_CHECKS, JSON.stringify([...studyCheckedIds]));
  }

  function normalizeName(str) {
    return String(str || "").replace(/[\s\u3000]+/g, "").trim();
  }

  function findMatchingRosterName(inputName) {
    const target = normalizeName(inputName);
    if (!target) return null;
    return roster.find(name => normalizeName(name) === target) || null;
  }

  function loadLocalRoster() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ROSTER);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [...DEFAULT_ROSTER];
  }

  function saveLocalRoster() {
    localStorage.setItem(STORAGE_KEY_ROSTER, JSON.stringify(roster));
  }

  async function syncRosterFromCloud() {
    if (!GAS_WEBAPP_URL) return false;
    try {
      const res = await fetch(`${GAS_WEBAPP_URL}?action=getRoster&t=${Date.now()}`, { method: "GET", redirect: "follow" });
      const data = await res.json();
      if (data && data.status === "success" && Array.isArray(data.roster) && data.roster.length > 0) {
        roster = data.roster;
        saveLocalRoster();
        return true;
      }
    } catch (err) {
      console.warn("名簿同期スキップ(キャッシュ使用):", err);
    }
    return false;
  }

  function loadUserStats(userName) {
    if (!userName || userName === "ゲスト") return createEmptyStats();
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STATS_PREFIX + normalizeName(userName));
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return createEmptyStats();
  }

  function saveStats() {
    if (!currentUser || currentUser === "ゲスト") return;
    localStorage.setItem(STORAGE_KEY_STATS_PREFIX + normalizeName(currentUser), JSON.stringify(stats));
  }

  function loginAsUser(matchedName, shouldLog = true) {
    currentUser = matchedName;
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, matchedName);
    localStorage.setItem(STORAGE_KEY_LAST_ACTIVE, String(Date.now()));
    resetIdleTimer();
    if (shouldLog) logAuthEvent(matchedName, "ログイン", "クルーログイン");
    stats = loadUserStats(matchedName);
    updateUserHeader();
    renderHome();
    showView("view-home");
  }

  function loginAsGuest() {
    currentUser = "ゲスト";
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    localStorage.setItem(STORAGE_KEY_LAST_ACTIVE, String(Date.now()));
    resetIdleTimer();
    logAuthEvent("ゲスト", "ログイン", "ゲストプレイ開始");
    stats = createEmptyStats();
    updateUserHeader();
    renderHome();
    showView("view-home");
  }

  function logout() {
    if (session.timerId) clearInterval(session.timerId);
    if (session.rushTimerId) clearInterval(session.rushTimerId);
    if (idleTimerId) clearTimeout(idleTimerId);
    session.rushActive = false;
    updateRushHUD();
    if (currentUser) logAuthEvent(currentUser, "ログアウト(手動)", "ログアウトボタンから終了");
    currentUser = null;
    stats = createEmptyStats();
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    localStorage.removeItem(STORAGE_KEY_LAST_ACTIVE);
    document.getElementById("login-name-input").value = "";
    document.getElementById("login-error").textContent = "";
    showView("view-login");
  }

  function updateUserHeader() {
    const badge = document.getElementById("current-user-label");
    const isGuest = !currentUser || currentUser === "ゲスト";
    badge.textContent = isGuest ? "ゲスト" : `${currentUser} さん`;
    badge.classList.toggle("guest", isGuest);
  }

  function showView(viewId) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const target = document.getElementById(viewId);
    if (target) target.classList.add("active");
    window.scrollTo(0, 0);
  }

  function createCategoryHeader(title, count) {
    const header = document.createElement("div");
    header.style.cssText =
      "grid-column: 1 / -1; margin: 16px 0 6px; padding: 6px 12px; " +
      "background: #f3f4f6; border-left: 4px solid #da291c; border-radius: 4px; " +
      "font-size: 13px; font-weight: 800; color: #1f2937; display: flex; " +
      "justify-content: space-between; align-items: center;";
    header.innerHTML = `<span>${title}</span><span style="font-size:11px;font-weight:700;color:#6b7280;">${count}品</span>`;
    return header;
  }

  function renderHome() {
    hideTimeAttackButton();
    ensureViewModeToggle();
    const listEl = document.getElementById("menu-list");
    const filtered = RECIPES.filter(r => r.shift === currentShift);
    document.getElementById("list-category-title").textContent =
      currentShift === "morning" ? "朝トレ 商品一覧" : "クルトレ 商品一覧";

    const isGuest = !currentUser || currentUser === "ゲスト";
    const clearedCount = filtered.filter(r => stats.clears[r.id]).length;
    document.getElementById("stats-summary").textContent = isGuest ? "ゲスト" : `クリア: ${clearedCount} / ${filtered.length}`;
    document.getElementById("weak-count").textContent = Object.keys(stats.missHistory).filter(id => stats.missHistory[id] > 0).length;

    renderGameModeCards();

    listEl.innerHTML = "";
    const categories = CATEGORY_ORDER[currentShift] || [];
    const grouped = new Map();
    categories.forEach(cat => grouped.set(cat, []));
    filtered.forEach(recipe => {
      const cat = recipe.category || "その他";
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat).push(recipe);
    });

    grouped.forEach((items, cat) => {
      if (items.length === 0) return;
      listEl.appendChild(createCategoryHeader(cat, items.length));
      items.forEach(recipe => {
        const best = stats.bestTimes[recipe.id];
        const bestText = best ? `ベスト: ${best.toFixed(1)}s` : `目標: ${recipe.targetTime}s`;
        const card = document.createElement("div");
        card.className = "menu-card";
        card.innerHTML = `
          <div class="menu-thumb">${getProductSVG(recipe)}</div>
          <div class="menu-info">
            <div class="menu-title">${recipe.name}</div>
            <div class="menu-kvs">KVS: ${recipe.kvs}</div>
            <div class="menu-record">${bestText}</div>
          </div>
          <button class="btn-start-menu">${currentShift === "morning" ? "朝トレ" : "クルトレ"}</button>
        `;
        card.querySelector(".btn-start-menu").addEventListener("click", () => startSingleOrder(recipe));
        listEl.appendChild(card);
      });
    });
  }

  function openStudyView() {
    studyShiftFilter = currentShift;
    document.querySelectorAll(".study-tab").forEach(t => {
      t.classList.toggle("active", t.dataset.shift === studyShiftFilter);
    });
    renderStudyList();
    showView("view-study");
  }

  function getStepPositionBadge(step) {
    if (step.type === "close") return `<span class="pos-pill finish">仕上げ</span>`;
    if (step.type === "dip_teriyaki" || step.type === "pick_teriyaki") return `<span class="pos-pill vat">ソース槽</span>`;
    if (step.target === "crown") return `<span class="pos-pill crown">クラウン</span>`;
    if (step.target === "heel") return `<span class="pos-pill heel">ヒール</span>`;
    if (step.target === "club") return `<span class="pos-pill club">クラブ</span>`;
    return "";
  }

  function stripBracketPrefix(label) {
    return String(label || "").replace(/^\[[^\]]+\]\s*/, "");
  }

  function getRecipeLayout(recipe) {
    return LAYOUT_CONFIGS[recipe.layoutType] || LAYOUT_CONFIGS.h_crown_left;
  }

  function renderStudyList() {
    const listEl = document.getElementById("study-list");
    document.getElementById("study-check-count").textContent = studyCheckedIds.size;

    const query = normalizeName(studySearchQuery).toLowerCase();
    const filtered = RECIPES.filter(recipe => {
      if (studyShiftFilter !== "all" && recipe.shift !== studyShiftFilter) return false;
      if (studyCheckOnly && !studyCheckedIds.has(recipe.id)) return false;
      if (!query) return true;
      const haystack = normalizeName(
        `${recipe.name} ${recipe.kvs} ${recipe.category || ""} ${BUN_TYPES[recipe.bun]?.name || ""} ${WRAP_TYPES[recipe.wrap]?.name || ""} ${recipe.steps.map(s => s.label).join(" ")}`
      ).toLowerCase();
      return haystack.includes(query);
    });

    listEl.innerHTML = "";
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="study-empty-msg">該当するメニューがありません。</div>`;
      return;
    }

    const grouped = new Map();
    filtered.forEach(recipe => {
      const cat = recipe.category || "その他";
      const key = studyShiftFilter === "all" ? `${recipe.shift === "morning" ? "朝トレ" : "クルトレ"} / ${cat}` : cat;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(recipe);
    });

    grouped.forEach((items, key) => {
      listEl.appendChild(createCategoryHeader(key, items.length));
      items.forEach(recipe => {
        const isChecked = studyCheckedIds.has(recipe.id);
        const bunName = BUN_TYPES[recipe.bun]?.name || "";
        const heatName = HEAT_TYPES[recipe.heat]?.name || "";
        const wrapName = WRAP_TYPES[recipe.wrap]?.name || "";
        const layoutText = getRecipeLayout(recipe).summary;
        const shiftTag = recipe.shift === "morning"
          ? `<span class="study-shift-tag bf">朝トレ</span>`
          : `<span class="study-shift-tag day">クルトレ</span>`;
        const heatBadgeHtml = (recipe.shift === "morning" && recipe.bun === "muffin")
          ? `<span class="study-badge">温め: ストック使用</span>`
          : `<span class="study-badge heat-${recipe.heat}">温め: ${heatName}</span>`;

        const stepsHtml = recipe.steps.map((step, idx) => {
          const isClose = step.type === "close";
          const ing = step.item ? INGREDIENTS[step.item] : null;
          const iconHtml = ing ? getIngredientSVG(ing, 22) : `<span style="font-size:12px;font-weight:800;color:#555;">●</span>`;
          return `
            <div class="study-step-row">
              <span class="study-step-num ${isClose ? "close-step" : ""}">${idx + 1}</span>
              ${getStepPositionBadge(step)}
              <span class="study-step-icon">${iconHtml}</span>
              <span class="study-step-text">${stripBracketPrefix(step.label)}</span>
            </div>
          `;
        }).join("");

        const card = document.createElement("div");
        card.className = `study-card ${isChecked ? "checked" : ""}`;
        card.innerHTML = `
          <div class="study-card-top">
            <div class="study-card-title-group">
              <div class="menu-thumb">${getProductSVG(recipe)}</div>
              <div>
                <div class="study-card-name">${shiftTag}${recipe.name}</div>
                <div class="study-card-kvs">KVS: ${recipe.kvs} / 目標: ${recipe.targetTime}s</div>
              </div>
            </div>
            <button type="button" class="btn-study-check ${isChecked ? "checked" : ""}">
              ${isChecked ? "★ 要チェック" : "☆ チェック"}
            </button>
          </div>
          <div class="study-prep-badges">
            <span class="study-badge">包装: ${wrapName}</span>
            <span class="study-badge">バンズ: ${bunName}</span>
            ${heatBadgeHtml}
            <span class="study-badge">配置: ${layoutText}</span>
          </div>
          <div class="study-steps-box">${stepsHtml}</div>
          <div class="study-card-footer">
            <button type="button" class="btn-study-practice">この商品を練習する</button>
          </div>
        `;
        card.querySelector(".btn-study-check").addEventListener("click", () => {
          if (studyCheckedIds.has(recipe.id)) studyCheckedIds.delete(recipe.id);
          else studyCheckedIds.add(recipe.id);
          saveStudyChecks();
          renderStudyList();
        });
        card.querySelector(".btn-study-practice").addEventListener("click", () => startSingleOrder(recipe));
        listEl.appendChild(card);
      });
    });
  }

  function getProductSVG(recipe) {
    const bunColor = recipe.bun === "muffin" ? "#d9b37c" : recipe.bun === "griddle" ? "#c67d22" : "#e39b38";
    return `<svg width="44" height="44" viewBox="0 0 44 44">
      <path d="M6 20 C6 10, 38 10, 38 20 Z" fill="${bunColor}" />
      <rect x="5" y="21" width="34" height="5" rx="2" fill="#5c3317" />
      <polygon points="7,21 37,21 34,25 10,25" fill="#ffae00" />
      <path d="M6 27 L38 27 C38 33, 6 33, 6 27 Z" fill="${bunColor}" />
    </svg>`;
  }

  function startSingleOrder(recipe) {
    session.mode = "single";
    session.rushActive = false;
    updateRushHUD();
    session.queue = [recipe];
    session.queueIndex = 0;
    beginOrder(recipe);
  }

  function getWeakRecipesSorted() {
    return RECIPES.filter(r => (stats.missHistory[r.id] || 0) > 0)
      .sort((a, b) => (stats.missHistory[b.id] || 0) - (stats.missHistory[a.id] || 0));
  }

  function openWeaknessModal() {
    if (!currentUser || currentUser === "ゲスト") {
      alert("ゲストプレイ中は苦手記録が保存されないため、氏名でログインすると利用できます。");
      return;
    }
    if (getWeakRecipesSorted().length === 0) {
      alert("現在ミス記録のある苦手メニューはありません。素晴らしい！");
      return;
    }
    renderWeaknessModalList();
    document.getElementById("modal-weakness").classList.add("active");
  }

  function renderWeaknessModalList() {
    const listEl = document.getElementById("weakness-list");
    const weakRecipes = getWeakRecipesSorted();
    document.getElementById("btn-weakness-random").disabled = weakRecipes.length === 0;
    listEl.innerHTML = "";
    if (weakRecipes.length === 0) {
      listEl.innerHTML = `<div class="weakness-empty">苦手リストは空になりました。</div>`;
      return;
    }
    weakRecipes.forEach(recipe => {
      const row = document.createElement("div");
      row.className = "weakness-item";
      row.innerHTML = `
        <div class="weakness-item-main">
          <div class="weakness-item-title">${recipe.name}</div>
          <div class="weakness-item-meta">${recipe.shift === "morning" ? "朝トレ" : "クルトレ"} / KVS: ${recipe.kvs} / ミス累計: ${stats.missHistory[recipe.id] || 0}回</div>
        </div>
        <div class="weakness-item-actions">
          <button type="button" class="btn-weakness-play">練習</button>
          <button type="button" class="btn-weakness-remove" title="苦手リストから削除">×</button>
        </div>
      `;
      const launch = () => {
        document.getElementById("modal-weakness").classList.remove("active");
        startSingleOrder(recipe);
      };
      row.querySelector(".weakness-item-main").addEventListener("click", launch);
      row.querySelector(".btn-weakness-play").addEventListener("click", launch);
      row.querySelector(".btn-weakness-remove").addEventListener("click", (e) => {
        e.stopPropagation();
        delete stats.missHistory[recipe.id];
        saveStats();
        renderHome();
        renderWeaknessModalList();
      });
      listEl.appendChild(row);
    });
  }

  function startWeaknessRandom() {
    const weakRecipes = getWeakRecipesSorted();
    if (weakRecipes.length === 0) return;
    document.getElementById("modal-weakness").classList.remove("active");
    session.mode = "weakness";
    session.rushActive = false;
    updateRushHUD();
    session.queue = [...weakRecipes].sort(() => Math.random() - 0.5).slice(0, 3);
    session.queueIndex = 0;
    beginOrder(session.queue[0]);
  }

  function updateOrderSpotlight() {
    const recipe = session.recipe;
    if (!recipe) return;
    const prefix = session.rushActive
      ? `${session.rushServed + 1}品目`
      : (session.mode !== "single" ? `${session.queueIndex + 1}/${session.queue.length}品目` : "オーダー");

    document.querySelectorAll(".order-spotlight").forEach(el => {
      el.querySelector(".os-badge").textContent = prefix;
      el.querySelector(".os-name").textContent = recipe.name;
      el.querySelector(".os-kvs").textContent = `KVS: ${recipe.kvs}`;
    });

    const headerLabel = session.rushActive
      ? `[${session.rushServed + 1}品目] ${recipe.name}`
      : (session.mode !== "single" ? `[${session.queueIndex + 1}/${session.queue.length}] ${recipe.name}` : recipe.name);
    const prepKvs = document.getElementById("prep-kvs-name");
    const playKvs = document.getElementById("play-kvs-name");
    if (prepKvs) prepKvs.textContent = headerLabel;
    if (playKvs) playKvs.textContent = headerLabel;
  }

  function beginOrder(recipe) {
    session.recipe = recipe;
    session.stepIndex = 0;
    session.selectedItem = null;
    session.selectedBunSlot = null;
    session.vatState = "empty";
    session.placedLayers = { heel: [], club: [], crown: [] };
    session.mergedSlots = { heel: false, club: false, crown: false };
    session.missCount = 0;
    session.currentOrderMisses = [];
    if (!session.rushActive && session.queueIndex === 0) session.sessionLogs = [];
    session.startTime = performance.now();

    if (session.timerId) clearInterval(session.timerId);
    session.timerId = setInterval(updateTimers, 100);

    session.prepQueue = (recipe.shift === "morning" && recipe.bun === "muffin") ? ["wrap", "bun"] : ["wrap", "bun", "heat"];
    session.prepStep = 0;
    updateOrderSpotlight();
    renderPrepStep();
    showView("view-prep");
  }

  function updateTimers() {
    const elapsed = ((performance.now() - session.startTime) / 1000).toFixed(1) + "s";
    document.getElementById("prep-timer").textContent = elapsed;
    document.getElementById("play-timer").textContent = elapsed;
  }

  function renderPrepStep() {
    const recipe = session.recipe;
    updateOrderSpotlight();
    document.getElementById("prep-step-dots").innerHTML = session.prepQueue
      .map((_, i) => `<span class="step-dot ${i === session.prepStep ? "active" : ""}"></span>`).join("");

    const currentType = session.prepQueue[session.prepStep];
    const instEl = document.getElementById("prep-instruction");
    const gridEl = document.getElementById("prep-options");
    gridEl.innerHTML = "";

    if (currentType === "wrap") {
      instEl.textContent = "ラップ / BOXを選択してください";
      getWrapCandidates(recipe).forEach(wrap => {
        gridEl.appendChild(createPrepCard(wrap.name, getWrapOptionSVG(wrap), () => {
          if (wrap.id === recipe.wrap) nextPrepStep();
          else recordMiss("ラップ・BOXが違います");
        }));
      });
    } else if (currentType === "bun") {
      instEl.textContent = "バンズを選択してください";
      const usedBunIds = new Set(RECIPES.filter(r => r.shift === recipe.shift).map(r => r.bun));
      Object.values(BUN_TYPES).filter(bun => usedBunIds.has(bun.id)).forEach(bun => {
        gridEl.appendChild(createPrepCard(bun.name, getBunOptionSVG(bun.id), () => {
          if (bun.id === recipe.bun) nextPrepStep();
          else recordMiss("バンズが違います");
        }));
      });
    } else if (currentType === "heat") {
      instEl.textContent = "温め方を選択してください";
      Object.values(HEAT_TYPES).forEach(heat => {
        gridEl.appendChild(createPrepCard(heat.name, getHeatOptionSVG(heat.id), () => {
          if (heat.id === recipe.heat) nextPrepStep();
          else recordMiss("温め方が違います");
        }));
      });
    }
  }

  function getWrapCandidates(recipe) {
    const all = Object.values(WRAP_TYPES);
    const morningIds = ["wrap_muffin", "wrap_mega", "wrap_chicken_mf", "wrap_bacon_egg", "wrap_griddle", "box_fof", "wrap_gracoro", "wrap_gracoro_onion"];
    const pool = recipe.shift === "morning"
      ? all.filter(w => morningIds.includes(w.id))
      : all.filter(w => !["wrap_muffin", "wrap_mega", "wrap_chicken_mf", "wrap_bacon_egg", "wrap_griddle"].includes(w.id));
    const correct = pool.find(w => w.id === recipe.wrap);
    const others = pool.filter(w => w.id !== recipe.wrap).sort(() => Math.random() - 0.5).slice(0, 5);
    return [correct, ...others].filter(Boolean).sort((a, b) => a.id.localeCompare(b.id));
  }

  function createPrepCard(label, svgHtml, onClick) {
    const div = document.createElement("div");
    div.className = "prep-option-card";
    div.innerHTML = `<div class="prep-option-visual">${svgHtml}</div><div class="prep-option-label">${label}</div>`;
    div.addEventListener("click", onClick);
    return div;
  }

  function getBunOptionSVG(bunId) {
    if (bunId === "bigmac") {
      return `<svg width="70" height="60" viewBox="0 0 70 60"><path d="M12 22 C12 8, 58 8, 58 22 Z" fill="#e39b38"/><rect x="12" y="26" width="46" height="8" rx="3" fill="#e8ba78"/><path d="M12 38 L58 38 C58 48, 12 48, 12 38 Z" fill="#e39b38"/></svg>`;
    }
    if (bunId === "poppy") {
      return `<svg width="70" height="60" viewBox="0 0 70 60"><path d="M12 26 C12 10, 58 10, 58 26 Z" fill="#d99232"/><polygon points="30,11 40,11 35,25" fill="#f7eed2"/><path d="M12 32 L58 32 C58 44, 12 44, 12 32 Z" fill="#d99232"/></svg>`;
    }
    if (bunId === "w_sesame") {
      return `<svg width="70" height="60" viewBox="0 0 70 60"><path d="M12 26 C12 10, 58 10, 58 26 Z" fill="#d99232"/><circle cx="24" cy="18" r="1.5" fill="#f7eed2"/><circle cx="32" cy="15" r="1.5" fill="#2b211a"/><circle cx="40" cy="16" r="1.5" fill="#f7eed2"/><circle cx="46" cy="20" r="1.5" fill="#2b211a"/><circle cx="29" cy="22" r="1.5" fill="#f7eed2"/><circle cx="38" cy="22" r="1.5" fill="#2b211a"/><path d="M12 32 L58 32 C58 44, 12 44, 12 32 Z" fill="#d99232"/></svg>`;
    }
    const col = bunId === "muffin" ? "#d9b37c" : bunId === "griddle" ? "#c67d22" : bunId === "gracoro" ? "#ebb25c" : "#e39b38";
    return `<svg width="70" height="60" viewBox="0 0 70 60"><path d="M12 26 C12 10, 58 10, 58 26 Z" fill="${col}"/><path d="M12 32 L58 32 C58 44, 12 44, 12 32 Z" fill="${col}"/></svg>`;
  }

  function getHeatOptionSVG(heatId) {
    if (heatId === "toast") {
      return `<svg width="70" height="60" viewBox="0 0 70 60"><rect x="12" y="14" width="46" height="36" rx="4" fill="#999" stroke="#555" stroke-width="2"/><path d="M35 2 L35 11 M30 7 L35 12 L40 7" stroke="#da291c" stroke-width="3" fill="none"/><rect x="20" y="22" width="30" height="12" fill="#d97724"/></svg>`;
    }
    return `<svg width="70" height="60" viewBox="0 0 70 60"><rect x="12" y="16" width="46" height="34" rx="4" fill="#b0b8c0" stroke="#555" stroke-width="2"/><path d="M35 2 L35 11 M30 7 L35 12 L40 7" stroke="#da291c" stroke-width="3" fill="none"/><circle cx="35" cy="33" r="6" fill="#333"/></svg>`;
  }

  function getWrapOptionSVG(wrap) {
    const textColor = (wrap.bg === "#2b2b2b" || wrap.bg === "#1b4d3e") ? "#f7f5f0" : "#333";
    return `<svg width="90" height="64" viewBox="0 0 90 64"><rect x="5" y="4" width="80" height="56" rx="4" fill="${wrap.bg}" stroke="#bbb" stroke-width="1.5"/><rect x="5" y="26" width="80" height="12" fill="${wrap.stripe}"/><text x="45" y="20" font-size="5.5" font-weight="bold" text-anchor="middle" fill="${textColor}">${wrap.code}</text></svg>`;
  }

  function nextPrepStep() {
    session.prepStep++;
    if (session.prepStep >= session.prepQueue.length) enterPlayStage();
    else renderPrepStep();
  }

  function enterPlayStage() {
    updateOrderSpotlight();
    renderIngredientPalette();
    updateSelectionUI();
    renderWorkbench();
    updateAssistBanner();
    showView("view-play");
  }

  function getActivePaletteItemsForShift(shift) {
    const shiftRecipes = RECIPES.filter(r => r.shift === shift);
    const usedIds = new Set();
    let usesTeriyaki = false;
    shiftRecipes.forEach(r => r.steps.forEach(s => {
      if (s.item && s.item !== "teriyaki_patty") usedIds.add(s.item);
      if (s.type === "dip_teriyaki" || s.type === "pick_teriyaki" || s.item === "teriyaki_patty") usesTeriyaki = true;
    }));
    return { items: PALETTE_ITEMS.filter(id => usedIds.has(id)), usesTeriyaki };
  }

  function renderIngredientPalette() {
    const paletteEl = document.getElementById("ingredient-palette");
    paletteEl.innerHTML = "";
    const { items, usesTeriyaki } = getActivePaletteItemsForShift(session.recipe.shift);
    document.getElementById("teriyaki-vat").style.display = usesTeriyaki ? "flex" : "none";
    items.forEach(id => {
      const ing = INGREDIENTS[id];
      const slot = document.createElement("div");
      slot.className = "ing-slot";
      slot.dataset.id = id;
      slot.innerHTML = `<div class="ing-icon">${getIngredientSVG(ing, 30)}</div><div class="ing-tag">${ing.tag}</div>`;
      slot.addEventListener("click", () => onSelectIngredient(id));
      paletteEl.appendChild(slot);
    });
  }

  function getIngredientSVG(ing, size = 30) {
    switch (ing.shape) {
      case "dots-red":
      case "dots-yellow":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="10" r="4" fill="${ing.color}"/><circle cx="26" cy="16" r="4" fill="${ing.color}"/><circle cx="23" cy="25" r="4" fill="${ing.color}"/><circle cx="13" cy="25" r="4" fill="${ing.color}"/><circle cx="10" cy="16" r="4" fill="${ing.color}"/></svg>`;
      case "dots-light":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="10" r="4" fill="${ing.color}" stroke="#d8d0b8" stroke-width="1"/><circle cx="26" cy="16" r="4" fill="${ing.color}" stroke="#d8d0b8" stroke-width="1"/><circle cx="23" cy="25" r="4" fill="${ing.color}" stroke="#d8d0b8" stroke-width="1"/><circle cx="13" cy="25" r="4" fill="${ing.color}" stroke="#d8d0b8" stroke-width="1"/><circle cx="10" cy="16" r="4" fill="${ing.color}" stroke="#d8d0b8" stroke-width="1"/></svg>`;
      case "dots-dark":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="14" cy="13" r="4.5" fill="${ing.color}"/><circle cx="23" cy="14" r="4.5" fill="${ing.color}"/><circle cx="18" cy="23" r="4.5" fill="${ing.color}"/></svg>`;
      case "ring-dark":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="11" fill="none" stroke="${ing.color}" stroke-width="4.5"/></svg>`;
      case "sauce-filling":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="11" fill="${ing.color}" stroke="#8c7a3e" stroke-width="1.5"/></svg>`;
      case "sauce-white":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="12" fill="${ing.color}" stroke="#d8d0b8" stroke-width="1.5"/></svg>`;
      case "onion":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><rect x="10" y="10" width="5" height="5" fill="#fff" stroke="#ccc"/><rect x="20" y="11" width="5" height="5" fill="#fff" stroke="#ccc"/><rect x="14" y="19" width="5" height="5" fill="#fff" stroke="#ccc"/><rect x="22" y="21" width="5" height="5" fill="#fff" stroke="#ccc"/></svg>`;
      case "pickles":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="15" cy="17" r="8" fill="#6b9e3b" stroke="#3c611b" stroke-width="2"/><circle cx="22" cy="20" r="8" fill="#7ab344" stroke="#3c611b" stroke-width="2"/></svg>`;
      case "lettuce":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><path d="M8 18 Q12 8 20 10 Q28 12 28 20 Q24 28 15 27 Q7 25 8 18 Z" fill="${ing.color}" stroke="#468c1d" stroke-width="1.5"/></svg>`;
      case "cabbage":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><line x1="9" y1="12" x2="25" y2="10" stroke="#7fb344" stroke-width="2.5" stroke-linecap="round"/><line x1="8" y1="18" x2="28" y2="17" stroke="#b5e079" stroke-width="2.5" stroke-linecap="round"/><line x1="11" y1="24" x2="26" y2="22" stroke="#8ec252" stroke-width="2.5" stroke-linecap="round"/><line x1="14" y1="10" x2="22" y2="26" stroke="#d4f0a8" stroke-width="2" stroke-linecap="round"/></svg>`;
      case "cheese":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><rect x="6" y="6" width="24" height="24" rx="2" fill="${ing.color}" stroke="#d98a00" stroke-width="1.5"/></svg>`;
      case "cheese-white":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><rect x="6" y="6" width="24" height="24" rx="2" fill="${ing.color}" stroke="#cfc29b" stroke-width="1.5"/></svg>`;
      case "half-cheese":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><polygon points="6,6 30,6 30,30" fill="${ing.color}" stroke="#d98a00" stroke-width="1.5"/></svg>`;
      case "bacon":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><rect x="5" y="12" width="26" height="12" rx="2" fill="#a83232"/><line x1="5" y1="16" x2="31" y2="16" stroke="#f2a6a6" stroke-width="2"/><line x1="5" y1="20" x2="31" y2="20" stroke="#f2a6a6" stroke-width="2"/></svg>`;
      case "round-pink":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="#e07a8c" stroke="#b55264" stroke-width="2"/></svg>`;
      case "egg":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="#fff" stroke="#ddd" stroke-width="1.5"/><circle cx="18" cy="18" r="6" fill="#f5b800"/></svg>`;
      case "patty":
      case "patty-glazed":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="${ing.color}" stroke="#2b1407" stroke-width="2"/></svg>`;
      case "patty-thick":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="${ing.color}" stroke="#1c0b03" stroke-width="2.5"/></svg>`;
      case "patty-square":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36"><rect x="6" y="6" width="24" height="24" rx="5" fill="${ing.color}" stroke="#a36210" stroke-width="2"/></svg>`;
      default:
        return "";
    }
  }

  function onSelectIngredient(id) {
    session.selectedBunSlot = null;
    session.selectedItem = session.selectedItem === id ? null : id;
    updateSelectionUI();
  }

  function onTapTeriyakiVat() {
    const currentStep = session.recipe.steps[session.stepIndex];
    if (!currentStep) return;
    if (currentStep.type === "dip_teriyaki") {
      if (session.selectedItem === currentStep.item) {
        session.selectedItem = null;
        session.vatState = "dipped";
        session.stepIndex++;
        updateSelectionUI();
        updateAssistBanner();
      } else {
        recordMiss("先に正しいパティを選択してください");
      }
      return;
    }
    if (currentStep.type === "pick_teriyaki" && session.vatState === "dipped") {
      session.vatState = "ready";
      session.selectedItem = "teriyaki_patty";
      session.stepIndex++;
      updateSelectionUI();
      updateAssistBanner();
      return;
    }
    recordMiss("今はてりやきソースを使いません");
  }

  function updateSelectionUI() {
    document.querySelectorAll(".ing-slot").forEach(el => {
      el.classList.toggle("selected", el.dataset.id === session.selectedItem);
    });
    document.getElementById("vat-patty-visual").classList.toggle("visible", session.vatState === "dipped" || session.vatState === "ready");
    document.getElementById("teriyaki-vat").classList.toggle("selected", session.selectedItem === "teriyaki_patty");
    const nameEl = document.getElementById("selected-ingredient-name");
    if (session.selectedItem) {
      nameEl.textContent = INGREDIENTS[session.selectedItem].name;
      nameEl.classList.add("active");
    } else if (session.selectedBunSlot) {
      nameEl.textContent = getSlotJapaneseName(session.selectedBunSlot) + " (移動選択中)";
      nameEl.classList.add("active");
    } else {
      nameEl.textContent = "なし";
      nameEl.classList.remove("active");
    }
    renderWorkbench();
  }

  function getSlotJapaneseName(slot) {
    if (slot === "heel") return "ヒール";
    if (slot === "club") return "クラブ";
    if (slot === "crown") return "クラウン";
    return slot;
  }

  function renderWorkbench() {
    const recipe = session.recipe;
    const wrap = WRAP_TYPES[recipe.wrap] || WRAP_TYPES.wrap_hb;
    const bunType = BUN_TYPES[recipe.bun] || BUN_TYPES.regular;
    const layoutCfg = getRecipeLayout(recipe);
    const isTablet = document.body.classList.contains("tablet-mode");

    const sheetEl = document.getElementById("wrap-sheet");
    sheetEl.style.backgroundColor = wrap.bg;
    sheetEl.style.borderTop = `10px solid ${wrap.stripe}`;
    sheetEl.style.borderBottom = `10px solid ${wrap.stripe}`;
    document.getElementById("wrap-watermark").textContent = wrap.code;

    const stageEl = document.getElementById("buns-stage");
    stageEl.innerHTML = "";
    const isVertical = layoutCfg.orientation === "vertical";
    stageEl.classList.toggle("layout-vertical", isVertical);

    const totalSlots = layoutCfg.slots.length;
    layoutCfg.slots.forEach((slot, slotIdx) => {
      const col = document.createElement("div");
      col.className = "bun-column";
      const baseSize = totalSlots === 3 ? 96 : isVertical ? 108 : 122;
      const diskSize = isTablet ? Math.round(baseSize * 1.25) : baseSize;

      const disk = document.createElement("div");
      disk.className = `bun-disk ${bunType.surface} ${session.mergedSlots[slot] ? "merged" : ""}`;
      disk.style.width = `${diskSize}px`;
      disk.style.height = `${diskSize}px`;
      if (session.selectedBunSlot === slot) disk.style.outline = "4px solid #da291c";

      (session.placedLayers[slot] || []).forEach((itemId, idx) => {
        const ing = INGREDIENTS[itemId];
        if (!ing) return;
        const layer = document.createElement("div");
        layer.className = "placed-layer";
        const offsetX = (recipe.id === "day_samurai_tpl" && itemId === "white_cheddar" && slot === "crown") ? (idx % 2 === 0 ? -12 : 12) : 0;
        layer.style.transform = `translate(${offsetX}px, ${-idx * 2}px)`;
        layer.innerHTML = getIngredientSVG(ing, diskSize * 0.72);
        disk.appendChild(layer);
      });

      if (recipe.steps.slice(0, session.stepIndex).some(s => s.type === "close" && s.target === slot)) {
        const topCover = document.createElement("div");
        topCover.className = "bun-disk bun-top-crown";
        topCover.style.width = `${diskSize}px`;
        topCover.style.height = `${diskSize}px`;
        topCover.style.position = "absolute";
        disk.appendChild(topCover);
      }

      disk.addEventListener("click", () => onTapBunSlot(slot));
      const posHint = document.createElement("div");
      posHint.className = "bun-pos-hint";
      posHint.textContent = layoutCfg.posLabels[slotIdx] || "";
      const pill = document.createElement("div");
      pill.className = "bun-label-pill";
      pill.textContent = getSlotJapaneseName(slot);
      col.appendChild(posHint);
      col.appendChild(pill);
      col.appendChild(disk);
      stageEl.appendChild(col);
    });
  }

  function onTapBunSlot(tappedSlot) {
    const currentStep = session.recipe.steps[session.stepIndex];
    if (!currentStep) return;

    if (session.selectedItem) {
      if (currentStep.type === "place" && currentStep.item === session.selectedItem && currentStep.target === tappedSlot) {
        session.placedLayers[tappedSlot].push(session.selectedItem);
        if (session.selectedItem === "teriyaki_patty") session.vatState = "empty";
        session.selectedItem = null;
        session.stepIndex++;
        updateSelectionUI();
        updateAssistBanner();
        checkOrderComplete();
      } else {
        recordMiss("手順または乗せる場所が違います");
      }
      return;
    }

    if (!session.selectedBunSlot) {
      if (currentStep.type === "close" && currentStep.source === tappedSlot) {
        session.selectedBunSlot = tappedSlot;
        updateSelectionUI();
      } else {
        recordMiss("先に原材料を選択するか、正しいバンズを選んでください");
      }
      return;
    }

    if (session.selectedBunSlot === tappedSlot) {
      session.selectedBunSlot = null;
      updateSelectionUI();
      return;
    }

    if (currentStep.type === "close" && currentStep.source === session.selectedBunSlot && currentStep.target === tappedSlot) {
      session.mergedSlots[session.selectedBunSlot] = true;
      session.selectedBunSlot = null;
      session.stepIndex++;
      updateSelectionUI();
      updateAssistBanner();
      checkOrderComplete();
    } else {
      session.selectedBunSlot = null;
      updateSelectionUI();
      recordMiss("重ねるバンズが違います");
    }
  }

  function recordMiss(message) {
    session.missCount++;
    session.currentOrderMisses.push(message);
    if (session.recipe && currentUser && currentUser !== "ゲスト") {
      const id = session.recipe.id;
      stats.missHistory[id] = (stats.missHistory[id] || 0) + 1;
      saveStats();
    }
    if (navigator.vibrate) navigator.vibrate(120);

    const overlay = document.getElementById("feedback-overlay");
    document.getElementById("feedback-mark").textContent = "×";
    document.getElementById("feedback-msg").textContent = message;
    overlay.classList.add("show");
    setTimeout(() => overlay.classList.remove("show"), 650);

    if (session.rushActive) {
      session.rushCombo = 0;
      if (activeGameMode.lives < 99) session.rushLives--;
      if (activeGameMode.scoreMode) session.rushScore = Math.max(0, session.rushScore - 50);
      updateRushHUD();
      showRushToast(activeGameMode.lives < 99 ? "コンボ切れ！ ♥-1" : "コンボ切れ！");
      if (activeGameMode.lives < 99 && session.rushLives <= 0) {
        finishRushMode("終了！（また挑戦しよう）");
      }
    }
  }

  function updateAssistBanner() {
    const banner = document.getElementById("assist-banner");
    if (!assistEnabled) {
      banner.classList.add("hidden");
      return;
    }
    banner.classList.remove("hidden");
    const step = session.recipe.steps[session.stepIndex];
    document.getElementById("assist-text").textContent = step ? step.label : "完了！";
  }

  function checkOrderComplete() {
    if (session.stepIndex < session.recipe.steps.length) return;
    clearInterval(session.timerId);
    const elapsed = (performance.now() - session.startTime) / 1000;
    const recipe = session.recipe;
    const isGuest = !currentUser || currentUser === "ゲスト";

    if (session.rushActive) {
      let isNewBest = false;
      if (!isGuest) {
        stats.clears[recipe.id] = (stats.clears[recipe.id] || 0) + 1;
        if (!stats.bestTimes[recipe.id] || elapsed < stats.bestTimes[recipe.id]) {
          stats.bestTimes[recipe.id] = elapsed;
          isNewBest = true;
        }
        if (session.missCount === 0 && stats.missHistory[recipe.id] > 0) {
          stats.missHistory[recipe.id] = Math.max(0, stats.missHistory[recipe.id] - 1);
        }
        saveStats();
      }

      session.rushServed++;
      session.rushCombo++;
      if (session.rushCombo > session.rushMaxCombo) session.rushMaxCombo = session.rushCombo;

      if (!activeGameMode.scoreMode && session.rushServed >= activeGameMode.targetOrders) {
        finishRushMode("5品完走！おめでとう！");
        return;
      }

      const multiplier = Math.min(activeGameMode.maxMultiplier, 1 + Math.floor(session.rushCombo / 3) * 0.5);
      const isSpeedBonus = session.missCount === 0 && elapsed <= recipe.targetTime;
      const gained = Math.round((isSpeedBonus ? 200 : 120) * multiplier);
      session.rushScore += gained;

      const bestBadge = isNewBest ? " 🏆ベスト更新!" : "";
      if (activeGameMode.initialTime !== null && isSpeedBonus && activeGameMode.speedBonusSec > 0) {
        session.rushTimeLeft += activeGameMode.speedBonusSec;
        showRushToast(`SPEED BONUS! +${activeGameMode.speedBonusSec}s / +${gained}pt${bestBadge}`);
      } else if (activeGameMode.scoreMode) {
        showRushToast(`提供完了！ +${gained}pt (${multiplier.toFixed(1)}倍)${bestBadge}`);
      } else {
        showRushToast(`${session.rushServed}/${activeGameMode.targetOrders}品 クリア！${bestBadge}`);
      }
      updateRushHUD();
      beginOrder(pickNextRushRecipe());
      return;
    }

    if (!isGuest) {
      stats.clears[recipe.id] = (stats.clears[recipe.id] || 0) + 1;
      if (!stats.bestTimes[recipe.id] || elapsed < stats.bestTimes[recipe.id]) stats.bestTimes[recipe.id] = elapsed;
      if (session.missCount === 0 && stats.missHistory[recipe.id] > 0) stats.missHistory[recipe.id] = Math.max(0, stats.missHistory[recipe.id] - 1);
      saveStats();
    }

    let rank = "B";
    if (session.missCount === 0 && elapsed <= recipe.targetTime) rank = "S";
    else if (session.missCount <= 1 && elapsed <= recipe.targetTime * 1.35) rank = "A";

    document.getElementById("result-rank").textContent = rank;
    document.getElementById("result-product-name").textContent = recipe.name;
    document.getElementById("result-time").textContent = `${elapsed.toFixed(1)}s`;
    document.getElementById("result-best").textContent = isGuest ? "記録なし" : `${stats.bestTimes[recipe.id].toFixed(1)}s`;
    document.getElementById("result-miss").textContent = `${session.missCount}回`;

    const modeLabelMap = {
      single: currentShift === "morning" ? "朝トレ(単発)" : "クルトレ(単発)",
      weakness: "苦手克服モード"
    };

    session.sessionLogs.push({
      qNum: session.queueIndex + 1,
      name: `${recipe.name} [${recipe.kvs}]`,
      correctNote: `ランク:${rank} / タイム:${elapsed.toFixed(1)}s (目標:${recipe.targetTime}s) / ミス:${session.missCount}回`,
      isCorrect: session.missCount === 0,
      reason: session.currentOrderMisses.length > 0 ? session.currentOrderMisses.join("、") : ""
    });

    if (session.queueIndex + 1 >= session.queue.length) {
      const totalMiss = session.sessionLogs.reduce((acc, item) => {
        const m = item.correctNote.match(/ミス:(\d+)回/);
        return acc + (m ? Number(m[1]) : 0);
      }, 0);
      sendPlayLogToGAS({
        timestamp: formatTimestamp(new Date()),
        userName: isGuest ? "ゲスト" : currentUser,
        mode: modeLabelMap[session.mode] || session.mode,
        resultText: session.mode === "single"
          ? `${recipe.name} / ランク${rank} (${elapsed.toFixed(1)}s・ミス${session.missCount}回)`
          : `${session.sessionLogs.length}品完了 / 合計ミス${totalMiss}回`,
        questions: session.sessionLogs
      });
    }

    document.getElementById("btn-next-order").textContent = session.queueIndex + 1 < session.queue.length ? "次のオーダーへ (BUMP)" : "ホームへ戻る (BUMP)";
    document.getElementById("modal-result").classList.add("active");
  }

  function openRecipeModal() {
    const recipe = session.recipe;
    if (!recipe) return;
    document.getElementById("recipe-modal-title").textContent = `${recipe.name} [KVS: ${recipe.kvs}]`;
    const heatLine = (recipe.shift === "morning" && recipe.bun === "muffin") ? "ストック使用" : (HEAT_TYPES[recipe.heat]?.name || "");
    document.getElementById("recipe-prep-info").innerHTML =
      `包装: ${WRAP_TYPES[recipe.wrap]?.name || ""}<br>バンズ: ${BUN_TYPES[recipe.bun]?.name || ""} / 温め方: ${heatLine}<br>配置: ${getRecipeLayout(recipe).summary}`;
    document.getElementById("recipe-steps-list").innerHTML = recipe.steps.map(s => `<li>${s.label}</li>`).join("");
    document.getElementById("modal-recipe").classList.add("active");
  }

  function openAdminAuthModal() {
    document.getElementById("admin-password-input").value = "";
    document.getElementById("admin-auth-error").textContent = "";
    document.getElementById("modal-admin-auth").classList.add("active");
  }

  function bindEvents() {
    document.getElementById("form-login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const inputVal = document.getElementById("login-name-input").value;
      const errorEl = document.getElementById("login-error");
      const submitBtn = e.target.querySelector("button[type='submit']");

      let matched = findMatchingRosterName(inputVal);
      if (!matched) {
        submitBtn.disabled = true;
        submitBtn.textContent = "名簿を確認中...";
        await syncRosterFromCloud();
        submitBtn.disabled = false;
        submitBtn.textContent = "ログインして開始";
        matched = findMatchingRosterName(inputVal);
      }
      if (matched) {
        errorEl.textContent = "";
        loginAsUser(matched, true);
      } else {
        errorEl.textContent = "名簿に一致する氏名が見つかりません。漢字やフルネームを確認してください。";
      }
    });

    document.getElementById("btn-guest-login").addEventListener("click", loginAsGuest);
    document.getElementById("btn-logout").addEventListener("click", logout);
    document.getElementById("btn-open-admin-login").addEventListener("click", openAdminAuthModal);
    document.getElementById("btn-open-admin").addEventListener("click", openAdminAuthModal);
    document.getElementById("btn-open-study").addEventListener("click", openStudyView);
    document.getElementById("btn-study-back").addEventListener("click", () => {
      renderHome();
      showView("view-home");
    });

    document.querySelectorAll(".study-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".study-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        studyShiftFilter = tab.dataset.shift;
        renderStudyList();
      });
    });

    document.getElementById("study-search-input").addEventListener("input", (e) => {
      studySearchQuery = e.target.value;
      renderStudyList();
    });

    document.getElementById("btn-study-check-only").addEventListener("click", (e) => {
      studyCheckOnly = !studyCheckOnly;
      e.currentTarget.classList.toggle("active", studyCheckOnly);
      renderStudyList();
    });

    document.querySelectorAll(".mode-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".mode-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentShift = tab.dataset.shift;
        renderHome();
      });
    });

    document.getElementById("btn-weakness").addEventListener("click", openWeaknessModal);
    document.getElementById("btn-weakness-random").addEventListener("click", startWeaknessRandom);
    document.getElementById("btn-prep-quit").addEventListener("click", quitGame);
    document.getElementById("btn-play-quit").addEventListener("click", quitGame);

    document.getElementById("btn-toggle-assist").addEventListener("click", (e) => {
      assistEnabled = !assistEnabled;
      e.target.textContent = assistEnabled ? "ガイドON" : "ガイドOFF";
      e.target.classList.toggle("active", assistEnabled);
      updateAssistBanner();
    });

    document.getElementById("btn-open-recipe").addEventListener("click", openRecipeModal);
    document.getElementById("teriyaki-vat").addEventListener("click", onTapTeriyakiVat);

    document.getElementById("btn-retry").addEventListener("click", () => {
      document.getElementById("modal-result").classList.remove("active");
      if (session.mode === "rush") startRushMode(activeGameMode);
      else beginOrder(session.recipe);
    });

    document.getElementById("btn-next-order").addEventListener("click", () => {
      document.getElementById("modal-result").classList.remove("active");
      if (session.mode === "rush") {
        quitGame();
        return;
      }
      if (session.queueIndex + 1 < session.queue.length) {
        session.queueIndex++;
        beginOrder(session.queue[session.queueIndex]);
      } else {
        quitGame();
      }
    });

    document.querySelectorAll(".btn-close-modal").forEach(btn => {
      btn.addEventListener("click", () => document.getElementById(btn.dataset.close).classList.remove("active"));
    });

    document.getElementById("btn-admin-login").addEventListener("click", () => {
      if (document.getElementById("admin-password-input").value === ADMIN_PASS) {
        document.getElementById("modal-admin-auth").classList.remove("active");
        window.location.href = ADMIN_SHEET_URL;
      } else {
        document.getElementById("admin-auth-error").textContent = "パスワードが正しくありません。";
      }
    });
  }

  function getModeBestKey(modeId) {
    return `${STORAGE_KEY_RUSH_BEST_PREFIX}${modeId}_${normalizeName(currentUser)}`;
  }

  function getRushBestScore(modeId = activeGameMode.id) {
    if (!currentUser || currentUser === "ゲスト") return 0;
    return Number(localStorage.getItem(getModeBestKey(modeId)) || 0);
  }

  function saveRushBestScore(value, modeId = activeGameMode.id, isLowerBetter = false) {
    if (!currentUser || currentUser === "ゲスト") return;
    const prev = getRushBestScore(modeId);
    if (isLowerBetter) {
      if (prev === 0 || value < prev) localStorage.setItem(getModeBestKey(modeId), String(value));
    } else if (value > prev) {
      localStorage.setItem(getModeBestKey(modeId), String(value));
    }
  }

  function getRushTitle(score) {
    if (score >= 4000) return "LEGEND（伝説）";
    if (score >= 2500) return "シフトマネージャー";
    if (score >= 1500) return "スタークルー";
    if (score >= 800) return "エースクルー";
    return "見習いクルー";
  }

  function formatModeBestLabel(mode) {
    const best = getRushBestScore(mode.id);
    if (!best) return "最高: まだなし";
    return mode.scoreMode ? `最高: ${best} pt` : `最速: ${best.toFixed(1)}s`;
  }

  function ensureRushUI() {
    if (!document.getElementById("rush-launch-bar")) {
      const listEl = document.getElementById("menu-list");
      if (listEl && listEl.parentElement) {
        const panel = document.createElement("div");
        panel.id = "rush-launch-bar";
        panel.className = "game-modes-panel";
        panel.innerHTML = `
          <div class="game-modes-header">
            <span class="game-modes-title">🎮 ゲームモード・チャレンジ</span>
            <span class="game-modes-sub">難易度を選んで挑戦！</span>
          </div>
          <div id="game-modes-grid" class="game-modes-grid"></div>
        `;
        listEl.parentElement.insertBefore(panel, listEl);
      }
    }
    renderGameModeCards();

    ["view-prep", "view-play"].forEach(viewId => {
      const view = document.getElementById(viewId);
      if (view && !view.querySelector(".rush-hud")) {
        const hud = document.createElement("div");
        hud.className = "rush-hud";
        hud.innerHTML = `
          <span class="rush-hud-item">⏱ <span class="rush-hud-time">90.0</span></span>
          <span class="rush-hud-item">💰 <span class="rush-hud-score">0</span></span>
          <span class="rush-hud-item rush-hud-combo">🔥 <span class="rush-hud-combo-val">0</span></span>
          <span class="rush-hud-hearts">♥♥♥</span>
        `;
        view.insertBefore(hud, view.firstChild);
      }
      if (view && !view.querySelector(".order-spotlight")) {
        const bar = document.createElement("div");
        bar.className = "order-spotlight";
        bar.innerHTML = `
          <span class="os-badge">オーダー</span>
          <span class="os-name">---</span>
          <span class="os-kvs">KVS: ---</span>
        `;
        const hudEl = view.querySelector(".rush-hud");
        if (hudEl && hudEl.nextSibling) {
          view.insertBefore(bar, hudEl.nextSibling);
        } else {
          view.insertBefore(bar, view.firstChild);
        }
      }
    });

    if (!document.getElementById("rush-toast")) {
      const toast = document.createElement("div");
      toast.id = "rush-toast";
      toast.className = "rush-toast";
      document.body.appendChild(toast);
    }
  }

  function renderGameModeCards() {
    const grid = document.getElementById("game-modes-grid");
    if (!grid) return;
    grid.innerHTML = "";
    GAME_MODES.forEach(mode => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `game-mode-card ${mode.cardClass}`;
      btn.innerHTML = `
        <div>
          <div class="gm-stars">${mode.stars}</div>
          <div class="gm-name">${mode.name}</div>
          <div class="gm-desc">${mode.desc}</div>
        </div>
        <div class="gm-best">${formatModeBestLabel(mode)}</div>
      `;
      btn.addEventListener("click", () => startRushMode(mode));
      grid.appendChild(btn);
    });
  }

  function showRushToast(text) {
    const toast = document.getElementById("rush-toast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => toast.classList.remove("show"), 1200);
  }

  function updateRushHUD() {
    document.querySelectorAll(".rush-hud").forEach(hud => {
      hud.classList.toggle("active", session.rushActive);
      if (!session.rushActive) return;

      const timeEl = hud.querySelector(".rush-hud-time");
      if (activeGameMode.initialTime !== null) {
        timeEl.textContent = `${Math.max(0, session.rushTimeLeft).toFixed(1)}s`;
        timeEl.classList.toggle("danger", session.rushTimeLeft <= 15);
      } else {
        timeEl.textContent = `${session.rushTimeLeft.toFixed(1)}s`;
        timeEl.classList.remove("danger");
      }

      hud.querySelector(".rush-hud-score").textContent = activeGameMode.scoreMode
        ? `${session.rushScore}pt`
        : `${session.rushServed}/${activeGameMode.targetOrders}`;
      hud.querySelector(".rush-hud-combo-val").textContent = session.rushCombo;
      hud.querySelector(".rush-hud-hearts").textContent = activeGameMode.lives >= 99
        ? "∞"
        : "♥".repeat(Math.max(0, session.rushLives)) + "♡".repeat(Math.max(0, activeGameMode.lives - session.rushLives));
    });
  }

  function pickNextRushRecipe() {
    const pool = RECIPES.filter(r => r.shift === currentShift);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function startRushMode(mode = GAME_MODES[2]) {
    activeGameMode = mode;
    ensureRushUI();

    assistEnabled = mode.forceAssist;
    const assistBtn = document.getElementById("btn-toggle-assist");
    if (assistBtn) {
      assistBtn.textContent = assistEnabled ? "ガイドON" : "ガイドOFF";
      assistBtn.classList.toggle("active", assistEnabled);
    }

    session.mode = "rush";
    session.rushActive = true;
    session.rushTimeLeft = mode.initialTime !== null ? mode.initialTime : 0;
    session.rushScore = 0;
    session.rushCombo = 0;
    session.rushMaxCombo = 0;
    session.rushServed = 0;
    session.rushLives = mode.lives;
    session.sessionLogs = [];
    session.queue = [];
    session.queueIndex = 0;

    if (session.rushTimerId) clearInterval(session.rushTimerId);
    session.rushTimerId = setInterval(() => {
      if (!session.rushActive) return;
      if (mode.initialTime !== null) {
        session.rushTimeLeft -= 0.1;
        updateRushHUD();
        if (session.rushTimeLeft <= 0) finishRushMode("タイムアップ！（営業時間終了）");
      } else {
        session.rushTimeLeft += 0.1;
        updateRushHUD();
      }
    }, 100);

    updateRushHUD();
    showRushToast(`${mode.name} スタート！`);
    beginOrder(pickNextRushRecipe());
  }

  function finishRushMode(reasonText) {
    if (!session.rushActive) return;
    session.rushActive = false;
    if (session.rushTimerId) clearInterval(session.rushTimerId);
    if (session.timerId) clearInterval(session.timerId);
    updateRushHUD();

    const mode = activeGameMode;
    let rankText = "";
    let resultTimeText = "";
    let resultBestText = "";
    let logResultText = "";

    if (!mode.scoreMode) {
      const clearTime = Number(session.rushTimeLeft.toFixed(1));
      saveRushBestScore(clearTime, mode.id, true);
      const best = getRushBestScore(mode.id);
      rankText = clearTime <= 60 ? "Sランク" : clearTime <= 90 ? "Aランク" : "Bランク";
      resultTimeText = `${clearTime.toFixed(1)}s`;
      resultBestText = best ? `最速: ${best.toFixed(1)}s` : "記録なし";
      logResultText = `タイム:${clearTime.toFixed(1)}s / 最大${session.rushMaxCombo}コンボ / 評価:${rankText}`;
    } else {
      saveRushBestScore(session.rushScore, mode.id, false);
      const best = getRushBestScore(mode.id);
      rankText = getRushTitle(session.rushScore);
      resultTimeText = `${session.rushServed}品提供`;
      resultBestText = `最高: ${best} pt`;
      logResultText = `スコア:${session.rushScore}pt / ${session.rushServed}品 / 最大${session.rushMaxCombo}コンボ / 称号:${rankText}`;
    }

    document.getElementById("result-rank").textContent = rankText;
    document.getElementById("result-product-name").textContent = `${mode.name}：${reasonText}`;
    document.getElementById("result-time").textContent = resultTimeText;
    document.getElementById("result-best").textContent = resultBestText;
    document.getElementById("result-miss").textContent = `最大${session.rushMaxCombo}コンボ`;
    document.getElementById("btn-next-order").textContent = "ホームへ戻る";
    document.getElementById("modal-result").classList.add("active");

    const isGuest = !currentUser || currentUser === "ゲスト";
    sendPlayLogToGAS({
      timestamp: formatTimestamp(new Date()),
      userName: isGuest ? "ゲスト" : currentUser,
      mode: `${currentShift === "morning" ? "朝" : "昼"}[${mode.name}]`,
      resultText: logResultText,
      questions: []
    });
  }

  function quitGame() {
    if (session.timerId) clearInterval(session.timerId);
    if (session.rushTimerId) clearInterval(session.rushTimerId);
    session.rushActive = false;
    updateRushHUD();
    renderHome();
    showView("view-home");
  }

  function formatTimestamp(date) {
    const pad = n => String(n).padStart(2, "0");
    return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function sendPlayLogToGAS(payload) {
    if (!GAS_WEBAPP_URL) return;
    fetch(GAS_WEBAPP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).catch(err => console.error("GAS送信エラー:", err));
  }

  init();
})();