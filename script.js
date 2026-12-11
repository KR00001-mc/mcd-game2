(() => {
  const STORAGE_KEY_RECIPES = "mcd_kitchen_recipes_v3";
  const STORAGE_KEY_STATS_PREFIX = "mcd_kitchen_stats_user_";
  const STORAGE_KEY_ROSTER = "mcd_kitchen_roster_v1";
  const STORAGE_KEY_CURRENT_USER = "mcd_kitchen_current_user_v1";
  const ADMIN_PASS = "197107";
  const GAS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxg2QcJS8R1kcuicN3hVX3N9sbokzH90L4FqQchFw3m3kCOL6Hvjb12atGDRv9iM2L8/exec";

  const DEFAULT_ROSTER = [
    "青木陸", "新井カリナ", "新井ダニエレ", "イアンスレイマニ", "池田朋美",
    "石黒洸太朗", "市井真虎", "伊藤歩夢", "井上葵", "井之口健司",
    "今村啓亮", "今村凪沙", "岩下広樹", "岩田知実", "上田翔琉",
    "上野臣", "浦谷陽", "雲林院莉愛", "大井有加", "大川駿介",
    "大川琳太郎", "大杉沙織", "大隅明日香", "大坪空", "大坪希望",
    "大西駿誠", "大野杏奏", "大野結々", "大橋佳代", "大平涼華",
    "岡田萌衣", "岡部玲司", "小川陽輝", "小川美咲", "奥村千尋",
    "奥村政弥", "織田朱莉", "加藤穂高", "鐘鋳凌", "鎌田里桜奈",
    "川井彩夢", "川副正明", "木島莉菜", "北川奨", "北野裕也",
    "木下桃花", "久保田史", "源太耀", "河内亮太", "兒玉萌",
    "小森楓乃", "小山和希", "作本奏瑠", "佐藤美織", "山王由稀",
    "島田悠翔", "杉村誓哉", "杉本加奈子", "高橋督和", "竹田まひる",
    "田中李音", "田鍋樟真", "谷龍之介", "築田奈緒子", "津崎愛",
    "津崎瑞穂", "辻葉乃花", "砥綿俊介", "中井那津子", "中川隆登",
    "中島雪那", "中野真希", "中村快", "中村駿次郎", "中村心柚",
    "長坂幸菜", "鍋田唯人", "仁賀文埜", "西口朱莉", "西澤千尋",
    "西村太一", "野上翔", "野田彰佑", "橋爪椿生", "畑中大河",
    "福島いぶき", "藤井翼", "藤川夏希", "藤林慧汰朗", "藤原慶",
    "船木美琴", "古川ジトラー", "逸見武志", "堀田真弓", "堀池美笹",
    "松田或都", "松本悠吾", "眞鍋晶伍", "水井愛花梨", "水野政子",
    "南井紳之介", "宮嵜悠", "宮田保子", "森住美希", "薮木洋子",
    "山口葵", "山田陽菜", "山本千波", "吉澤彦十", "芳原叶",
    "依田万葉", "淀隆星", "和田康佑"
  ];

  const BUN_TYPES = {
    muffin: { id: "muffin", name: "イングリッシュマフィン", surface: "bun-surface-muffin", slots: ["heel", "crown"] },
    griddle: { id: "griddle", name: "マックグリドルバンズ", surface: "bun-surface-griddle", slots: ["heel", "crown"] },
    regular: { id: "regular", name: "レギュラーバンズ", surface: "bun-surface-regular", slots: ["crown", "heel"] },
    sesame: { id: "sesame", name: "セサミバンズ", surface: "bun-surface-regular", slots: ["crown", "heel"] },
    poppy: { id: "poppy", name: "ポピーシードバンズ", surface: "bun-surface-regular", slots: ["crown", "heel"] },
    bigmac: { id: "bigmac", name: "ビッグマックバンズ", surface: "bun-surface-regular", slots: ["heel", "club", "crown"] }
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
    wrap_made_for_you: { id: "wrap_made_for_you", name: "汎用ラップ (MADE FOR YOU)", bg: "#ede6d6", stripe: "#555555", code: "MADE FOR YOU" }
  };

  const INGREDIENTS = {
    ketchup: { id: "ketchup", name: "ケチャップ", tag: "ケチャップ", color: "#d9261c", shape: "dots-red" },
    mustard: { id: "mustard", name: "マスタード", tag: "マスタード", color: "#f2c300", shape: "dots-yellow" },
    tartar: { id: "tartar", name: "タルタルソース", tag: "タルタル", color: "#f5f5dc", shape: "sauce-white" },
    sweet_lemon: { id: "sweet_lemon", name: "Mスイートレモンソース", tag: "レモン", color: "#fff3b0", shape: "sauce-white" },
    mustard_pepper: { id: "mustard_pepper", name: "マスタードペッパー", tag: "ペッパー", color: "#e6c27a", shape: "sauce-white" },
    bigmac_sauce: { id: "bigmac_sauce", name: "ビッグマックソース", tag: "BMソース", color: "#f4a460", shape: "sauce-white" },
    spicy_sauce: { id: "spicy_sauce", name: "スパイシーソース", tag: "スパイシー", color: "#e85d24", shape: "dots-red" },
    garlic_pepper: { id: "garlic_pepper", name: "ガーリックペッパーソース", tag: "ガーリック", color: "#2b211a", shape: "dots-dark" },
    aburi_soy: { id: "aburi_soy", name: "炙り醤油風ソース", tag: "炙り醤油", color: "#3d1e0d", shape: "dots-dark" },
    onion: { id: "onion", name: "オニオン 3.5g", tag: "オニオン", color: "#ffffff", shape: "onion" },
    pickles: { id: "pickles", name: "ピクルス", tag: "ピクルス", color: "#4d7c2b", shape: "pickles" },
    shred_lettuce: { id: "shred_lettuce", name: "シュレッドレタス", tag: "Sレタス", color: "#7cc943", shape: "lettuce" },
    slice_lettuce: { id: "slice_lettuce", name: "スライスレタス", tag: "レタス", color: "#68b832", shape: "lettuce" },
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
    teriyaki_patty: { id: "teriyaki_patty", name: "てりやきソース付きパティ", tag: "てりやき済", color: "#3b1808", shape: "patty-glazed" }
  };

  const PALETTE_ITEMS = [
    "ketchup", "mustard", "tartar", "sweet_lemon", "mustard_pepper", "bigmac_sauce",
    "spicy_sauce", "garlic_pepper", "aburi_soy",
    "cheese", "white_cheddar", "half_cheese", "onion", "pickles", "slice_lettuce", "shred_lettuce",
    "bacon", "canadian_bacon", "egg", "sausage_patty", "beef_10_1", "beef_6_1",
    "pork_patty", "chicken_patty", "mj_chicken", "shrimp_portion", "fish_portion"
  ];

  const DEFAULT_RECIPES = [
    {
      id: "bf_sausage",
      shift: "morning",
      name: "ソーセージマフィン",
      kvs: "ソーセージ",
      bun: "muffin",
      heat: "toast",
      wrap: "wrap_muffin",
      targetTime: 12,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "ヒールにチーズ1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "ヒールにソーセージパティ1枚" },
        { type: "close", source: "crown", target: "heel", label: "クラウンをのせる" }
      ]
    },
    {
      id: "bf_em",
      shift: "morning",
      name: "エッグマックマフィン",
      kvs: "EM",
      bun: "muffin",
      heat: "toast",
      wrap: "wrap_muffin",
      targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "ヒールにチーズ1枚" },
        { type: "place", item: "egg", target: "heel", label: "ヒールにエッグ1個" },
        { type: "place", item: "canadian_bacon", target: "heel", label: "ヒールにカナディアンベーコン1枚" },
        { type: "close", source: "crown", target: "heel", label: "クラウンをのせる" }
      ]
    },
    {
      id: "bf_sem",
      shift: "morning",
      name: "ソーセージエッグマックマフィン",
      kvs: "SEM",
      bun: "muffin",
      heat: "toast",
      wrap: "wrap_muffin",
      targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "ヒールにチーズ1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "ヒールにソーセージ1枚" },
        { type: "place", item: "egg", target: "heel", label: "ヒールにエッグ1個" },
        { type: "close", source: "crown", target: "heel", label: "クラウンをのせる" }
      ]
    },
    {
      id: "bf_mega",
      shift: "morning",
      name: "メガマフィン",
      kvs: "メガマフィン",
      bun: "muffin",
      heat: "toast",
      wrap: "wrap_mega",
      targetTime: 18,
      steps: [
        { type: "place", item: "ketchup", target: "crown", label: "クラウンにケチャップ1ショット" },
        { type: "place", item: "sausage_patty", target: "heel", label: "ヒールにソーセージパティ1枚目" },
        { type: "place", item: "cheese", target: "heel", label: "パティの間にチーズ1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "チーズの上にソーセージパティ2枚目" },
        { type: "place", item: "egg", target: "heel", label: "ソーセージの上にエッグ1個" },
        { type: "place", item: "bacon", target: "heel", label: "スモークベーコン1枚" },
        { type: "close", source: "crown", target: "heel", label: "クラウンをのせる" }
      ]
    },
    {
      id: "bf_bacon_egg",
      shift: "morning",
      name: "ベーコンエッグマックサンド",
      kvs: "ベーコンエッグ",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_bacon_egg",
      targetTime: 15,
      steps: [
        { type: "place", item: "bacon", target: "crown", label: "クラウンにスモークベーコン1枚" },
        { type: "place", item: "cheese", target: "crown", label: "スライスチーズ1枚" },
        { type: "place", item: "egg", target: "crown", label: "ラウンドエッグ1個" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "bf_chicken_mf",
      shift: "morning",
      name: "チキンマックマフィン",
      kvs: "チキン MF",
      bun: "muffin",
      heat: "toast",
      wrap: "wrap_chicken_mf",
      targetTime: 14,
      steps: [
        { type: "place", item: "sweet_lemon", target: "heel", label: "ヒールにMスイートレモンソース1ショット" },
        { type: "place", item: "slice_lettuce", target: "heel", label: "スライスレタス9g" },
        { type: "place", item: "chicken_patty", target: "heel", label: "マックチキンパティ1枚" },
        { type: "close", source: "crown", target: "heel", label: "クラウンをのせる" }
      ]
    },
    {
      id: "bf_fof",
      shift: "morning",
      name: "フィレオフィッシュ",
      kvs: "FOF",
      bun: "regular",
      heat: "steam",
      wrap: "box_fof",
      targetTime: 14,
      steps: [
        { type: "place", item: "tartar", target: "crown", label: "クラウンにタルタルソース1ショット" },
        { type: "place", item: "half_cheese", target: "heel", label: "ヒールにハーフチーズ1枚" },
        { type: "place", item: "fish_portion", target: "crown", label: "フィッシュポーション1枚" },
        { type: "close", source: "heel", target: "crown", label: "チーズ付きヒールをのせる" }
      ]
    },
    {
      id: "bf_griddle_s",
      shift: "morning",
      name: "マックグリドル ソーセージ",
      kvs: "グリ ソーセージ",
      bun: "griddle",
      heat: "toast",
      wrap: "wrap_griddle",
      targetTime: 11,
      steps: [
        { type: "place", item: "sausage_patty", target: "heel", label: "ヒールにソーセージパティ1枚" },
        { type: "close", source: "crown", target: "heel", label: "グリドル(クラウン)をのせる" }
      ]
    },
    {
      id: "bf_griddle_se",
      shift: "morning",
      name: "マックグリドル ソーセージ＆エッグ",
      kvs: "グリ SE",
      bun: "griddle",
      heat: "toast",
      wrap: "wrap_griddle",
      targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "ヒールにチーズ1枚" },
        { type: "place", item: "sausage_patty", target: "heel", label: "ソーセージパティ1枚" },
        { type: "place", item: "egg", target: "heel", label: "エッグ1個" },
        { type: "close", source: "crown", target: "heel", label: "グリドル(クラウン)をのせる" }
      ]
    },
    {
      id: "bf_griddle_be",
      shift: "morning",
      name: "マックグリドル ベーコン＆エッグ",
      kvs: "グリ ベーコン E",
      bun: "griddle",
      heat: "toast",
      wrap: "wrap_griddle",
      targetTime: 14,
      steps: [
        { type: "place", item: "cheese", target: "heel", label: "ヒールにチーズ1枚" },
        { type: "place", item: "bacon", target: "heel", label: "スモークベーコン1枚" },
        { type: "place", item: "egg", target: "heel", label: "エッグ1個" },
        { type: "close", source: "crown", target: "heel", label: "グリドル(クラウン)をのせる" }
      ]
    },
    {
      id: "day_hb",
      shift: "day",
      name: "ハンバーガー",
      kvs: "HB",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_hb",
      targetTime: 15,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "クラウンにマスタード1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "ケチャップ1ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "ピクルス1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "10:1パティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_cb",
      shift: "day",
      name: "チーズバーガー",
      kvs: "チーズB",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_cb",
      targetTime: 16,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "クラウンにマスタード1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "ケチャップ1ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "ピクルス1枚" },
        { type: "place", item: "cheese", target: "crown", label: "チーズ1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "10:1パティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_dcb",
      shift: "day",
      name: "ダブルチーズバーガー",
      kvs: "DCB",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_dcb",
      targetTime: 19,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "クラウンにマスタード1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "ケチャップ1ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "ピクルス2枚" },
        { type: "place", item: "cheese", target: "crown", label: "チーズ1枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "10:1パティ1枚目" },
        { type: "place", item: "cheese", target: "crown", label: "チーズ2枚目" },
        { type: "place", item: "beef_10_1", target: "crown", label: "10:1パティ2枚目" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_eguchi",
      shift: "day",
      name: "エグチ（エッグチーズバーガー）",
      kvs: "エグチ",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_eguchi",
      targetTime: 18,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "クラウンにマスタード1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "ケチャップ1ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "ピクルス1枚" },
        { type: "place", item: "egg", target: "crown", label: "クラウンにエッグ1個" },
        { type: "place", item: "cheese", target: "heel", label: "ヒールにチーズ1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "10:1パティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "チーズ付きヒールをのせる" }
      ]
    },
    {
      id: "day_blb",
      shift: "day",
      name: "ベーコンレタスバーガー",
      kvs: "BLB",
      bun: "sesame",
      heat: "toast",
      wrap: "wrap_blb",
      targetTime: 18,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "クラウンにマスタードペッパー1ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "place", item: "cheese", target: "crown", label: "チーズ1枚" },
        { type: "place", item: "bacon", target: "crown", label: "スモークベーコン1枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "10:1パティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_bigmac",
      shift: "day",
      name: "ビッグマック",
      kvs: "BIGMAC",
      bun: "bigmac",
      heat: "toast",
      wrap: "box_bigmac",
      targetTime: 24,
      steps: [
        { type: "place", item: "bigmac_sauce", target: "heel", label: "ヒールにビッグマックソース1ショット" },
        { type: "place", item: "bigmac_sauce", target: "club", label: "クラブにビッグマックソース1ショット" },
        { type: "place", item: "onion", target: "heel", label: "ヒールにオニオン3.5g" },
        { type: "place", item: "onion", target: "club", label: "クラブにオニオン3.5g" },
        { type: "place", item: "shred_lettuce", target: "heel", label: "ヒールにシュレッドレタス14g" },
        { type: "place", item: "shred_lettuce", target: "club", label: "クラブにシュレッドレタス14g" },
        { type: "place", item: "pickles", target: "heel", label: "ヒールにピクルス2枚" },
        { type: "place", item: "cheese", target: "club", label: "クラブにチーズ1枚" },
        { type: "place", item: "beef_10_1", target: "heel", label: "ヒールに10:1パティ1枚" },
        { type: "place", item: "beef_10_1", target: "club", label: "クラブに10:1パティ1枚" },
        { type: "close", source: "club", target: "heel", label: "クラブ(中央部)を下部(ヒール)にのせる" },
        { type: "close", source: "crown", target: "heel", label: "クラウンを上にのせる" }
      ]
    },
    {
      id: "day_tmb",
      shift: "day",
      name: "てりやきマックバーガー",
      kvs: "TMB",
      bun: "sesame",
      heat: "steam",
      wrap: "wrap_tmb",
      targetTime: 18,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "クラウンにMスイートレモンソース1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "dip_teriyaki", item: "pork_patty", label: "ポークパティを選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "てりやきソースを再タップして選択状態にする" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "てりやきソース付きパティをレタスの上にのせる" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_mcpork",
      shift: "day",
      name: "マックポーク",
      kvs: "Mポーク",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_mcpork",
      targetTime: 15,
      steps: [
        { type: "place", item: "garlic_pepper", target: "crown", label: "クラウンにガーリックペッパーソース1ショット" },
        { type: "place", item: "shred_lettuce", target: "crown", label: "シュレッドレタス14g" },
        { type: "place", item: "pork_patty", target: "crown", label: "てりやきパティ(ポーク)を1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_mcchicken",
      shift: "day",
      name: "マックチキン",
      kvs: "Mチキン",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_mcchicken",
      targetTime: 15,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "クラウンにMスイートレモンソース1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "place", item: "chicken_patty", target: "crown", label: "マックチキンパティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_zakuzaku",
      shift: "day",
      name: "ザクザクジューシーマック",
      kvs: "ザクザクCKN",
      bun: "sesame",
      heat: "toast",
      wrap: "wrap_zakuzaku",
      targetTime: 15,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "クラウンにマスタードペッパー1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "place", item: "mj_chicken", target: "crown", label: "MJチキンパティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_spicy_zaku",
      shift: "day",
      name: "スパイシーザクザクジューシーマック",
      kvs: "スパイシーCKN",
      bun: "sesame",
      heat: "toast",
      wrap: "wrap_spicy_zaku",
      targetTime: 15,
      steps: [
        { type: "place", item: "spicy_sauce", target: "crown", label: "クラウンにスパイシーソース1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "place", item: "mj_chicken", target: "crown", label: "MJチキンパティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_teri_ckn",
      shift: "day",
      name: "てりやきチキンジューシーマック",
      kvs: "テリCKN",
      bun: "sesame",
      heat: "steam",
      wrap: "wrap_teri_ckn",
      targetTime: 18,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "クラウンにMスイートレモンソース1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "dip_teriyaki", item: "mj_chicken", label: "MJチキンパティを選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "てりやきソースを再タップして選択状態にする" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "てりやきソース付きパティをのせる" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_ebifile",
      shift: "day",
      name: "えびフィレオ",
      kvs: "エビフィレオ",
      bun: "sesame",
      heat: "steam",
      wrap: "wrap_ebifile",
      targetTime: 15,
      steps: [
        { type: "place", item: "mustard_pepper", target: "crown", label: "クラウンにマスタードペッパー1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "place", item: "shrimp_portion", target: "crown", label: "シュリンプポーション1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_fof",
      shift: "day",
      name: "フィレオフィッシュ",
      kvs: "FOF",
      bun: "regular",
      heat: "steam",
      wrap: "box_fof",
      targetTime: 14,
      steps: [
        { type: "place", item: "tartar", target: "crown", label: "クラウンにタルタルソース1ショット" },
        { type: "place", item: "half_cheese", target: "heel", label: "ヒールにハーフチーズ1枚" },
        { type: "place", item: "fish_portion", target: "crown", label: "フィッシュポーション1枚" },
        { type: "close", source: "heel", target: "crown", label: "チーズ付きヒールをのせる" }
      ]
    },
    {
      id: "day_samurai_egg",
      shift: "day",
      name: "炙り醤油風 たまごベーコン肉厚ビーフ",
      kvs: "タマゴベーコン",
      bun: "poppy",
      heat: "toast",
      wrap: "wrap_samurai_egg",
      targetTime: 20,
      steps: [
        { type: "place", item: "aburi_soy", target: "crown", label: "クラウンに炙り醤油風ソース2ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "place", item: "white_cheddar", target: "crown", label: "ホワイトチェダーチーズ1枚" },
        { type: "place", item: "bacon", target: "crown", label: "スモークベーコン1枚" },
        { type: "place", item: "egg", target: "crown", label: "エッグ1個" },
        { type: "place", item: "beef_6_1", target: "crown", label: "6:1パティ1枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_samurai_dbl",
      shift: "day",
      name: "炙り醤油風 ダブル肉厚ビーフ",
      kvs: "アブリダブル",
      bun: "poppy",
      heat: "toast",
      wrap: "wrap_samurai_dbl",
      targetTime: 18,
      steps: [
        { type: "place", item: "aburi_soy", target: "crown", label: "クラウンに炙り醤油風ソース2ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "white_cheddar", target: "crown", label: "スライスチーズ(Wチェダー)2枚" },
        { type: "place", item: "beef_6_1", target: "crown", label: "6:1パティ2枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_chichi_dabuchi",
      shift: "day",
      name: "チーチーダブチ",
      kvs: "チーズダブチ",
      bun: "regular",
      heat: "toast",
      wrap: "wrap_made_for_you",
      targetTime: 19,
      steps: [
        { type: "place", item: "mustard", target: "crown", label: "クラウンにマスタード1ショット" },
        { type: "place", item: "ketchup", target: "crown", label: "ケチャップ1ショット" },
        { type: "place", item: "onion", target: "crown", label: "オニオン3.5g" },
        { type: "place", item: "pickles", target: "crown", label: "ピクルス2枚" },
        { type: "place", item: "cheese", target: "crown", label: "スライスチーズ2枚" },
        { type: "place", item: "white_cheddar", target: "crown", label: "ホワイトチェダーチーズ2枚" },
        { type: "place", item: "beef_10_1", target: "crown", label: "10:1パティ2枚" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    },
    {
      id: "day_chichi_teriyaki",
      shift: "day",
      name: "チーチーてりやき",
      kvs: "チーチーてりやき",
      bun: "sesame",
      heat: "steam",
      wrap: "wrap_made_for_you",
      targetTime: 20,
      steps: [
        { type: "place", item: "sweet_lemon", target: "crown", label: "クラウンにMスイートレモンソース1ショット" },
        { type: "place", item: "slice_lettuce", target: "crown", label: "スライスレタス14g" },
        { type: "place", item: "cheese", target: "crown", label: "スライスチーズ1枚" },
        { type: "place", item: "white_cheddar", target: "crown", label: "ホワイトチェダーチーズ1枚" },
        { type: "dip_teriyaki", item: "pork_patty", label: "ポークパティを選択し、てりやきソースにつける" },
        { type: "pick_teriyaki", label: "てりやきソースを再タップして選択状態にする" },
        { type: "place", item: "teriyaki_patty", target: "crown", label: "てりやきソース付きパティをのせる" },
        { type: "close", source: "heel", target: "crown", label: "ヒールをのせる" }
      ]
    }
  ];

  let recipes = loadRecipes();
  let roster = loadLocalRoster();
  let currentUser = null;
  let stats = createEmptyStats();
  let currentShift = "morning";
  let assistEnabled = true;
  let adminReturnView = "view-home";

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
    timerId: null
  };

  async function init() {
    bindEvents();
    populateAdminSelects();
    await syncRosterFromCloud();

    const savedUser = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    if (savedUser && findMatchingRosterName(savedUser)) {
      loginAsUser(findMatchingRosterName(savedUser));
    } else {
      showView("view-login");
    }
  }

  function createEmptyStats() {
    return { bestTimes: {}, missHistory: {}, clears: {} };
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
      const res = await fetch(`${GAS_WEBAPP_URL}?action=getRoster&t=${Date.now()}`, {
        method: "GET",
        redirect: "follow"
      });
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

  async function pushRosterToCloud(newList) {
    if (!GAS_WEBAPP_URL) return false;
    try {
      const res = await fetch(GAS_WEBAPP_URL, {
        method: "POST",
        redirect: "follow",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
          action: "updateRoster",
          password: ADMIN_PASS,
          roster: newList
        })
      });
      const data = await res.json();
      if (data && data.status === "success") {
        return true;
      }
    } catch (err) {
      console.error("クラウド名簿更新エラー:", err);
    }
    return false;
  }

  function loadRecipes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECIPES);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_RECIPES));
  }

  function saveRecipes() {
    localStorage.setItem(STORAGE_KEY_RECIPES, JSON.stringify(recipes));
  }

  function loadUserStats(userName) {
    if (!userName || userName === "ゲスト") {
      return createEmptyStats();
    }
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

  function loginAsUser(matchedName) {
    currentUser = matchedName;
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, matchedName);
    stats = loadUserStats(matchedName);
    updateUserHeader();
    renderHome();
    showView("view-home");
  }

  function loginAsGuest() {
    currentUser = "ゲスト";
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    stats = createEmptyStats();
    updateUserHeader();
    renderHome();
    showView("view-home");
  }

  function logout() {
    if (session.timerId) clearInterval(session.timerId);
    currentUser = null;
    stats = createEmptyStats();
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    document.getElementById("login-name-input").value = "";
    document.getElementById("login-error").textContent = "";
    showView("view-login");
  }

  function updateUserHeader() {
    const badge = document.getElementById("current-user-label");
    const isGuest = !currentUser || currentUser === "ゲスト";
    badge.textContent = isGuest ? "ゲストモード (記録なし)" : `${currentUser} さん`;
    badge.classList.toggle("guest", isGuest);
  }

  function showView(viewId) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(viewId).classList.add("active");
  }

  function renderHome() {
    const listEl = document.getElementById("menu-list");
    const filtered = recipes.filter(r => r.shift === currentShift);
    document.getElementById("list-category-title").textContent =
      currentShift === "morning" ? "朝トレ 商品一覧 (BF)" : "クルトレ 商品一覧 (DAY)";

    const isGuest = !currentUser || currentUser === "ゲスト";
    const clearedCount = filtered.filter(r => stats.clears[r.id]).length;
    document.getElementById("stats-summary").textContent = isGuest
      ? "ゲストプレイ中"
      : `クリア済: ${clearedCount} / ${filtered.length}`;

    const weakIds = Object.keys(stats.missHistory).filter(id => stats.missHistory[id] > 0);
    document.getElementById("weak-count").textContent = weakIds.length;

    listEl.innerHTML = "";
    filtered.forEach(recipe => {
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
      card.querySelector(".btn-start-menu").addEventListener("click", () => {
        startSingleOrder(recipe);
      });
      listEl.appendChild(card);
    });
  }

  function getProductSVG(recipe) {
    const isMuffin = recipe.bun === "muffin";
    const isGriddle = recipe.bun === "griddle";
    const bunColor = isMuffin ? "#d9b37c" : isGriddle ? "#c67d22" : "#e39b38";
    return `
      <svg width="44" height="44" viewBox="0 0 44 44">
        <path d="M6 20 C6 10, 38 10, 38 20 Z" fill="${bunColor}" />
        <rect x="5" y="21" width="34" height="5" rx="2" fill="#5c3317" />
        <polygon points="7,21 37,21 34,25 10,25" fill="#ffae00" />
        <path d="M6 27 L38 27 C38 33, 6 33, 6 27 Z" fill="${bunColor}" />
      </svg>
    `;
  }

  function startSingleOrder(recipe) {
    session.mode = "single";
    session.queue = [recipe];
    session.queueIndex = 0;
    beginOrder(recipe);
  }

  function startTimeAttack() {
    const pool = recipes.filter(r => r.shift === currentShift);
    if (pool.length === 0) return;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    session.mode = "timeattack";
    session.queue = shuffled;
    session.queueIndex = 0;
    beginOrder(shuffled[0]);
  }

  function startWeaknessMode() {
    if (!currentUser || currentUser === "ゲスト") {
      alert("ゲストプレイ中は苦手記録が保存されないため、氏名でログインすると利用できます。");
      return;
    }
    const weakRecipes = recipes.filter(r => (stats.missHistory[r.id] || 0) > 0);
    if (weakRecipes.length === 0) {
      alert("現在ミス記録のある苦手メニューはありません。素晴らしい！");
      return;
    }
    weakRecipes.sort((a, b) => (stats.missHistory[b.id] || 0) - (stats.missHistory[a.id] || 0));
    session.mode = "weakness";
    session.queue = weakRecipes.slice(0, 3);
    session.queueIndex = 0;
    beginOrder(session.queue[0]);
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
    if (session.queueIndex === 0) {
      session.sessionLogs = [];
    }
    session.startTime = performance.now();

    if (session.timerId) clearInterval(session.timerId);
    session.timerId = setInterval(updateTimers, 100);

    if (recipe.shift === "day") {
      session.prepQueue = ["bun", "heat", "wrap"];
    } else {
      session.prepQueue = ["wrap"];
    }
    session.prepStep = 0;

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
    const prefix = session.mode !== "single" ? `[${session.queueIndex + 1}/${session.queue.length}] ` : "";
    document.getElementById("prep-kvs-name").textContent = `${prefix}KVS: ${recipe.kvs}`;

    const dotsEl = document.getElementById("prep-step-dots");
    dotsEl.innerHTML = session.prepQueue
      .map((_, i) => `<span class="step-dot ${i === session.prepStep ? "active" : ""}"></span>`)
      .join("");

    const currentType = session.prepQueue[session.prepStep];
    const instEl = document.getElementById("prep-instruction");
    const gridEl = document.getElementById("prep-options");
    gridEl.innerHTML = "";

    if (currentType === "bun") {
      instEl.textContent = "バンズを選択してください";
      Object.values(BUN_TYPES).forEach(bun => {
        const card = createPrepCard(bun.name, getBunOptionSVG(bun.id), () => {
          if (bun.id === recipe.bun) {
            nextPrepStep();
          } else {
            recordMiss("バンズが違います");
          }
        });
        gridEl.appendChild(card);
      });
    } else if (currentType === "heat") {
      instEl.textContent = "温め方を選択してください";
      Object.values(HEAT_TYPES).forEach(heat => {
        const card = createPrepCard(heat.name, getHeatOptionSVG(heat.id), () => {
          if (heat.id === recipe.heat) {
            nextPrepStep();
          } else {
            recordMiss("温め方が違います");
          }
        });
        gridEl.appendChild(card);
      });
    } else if (currentType === "wrap") {
      instEl.textContent = "ラップ / BOXを選択してください";
      const candidates = getWrapCandidates(recipe);
      candidates.forEach(wrap => {
        const card = createPrepCard(wrap.name, getWrapOptionSVG(wrap), () => {
          if (wrap.id === recipe.wrap) {
            nextPrepStep();
          } else {
            recordMiss("ラップ・BOXが違います");
          }
        });
        gridEl.appendChild(card);
      });
    }
  }

  function getWrapCandidates(recipe) {
    const all = Object.values(WRAP_TYPES);
    const morningIds = ["wrap_muffin", "wrap_mega", "wrap_chicken_mf", "wrap_bacon_egg", "wrap_griddle", "box_fof"];
    if (recipe.shift === "morning") {
      return all.filter(w => morningIds.includes(w.id));
    }
    const dayPool = all.filter(w => !["wrap_muffin", "wrap_mega", "wrap_chicken_mf", "wrap_bacon_egg", "wrap_griddle"].includes(w.id));
    const correct = dayPool.find(w => w.id === recipe.wrap);
    const others = dayPool.filter(w => w.id !== recipe.wrap).sort(() => Math.random() - 0.5).slice(0, 5);
    return [correct, ...others].filter(Boolean).sort((a, b) => a.id.localeCompare(b.id));
  }

  function createPrepCard(label, svgHtml, onClick) {
    const div = document.createElement("div");
    div.className = "prep-option-card";
    div.innerHTML = `
      <div class="prep-option-visual">${svgHtml}</div>
      <div class="prep-option-label">${label}</div>
    `;
    div.addEventListener("click", onClick);
    return div;
  }

  function getBunOptionSVG(bunId) {
    if (bunId === "bigmac") {
      return `<svg width="70" height="60" viewBox="0 0 70 60">
        <path d="M12 22 C12 8, 58 8, 58 22 Z" fill="#e39b38"/>
        <rect x="12" y="26" width="46" height="8" rx="3" fill="#e8ba78"/>
        <path d="M12 38 L58 38 C58 48, 12 48, 12 38 Z" fill="#e39b38"/>
      </svg>`;
    }
    if (bunId === "poppy") {
      return `<svg width="70" height="60" viewBox="0 0 70 60">
        <path d="M12 26 C12 10, 58 10, 58 26 Z" fill="#d99232"/>
        <polygon points="30,11 40,11 35,25" fill="#f7eed2"/>
        <path d="M12 32 L58 32 C58 44, 12 44, 12 32 Z" fill="#d99232"/>
      </svg>`;
    }
    const col = bunId === "muffin" ? "#d9b37c" : bunId === "griddle" ? "#c67d22" : "#e39b38";
    return `<svg width="70" height="60" viewBox="0 0 70 60">
      <path d="M12 26 C12 10, 58 10, 58 26 Z" fill="${col}"/>
      <path d="M12 32 L58 32 C58 44, 12 44, 12 32 Z" fill="${col}"/>
    </svg>`;
  }

  function getHeatOptionSVG(heatId) {
    if (heatId === "toast") {
      return `<svg width="70" height="60" viewBox="0 0 70 60">
        <rect x="12" y="14" width="46" height="36" rx="4" fill="#999" stroke="#555" stroke-width="2"/>
        <path d="M35 2 L35 11 M30 7 L35 12 L40 7" stroke="#da291c" stroke-width="3" fill="none"/>
        <rect x="20" y="22" width="30" height="12" fill="#d97724"/>
      </svg>`;
    }
    return `<svg width="70" height="60" viewBox="0 0 70 60">
      <rect x="12" y="16" width="46" height="34" rx="4" fill="#b0b8c0" stroke="#555" stroke-width="2"/>
      <path d="M35 2 L35 11 M30 7 L35 12 L40 7" stroke="#da291c" stroke-width="3" fill="none"/>
      <circle cx="35" cy="33" r="6" fill="#333"/>
    </svg>`;
  }

  function getWrapOptionSVG(wrap) {
    return `<svg width="90" height="64" viewBox="0 0 90 64">
      <rect x="5" y="4" width="80" height="56" rx="4" fill="${wrap.bg}" stroke="#bbb" stroke-width="1.5"/>
      <rect x="5" y="26" width="80" height="12" fill="${wrap.stripe}"/>
      <text x="45" y="20" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#333">${wrap.code}</text>
    </svg>`;
  }

  function nextPrepStep() {
    session.prepStep++;
    if (session.prepStep >= session.prepQueue.length) {
      enterPlayStage();
    } else {
      renderPrepStep();
    }
  }

  function enterPlayStage() {
    const recipe = session.recipe;
    const prefix = session.mode !== "single" ? `[${session.queueIndex + 1}/${session.queue.length}] ` : "";
    document.getElementById("play-kvs-name").textContent = `${prefix}KVS: ${recipe.kvs}`;

    renderIngredientPalette();
    updateSelectionUI();
    renderWorkbench();
    updateAssistBanner();
    showView("view-play");
  }

  function getActivePaletteItemsForShift(shift) {
    const shiftRecipes = recipes.filter(r => r.shift === shift);
    const usedIds = new Set();
    let usesTeriyaki = false;

    shiftRecipes.forEach(r => {
      r.steps.forEach(s => {
        if (s.item && s.item !== "teriyaki_patty") {
          usedIds.add(s.item);
        }
        if (s.type === "dip_teriyaki" || s.type === "pick_teriyaki" || s.item === "teriyaki_patty") {
          usesTeriyaki = true;
        }
      });
    });

    const filteredItems = PALETTE_ITEMS.filter(id => usedIds.has(id));
    return { items: filteredItems, usesTeriyaki };
  }

  function renderIngredientPalette() {
    const paletteEl = document.getElementById("ingredient-palette");
    paletteEl.innerHTML = "";

    const { items, usesTeriyaki } = getActivePaletteItemsForShift(session.recipe.shift);
    const vatEl = document.getElementById("teriyaki-vat");
    vatEl.style.display = usesTeriyaki ? "flex" : "none";

    items.forEach(id => {
      const ing = INGREDIENTS[id];
      const slot = document.createElement("div");
      slot.className = "ing-slot";
      slot.dataset.id = id;
      slot.innerHTML = `
        <div class="ing-icon">${getIngredientSVG(ing, 30)}</div>
        <div class="ing-tag">${ing.tag}</div>
      `;
      slot.addEventListener("click", () => onSelectIngredient(id));
      paletteEl.appendChild(slot);
    });
  }

  function getIngredientSVG(ing, size = 30) {
    switch (ing.shape) {
      case "dots-red":
      case "dots-yellow":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="18" cy="10" r="4" fill="${ing.color}"/>
          <circle cx="26" cy="16" r="4" fill="${ing.color}"/>
          <circle cx="23" cy="25" r="4" fill="${ing.color}"/>
          <circle cx="13" cy="25" r="4" fill="${ing.color}"/>
          <circle cx="10" cy="16" r="4" fill="${ing.color}"/>
        </svg>`;
      case "dots-dark":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="14" cy="13" r="4.5" fill="${ing.color}"/>
          <circle cx="23" cy="14" r="4.5" fill="${ing.color}"/>
          <circle cx="18" cy="23" r="4.5" fill="${ing.color}"/>
        </svg>`;
      case "sauce-white":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="12" fill="${ing.color}" stroke="#d8d0b8" stroke-width="1.5"/>
        </svg>`;
      case "onion":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <rect x="10" y="10" width="5" height="5" fill="#fff" stroke="#ccc"/>
          <rect x="20" y="11" width="5" height="5" fill="#fff" stroke="#ccc"/>
          <rect x="14" y="19" width="5" height="5" fill="#fff" stroke="#ccc"/>
          <rect x="22" y="21" width="5" height="5" fill="#fff" stroke="#ccc"/>
        </svg>`;
      case "pickles":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="15" cy="17" r="8" fill="#6b9e3b" stroke="#3c611b" stroke-width="2"/>
          <circle cx="22" cy="20" r="8" fill="#7ab344" stroke="#3c611b" stroke-width="2"/>
        </svg>`;
      case "lettuce":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <path d="M8 18 Q12 8 20 10 Q28 12 28 20 Q24 28 15 27 Q7 25 8 18 Z" fill="${ing.color}" stroke="#468c1d" stroke-width="1.5"/>
        </svg>`;
      case "cheese":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <rect x="6" y="6" width="24" height="24" rx="2" fill="${ing.color}" stroke="#d98a00" stroke-width="1.5"/>
        </svg>`;
      case "cheese-white":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <rect x="6" y="6" width="24" height="24" rx="2" fill="${ing.color}" stroke="#cfc29b" stroke-width="1.5"/>
        </svg>`;
      case "half-cheese":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <polygon points="6,6 30,6 30,30" fill="${ing.color}" stroke="#d98a00" stroke-width="1.5"/>
        </svg>`;
      case "bacon":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <rect x="5" y="12" width="26" height="12" rx="2" fill="#a83232"/>
          <line x1="5" y1="16" x2="31" y2="16" stroke="#f2a6a6" stroke-width="2"/>
          <line x1="5" y1="20" x2="31" y2="20" stroke="#f2a6a6" stroke-width="2"/>
        </svg>`;
      case "round-pink":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="13" fill="#e07a8c" stroke="#b55264" stroke-width="2"/>
        </svg>`;
      case "egg":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="13" fill="#fff" stroke="#ddd" stroke-width="1.5"/>
          <circle cx="18" cy="18" r="6" fill="#f5b800"/>
        </svg>`;
      case "patty":
      case "patty-glazed":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="14" fill="${ing.color}" stroke="#2b1407" stroke-width="2"/>
        </svg>`;
      case "patty-thick":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="${ing.color}" stroke="#1c0b03" stroke-width="2.5"/>
        </svg>`;
      case "patty-square":
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36">
          <rect x="6" y="6" width="24" height="24" rx="5" fill="${ing.color}" stroke="#a36210" stroke-width="2"/>
        </svg>`;
      default:
        return "";
    }
  }

  function onSelectIngredient(id) {
    session.selectedBunSlot = null;
    if (session.selectedItem === id) {
      session.selectedItem = null;
    } else {
      session.selectedItem = id;
    }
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

    if (currentStep.type === "pick_teriyaki") {
      if (session.vatState === "dipped") {
        session.vatState = "ready";
        session.selectedItem = "teriyaki_patty";
        session.stepIndex++;
        updateSelectionUI();
        updateAssistBanner();
      }
      return;
    }

    recordMiss("今はてりやきソースを使いません");
  }

  function updateSelectionUI() {
    document.querySelectorAll(".ing-slot").forEach(el => {
      el.classList.toggle("selected", el.dataset.id === session.selectedItem);
    });

    const vatEl = document.getElementById("teriyaki-vat");
    const vatPattyEl = document.getElementById("vat-patty-visual");
    vatPattyEl.classList.toggle("visible", session.vatState === "dipped" || session.vatState === "ready");
    vatEl.classList.toggle("selected", session.selectedItem === "teriyaki_patty");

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

    const sheetEl = document.getElementById("wrap-sheet");
    sheetEl.style.backgroundColor = wrap.bg;
    sheetEl.style.borderTop = `10px solid ${wrap.stripe}`;
    sheetEl.style.borderBottom = `10px solid ${wrap.stripe}`;
    document.getElementById("wrap-watermark").textContent = wrap.code;

    const stageEl = document.getElementById("buns-stage");
    stageEl.innerHTML = "";

    bunType.slots.forEach(slot => {
      const col = document.createElement("div");
      col.className = "bun-column";

      const isMerged = session.mergedSlots[slot];
      const isSelected = session.selectedBunSlot === slot;
      const diskSize = bunType.slots.length === 3 ? 96 : 122;

      const disk = document.createElement("div");
      disk.className = `bun-disk ${bunType.surface} ${isMerged ? "merged" : ""}`;
      disk.style.width = `${diskSize}px`;
      disk.style.height = `${diskSize}px`;
      if (isSelected) {
        disk.style.outline = "4px solid #da291c";
      }

      const layers = session.placedLayers[slot] || [];
      layers.forEach((itemId, idx) => {
        const ing = INGREDIENTS[itemId];
        if (!ing) return;
        const layer = document.createElement("div");
        layer.className = "placed-layer";
        layer.style.transform = `translateY(${-idx * 2}px)`;
        layer.innerHTML = getIngredientSVG(ing, diskSize * 0.72);
        disk.appendChild(layer);
      });

      if (recipe.steps.slice(0, session.stepIndex).some(s => s.type === "close" && s.target === slot)) {
        const topCover = document.createElement("div");
        topCover.className = `bun-disk bun-top-crown`;
        topCover.style.width = `${diskSize}px`;
        topCover.style.height = `${diskSize}px`;
        topCover.style.position = "absolute";
        disk.appendChild(topCover);
      }

      disk.addEventListener("click", () => onTapBunSlot(slot));

      const pill = document.createElement("div");
      pill.className = "bun-label-pill";
      pill.textContent = getSlotJapaneseName(slot);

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
        if (session.selectedItem === "teriyaki_patty") {
          session.vatState = "empty";
        }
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

    if (navigator.vibrate) {
      navigator.vibrate(120);
    }

    const overlay = document.getElementById("feedback-overlay");
    document.getElementById("feedback-mark").textContent = "×";
    document.getElementById("feedback-msg").textContent = message;
    overlay.classList.add("show");
    setTimeout(() => {
      overlay.classList.remove("show");
    }, 650);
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

    if (!isGuest) {
      stats.clears[recipe.id] = (stats.clears[recipe.id] || 0) + 1;
      if (!stats.bestTimes[recipe.id] || elapsed < stats.bestTimes[recipe.id]) {
        stats.bestTimes[recipe.id] = elapsed;
      }
      if (session.missCount === 0 && stats.missHistory[recipe.id] > 0) {
        stats.missHistory[recipe.id] = Math.max(0, stats.missHistory[recipe.id] - 1);
      }
      saveStats();
    }

    let rank = "B";
    if (session.missCount === 0 && elapsed <= recipe.targetTime) {
      rank = "S";
    } else if (session.missCount <= 1 && elapsed <= recipe.targetTime * 1.35) {
      rank = "A";
    }

    document.getElementById("result-rank").textContent = rank;
    document.getElementById("result-product-name").textContent = recipe.name;
    document.getElementById("result-time").textContent = `${elapsed.toFixed(1)}s`;
    document.getElementById("result-best").textContent = isGuest
      ? "記録なし"
      : `${stats.bestTimes[recipe.id].toFixed(1)}s`;
    document.getElementById("result-miss").textContent = `${session.missCount}回`;

    const modeLabelMap = {
      single: currentShift === "morning" ? "朝トレ(単発)" : "クルトレ(単発)",
      timeattack: currentShift === "morning" ? "朝トレ(3連続TA)" : "クルトレ(3連続TA)",
      weakness: "苦手克服モード"
    };

    session.sessionLogs.push({
      qNum: session.queueIndex + 1,
      name: `${recipe.name} [${recipe.kvs}]`,
      correctNote: `ランク:${rank} / タイム:${elapsed.toFixed(1)}s (目標:${recipe.targetTime}s) / ミス:${session.missCount}回`,
      isCorrect: session.missCount === 0,
      reason: session.currentOrderMisses.length > 0 ? session.currentOrderMisses.join("、") : ""
    });

    const isLastOrder = session.queueIndex + 1 >= session.queue.length;
    if (isLastOrder) {
      const totalMiss = session.sessionLogs.reduce((acc, item) => {
        const m = item.correctNote.match(/ミス:(\d+)回/);
        return acc + (m ? Number(m[1]) : 0);
      }, 0);
      const summaryText = session.mode === "single"
        ? `${recipe.name} / ランク${rank} (${elapsed.toFixed(1)}s・ミス${session.missCount}回)`
        : `${session.sessionLogs.length}品完了 / 合計ミス${totalMiss}回`;

      sendPlayLogToGAS({
        timestamp: formatTimestamp(new Date()),
        userName: isGuest ? "ゲスト" : currentUser,
        mode: modeLabelMap[session.mode] || session.mode,
        resultText: summaryText,
        questions: session.sessionLogs
      });
    }

    const hasNext = session.queueIndex + 1 < session.queue.length;
    document.getElementById("btn-next-order").textContent = hasNext ? "次のオーダーへ (BUMP)" : "ホームへ戻る (BUMP)";
    document.getElementById("modal-result").classList.add("active");
  }

  function openRecipeModal() {
    const recipe = session.recipe;
    if (!recipe) return;
    document.getElementById("recipe-modal-title").textContent = `${recipe.name} [KVS: ${recipe.kvs}]`;
    const bunName = BUN_TYPES[recipe.bun]?.name || "";
    const heatName = HEAT_TYPES[recipe.heat]?.name || "";
    const wrapName = WRAP_TYPES[recipe.wrap]?.name || "";

    document.getElementById("recipe-prep-info").innerHTML =
      `バンズ: ${bunName} / 温め方: ${heatName}<br>包装: ${wrapName}`;

    const listEl = document.getElementById("recipe-steps-list");
    listEl.innerHTML = recipe.steps.map(s => `<li>${s.label}</li>`).join("");
    document.getElementById("modal-recipe").classList.add("active");
  }

  function populateAdminSelects() {
    const bunSel = document.getElementById("edit-bun");
    bunSel.innerHTML = Object.values(BUN_TYPES)
      .map(b => `<option value="${b.id}">${b.name}</option>`).join("");

    const wrapSel = document.getElementById("edit-wrap");
    wrapSel.innerHTML = Object.values(WRAP_TYPES)
      .map(w => `<option value="${w.id}">${w.name}</option>`).join("");
  }

  function renderAdminRoster() {
    document.getElementById("roster-count").textContent = roster.length;
    document.getElementById("textarea-roster").value = roster.join("\n");
  }

  function renderAdminList() {
    renderAdminRoster();
    const listEl = document.getElementById("admin-menu-list");
    listEl.innerHTML = "";
    recipes.forEach(recipe => {
      const item = document.createElement("div");
      item.className = "admin-item";
      item.innerHTML = `
        <div class="admin-item-info">
          <strong>[${recipe.shift === "morning" ? "朝" : "昼"}] ${recipe.name}</strong>
          <span>KVS: ${recipe.kvs} / 工程数: ${recipe.steps.length}</span>
        </div>
        <div class="admin-item-btns">
          <button class="btn-admin-action btn-edit">編集</button>
          <button class="btn-admin-action danger btn-delete">削除</button>
        </div>
      `;
      item.querySelector(".btn-edit").addEventListener("click", () => openEditModal(recipe));
      item.querySelector(".btn-delete").addEventListener("click", () => {
        if (confirm(`「${recipe.name}」を削除しますか？`)) {
          recipes = recipes.filter(r => r.id !== recipe.id);
          saveRecipes();
          renderAdminList();
        }
      });
      listEl.appendChild(item);
    });
  }

  function openEditModal(recipe = null) {
    const isNew = !recipe;
    document.getElementById("edit-modal-title").textContent = isNew ? "新規メニュー追加" : "メニュー編集";
    document.getElementById("edit-id").value = isNew ? "" : recipe.id;
    document.getElementById("edit-name").value = isNew ? "" : recipe.name;
    document.getElementById("edit-kvs").value = isNew ? "" : recipe.kvs;
    document.getElementById("edit-shift").value = isNew ? currentShift : recipe.shift;
    document.getElementById("edit-bun").value = isNew ? "muffin" : recipe.bun;
    document.getElementById("edit-heat").value = isNew ? "toast" : recipe.heat;
    document.getElementById("edit-wrap").value = isNew ? "wrap_muffin" : recipe.wrap;
    document.getElementById("edit-target-time").value = isNew ? 15 : recipe.targetTime;

    const container = document.getElementById("edit-steps-container");
    container.innerHTML = "";
    const steps = isNew
      ? [{ type: "place", item: "cheese", target: "heel", label: "" }, { type: "close", source: "crown", target: "heel", label: "" }]
      : recipe.steps;

    steps.forEach(step => addStepEditRow(step));
    document.getElementById("modal-edit-menu").classList.add("active");
  }

  function addStepEditRow(step = { type: "place", item: "cheese", target: "heel" }) {
    const container = document.getElementById("edit-steps-container");
    const row = document.createElement("div");
    row.className = "step-edit-row";

    const typeOptions = `
      <option value="place" ${step.type === "place" ? "selected" : ""}>食材を乗せる</option>
      <option value="close" ${step.type === "close" ? "selected" : ""}>バンズを重ねる</option>
      <option value="dip_teriyaki" ${step.type === "dip_teriyaki" ? "selected" : ""}>てりやきソースにつける</option>
      <option value="pick_teriyaki" ${step.type === "pick_teriyaki" ? "selected" : ""}>てりやき済パティを選択</option>
    `;

    const itemOptions = Object.values(INGREDIENTS)
      .map(i => `<option value="${i.id}" ${step.item === i.id ? "selected" : ""}>${i.name}</option>`)
      .join("");

    const slotOptions = `
      <option value="heel" ${(step.target || step.source) === "heel" ? "selected" : ""}>ヒール</option>
      <option value="crown" ${(step.target || step.source) === "crown" ? "selected" : ""}>クラウン</option>
      <option value="club" ${(step.target || step.source) === "club" ? "selected" : ""}>クラブ(中央)</option>
    `;

    row.innerHTML = `
      <select class="step-type">${typeOptions}</select>
      <select class="step-item">${itemOptions}</select>
      <select class="step-target">${slotOptions}</select>
      <button type="button" class="btn-del-step">×</button>
    `;

    row.querySelector(".btn-del-step").addEventListener("click", () => row.remove());
    container.appendChild(row);
  }

  function handleSaveMenu(e) {
    e.preventDefault();
    const id = document.getElementById("edit-id").value || "custom_" + Date.now();
    const name = document.getElementById("edit-name").value.trim();
    const kvs = document.getElementById("edit-kvs").value.trim();
    const shift = document.getElementById("edit-shift").value;
    const bun = document.getElementById("edit-bun").value;
    const heat = document.getElementById("edit-heat").value;
    const wrap = document.getElementById("edit-wrap").value;
    const targetTime = Number(document.getElementById("edit-target-time").value) || 15;

    const rows = document.querySelectorAll("#edit-steps-container .step-edit-row");
    const steps = [];
    rows.forEach(row => {
      const type = row.querySelector(".step-type").value;
      const item = row.querySelector(".step-item").value;
      const target = row.querySelector(".step-target").value;

      if (type === "place") {
        steps.push({
          type: "place",
          item,
          target,
          label: `${getSlotJapaneseName(target)}に${INGREDIENTS[item].name}`
        });
      } else if (type === "close") {
        const opposite = target === "heel" ? "crown" : "heel";
        steps.push({
          type: "close",
          source: target,
          target: opposite,
          label: `${getSlotJapaneseName(target)}をのせる`
        });
      } else if (type === "dip_teriyaki") {
        steps.push({
          type: "dip_teriyaki",
          item,
          label: `${INGREDIENTS[item].name}をてりやきソースにつける`
        });
      } else if (type === "pick_teriyaki") {
        steps.push({
          type: "pick_teriyaki",
          label: "てりやきソースを再タップして選択状態にする"
        });
      }
    });

    if (steps.length === 0) {
      alert("少なくとも1つ以上の工程を追加してください。");
      return;
    }

    const newRecipe = { id, shift, name, kvs, bun, heat, wrap, targetTime, steps };
    const idx = recipes.findIndex(r => r.id === id);
    if (idx >= 0) {
      recipes[idx] = newRecipe;
    } else {
      recipes.push(newRecipe);
    }

    saveRecipes();
    document.getElementById("modal-edit-menu").classList.remove("active");
    renderAdminList();
  }

  function openAdminAuthModal(fromView) {
    adminReturnView = fromView;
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
        loginAsUser(matched);
      } else {
        errorEl.textContent = "名簿に一致する氏名が見つかりません。漢字やフルネームを確認してください。";
      }
    });

    document.getElementById("btn-guest-login").addEventListener("click", loginAsGuest);
    document.getElementById("btn-logout").addEventListener("click", logout);

    document.getElementById("btn-open-admin-login").addEventListener("click", () => openAdminAuthModal("view-login"));
    document.getElementById("btn-open-admin").addEventListener("click", () => openAdminAuthModal("view-home"));

    document.querySelectorAll(".mode-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".mode-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentShift = tab.dataset.shift;
        renderHome();
      });
    });

    document.getElementById("btn-time-attack").addEventListener("click", startTimeAttack);
    document.getElementById("btn-weakness").addEventListener("click", startWeaknessMode);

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
      beginOrder(session.recipe);
    });

    document.getElementById("btn-next-order").addEventListener("click", () => {
      document.getElementById("modal-result").classList.remove("active");
      if (session.queueIndex + 1 < session.queue.length) {
        session.queueIndex++;
        beginOrder(session.queue[session.queueIndex]);
      } else {
        quitGame();
      }
    });

    document.querySelectorAll(".btn-close-modal").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.close).classList.remove("active");
      });
    });

    document.getElementById("btn-admin-login").addEventListener("click", async () => {
      const pw = document.getElementById("admin-password-input").value;
      if (pw === ADMIN_PASS) {
        document.getElementById("modal-admin-auth").classList.remove("active");
        await syncRosterFromCloud();
        renderAdminList();
        showView("view-admin");
      } else {
        document.getElementById("admin-auth-error").textContent = "パスワードが正しくありません。";
      }
    });

    document.getElementById("btn-exit-admin").addEventListener("click", () => {
      if (adminReturnView === "view-home" && currentUser) {
        renderHome();
        showView("view-home");
      } else {
        showView("view-login");
      }
    });

    document.getElementById("btn-roster-add").addEventListener("click", async () => {
      const input = document.getElementById("input-roster-add");
      const addBtn = document.getElementById("btn-roster-add");
      const newName = input.value.trim();
      if (!newName) return;
      if (findMatchingRosterName(newName)) {
        alert("すでに名簿に登録されている氏名です。");
        return;
      }
      const nextRoster = [...roster, newName];
      addBtn.disabled = true;
      addBtn.textContent = "同期中...";
      const ok = await pushRosterToCloud(nextRoster);
      addBtn.disabled = false;
      addBtn.textContent = "追加";

      roster = nextRoster;
      saveLocalRoster();
      input.value = "";
      renderAdminRoster();

      if (ok) {
        alert(`「${newName}」を名簿に追加し、全端末へ共有しました。`);
      } else {
        alert(`「${newName}」をこの端末に保存しましたが、スプレッドシートへの同期に失敗しました。通信環境を確認して「名簿を保存する」を再度押してください。`);
      }
    });

    document.getElementById("btn-roster-save").addEventListener("click", async () => {
      const saveBtn = document.getElementById("btn-roster-save");
      const lines = document.getElementById("textarea-roster").value
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0);
      if (lines.length === 0) {
        alert("名簿を0名にすることはできません。");
        return;
      }
      const nextRoster = Array.from(new Set(lines));
      saveBtn.disabled = true;
      saveBtn.textContent = "スプレッドシートへ保存中...";
      const ok = await pushRosterToCloud(nextRoster);
      saveBtn.disabled = false;
      saveBtn.textContent = "名簿を保存する";

      roster = nextRoster;
      saveLocalRoster();
      renderAdminRoster();

      if (ok) {
        alert(`名簿を保存し、全端末へ共有しました（全${roster.length}名）。`);
      } else {
        alert("この端末には保存しましたが、スプレッドシートへの同期に失敗しました。GASの再デプロイ設定を確認してください。");
      }
    });

    document.getElementById("btn-roster-reset").addEventListener("click", async () => {
      if (confirm("登録名簿を初期状態（113名）に戻し、全端末に反映しますか？")) {
        const nextRoster = [...DEFAULT_ROSTER];
        const ok = await pushRosterToCloud(nextRoster);
        roster = nextRoster;
        saveLocalRoster();
        renderAdminRoster();
        if (ok) {
          alert("初期名簿に戻し、全端末へ共有しました。");
        }
      }
    });

    document.getElementById("btn-admin-new").addEventListener("click", () => openEditModal(null));
    document.getElementById("btn-add-step").addEventListener("click", () => addStepEditRow());
    document.getElementById("form-edit-menu").addEventListener("submit", handleSaveMenu);

    document.getElementById("btn-admin-export").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(recipes, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kitchen_recipes.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("input-admin-import").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (Array.isArray(imported)) {
            recipes = imported;
            saveRecipes();
            renderAdminList();
            alert("レシピデータを読み込みました。");
          }
        } catch (err) {
          alert("JSONファイルの形式が正しくありません。");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("btn-admin-reset").addEventListener("click", () => {
      if (confirm("すべてのレシピを初期状態に戻しますか？")) {
        recipes = JSON.parse(JSON.stringify(DEFAULT_RECIPES));
        saveRecipes();
        renderAdminList();
      }
    });
  }

  function quitGame() {
    if (session.timerId) clearInterval(session.timerId);
    renderHome();
    showView("view-home");
  }

  function formatTimestamp(date) {
    const pad = n => String(n).padStart(2, "0");
    return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ` +
           `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function sendPlayLogToGAS(payload) {
    if (!GAS_WEBAPP_URL) return;
    fetch(GAS_WEBAPP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    }).catch(err => console.error("GAS送信エラー:", err));
  }

  init();
})();