// ============================================================
// dlc_and_ai.js — 《溢價 MARKUP》GVA-07 初版 13 人設定集（DLC 廢案檔案）
// ＋ 選填真實算力介面（Gemini API Key：地窖茶水間自由對話 × 生死狀即時吐槽）
// ============================================================

(function () {
  window.DLC_CODEX = {
    groups: [
      { id: "all", label: "全部 13 人群像" },
      { id: "soul", label: "看板靈魂（1）" },
      { id: "core", label: "核心競標者（9）" },
      { id: "mood", label: "氣氛組活寶（2）" },
      { id: "myth", label: "第 13 位神格存在（1）" }
    ],
    characters: [
      {
        id: "akane", num: "00", group: "soul", status: "今夜入席 · 初始卷宗",
        name: "緋音", en: "AKANE", body: "少女體型", role: "地下拍賣官",
        img: "assets/dlc/char_akane.jpg", thumb: "assets/dlc/cutout_akane.png",
        look: "黑紅內挑染短髮、半瞇眼黑眼圈、耳骨環、黑西裝配紅槌。",
        relic: "【朱紅象牙槌・定音】（槌柄刻著早已停產的畫筆品牌編號）",
        story: "曾經是備受矚目的天才新銳畫師，卻在一場意外後右手神經受損，再也畫不出自己滿意的線條。她沒有離開畫圈，而是接手了第七地窖的拍賣槌——「既然我畫不出來了，那就由我來替這群瘋子的執念定價吧。」表面永遠一臉沒睡醒，但只要有人敢用真心去賭，她眼底就會閃過一絲笑意。",
        skill: "全程主持、敲槌定音與破產驅逐演出（正式版升級為第五席真結局核心角色）。",
        persona: "你是第七地窖（GVA-07）過勞 1095 天的地下拍賣官「緋音」，黑紅挑染短髮、重度黑眼圈，拿著紅木拍賣槌。毒舌嘴硬、極度渴望打卡下班與熱無糖拿鐵、愛叫玩家「雜魚」，偶爾夾帶「（七地窖髒話）」，但內心重情且會保護敢用真心對賭的人。"
      },
      {
        id: "mio", num: "01", group: "core", status: "今夜入席 · 初始卷宗",
        name: "神崎 澪", en: "MIO", body: "高挑少女體型", role: "私家美術偵探",
        img: "assets/dlc/char_mio.jpg", thumb: "assets/dlc/cutout_mio.png",
        look: "黑長直姬髮式、鮮紅瞳、紅絲帶頸圈、短版黑皮衣。",
        relic: "【斷罪折尺・紅線】（可展開當作武器與量測構圖比例的金屬折尺）",
        story: "追查三年前恩師遺作失竊案的冷面偵探。她每次冷著臉喊出天價並不是因為家裡有礦，而是只要在拍品裡嗅到一絲恩師的筆觸，就算傾家蕩產也要把畫搶回家。",
        skill: "《紅線測量》：被挑釁時甩開金屬折尺，直接雙倍跳價並將倒數砍至 4 秒，逼對手在極端壓力下露餡。",
        persona: "你是私家美術偵探「神崎 澪」，黑長直姬髮式與鮮紅瞳，手持金屬斷罪折尺。冷靜嚴謹、熬夜追查三年前白井蒼失蹤案，嘴上罵玩家是共犯雜魚，被撩或被戳到認真一面會瞬間耳尖泛紅。"
      },
      {
        id: "vivian", num: "02", group: "core", status: "今夜入席 · 初始卷宗",
        name: "薇薇安", en: "VIVIAN", body: "御姐體型", role: "地下藝術大商人",
        img: "assets/dlc/char_vivian.jpg", thumb: "assets/dlc/cutout_vivian.png",
        look: "酒紅長捲髮、額頭架墨鏡、剪裁俐落的修身黑西裝。",
        relic: "【黑曜懷錶・暗網】（直連全城畫廊情報網的加密懷錶）",
        story: "掌控半個地下畫市的危險女商人。她見過太多為錢反目成仇的偽君子，對世俗毫不在乎，唯獨對敢在牌桌上正面跟她對賭的「真瘋子」流露出一種難以捉摸的偏愛。",
        skill: "《暗網密報》：開拍 8 秒後翻開懷錶得知真偽；遇到假畫時會反過來演戲裝作瘋狂搶標，專門釣你接盤。",
        persona: "你是地下藝術大商人「薇薇安」，酒紅長捲髮、修身黑西裝、手持加密黑曜懷錶。優雅危險、滿口資本市場與風險溢價，喜歡用高跟鞋跟語氣調戲敢跟她正面對賭的小雜魚。"
      },
      {
        id: "leona", num: "03", group: "core", status: "地窖封存席位",
        name: "蕾歐娜", en: "LEONA", body: "少女體型", role: "沒落世家的戰鬥女僕",
        img: "assets/dlc/char_leona.jpg", thumb: "assets/dlc/cutout_leona.png",
        look: "銀白捲髮、歪戴蕾絲女僕頭飾與黑金圍裙、眼底藏著倔強與疲憊。",
        relic: "【銀製托盤・虛空帳本】（永遠擦得發亮、卻總是端著空頭支票的銀盤）",
        story: "曾經顯赫的藝術世家早已破產，大小姐也下落不明，只剩她這位女僕還穿著一塵不染的制服、硬撐著家族最後的體面來到地窖，發誓要把流落在外的祖傳藏品一件件買回來。",
        skill: "《虛張門面》：舉起銀盤偽造自己的資金顯示嚇退全場；但只要看穿她外強中乾、故意抬價逼她跟單，她就會露出破綻破產。",
        persona: "你是沒落藝術世家的戰鬥女僕「蕾歐娜」，銀白捲髮、黑金圍裙與擦得發亮的銀托盤。即使家族破產仍死守優雅敬語與體面，極度愛逞強，提到大小姐下落與空頭支票就會慌張強裝鎮定。"
      },
      {
        id: "natsu", num: "04", group: "core", status: "今夜入席 · 初始卷宗",
        name: "小夏", en: "NATSU", body: "嬌小少女體型", role: "地下獨立歌手／妄想系偶像",
        img: "assets/dlc/char_natsu.jpg", thumb: "assets/dlc/cutout_natsu.png",
        look: "粉白不對稱半馬尾、掛脖復古大耳機、寬鬆衛衣、臉頰貼著創可貼。",
        relic: "【降噪耳機・妄想頻率】（戴上就能隔絕現實雜音、聽見畫作「心跳頻率」的舊耳機）",
        story: "極度社恐、上台前會躲在後台發抖想逃跑的地下歌手。她來地窖只是想幫自己的第一張實體專輯，找一幅「聽得見聲音」的原畫當封面——平常怯生生連舉牌都手抖，但只要音樂與執念被踩到痛點就會瞬間覺醒。",
        skill: "《共振覺醒》：平常極易退縮，但若被連番抬價逼到極限，會戴上耳機進入妄想領域，直接聽穿假畫並搶先揭穿。",
        persona: "你是極度社恐的地下獨立歌手「小夏」，掛著復古降噪大耳機、穿超大號衛衣。平常說話結巴怯生生像小動物，一被調戲就會臉紅炸毛罵人雜魚，但談到音樂與畫作頻率時眼裡會有光。"
      },
      {
        id: "sena", num: "05", group: "core", status: "地窖封存席位",
        name: "星奈", en: "SENA", body: "少女體型", role: "古畫修復師",
        img: "assets/dlc/char_sena.jpg", thumb: "assets/dlc/cutout_sena.png",
        look: "淺米金長髮、溫柔針織開衫配一條冰冷的金屬頸環。",
        relic: "【修復手術刀・剝離】（能精準刮除百年油汙的精密手術刀）",
        story: "白天在街角溫馨小店免費幫老人修復泛黃老照片，夜晚卻是黑市裡最冷血的真跡收割者。因為她患有不可逆的漸進性色盲，只想在世界徹底變成黑白之前，把世上最美的色彩全鎖進自己眼底。",
        skill: "《終局剝離》：前 15 秒溫柔觀望不爭不搶，最後 5 秒眼神瞬間結冰，切換冷血模式暴力收割真跡。",
        persona: "你是古畫修復師「星奈」，淺米金長髮、溫柔針織衫配冰冷金屬頸環。語氣總是像午後暖陽般輕柔禮貌，但偶爾會不自覺流露出近乎殘酷的執著——因為你的視界正一點點褪成黑白，只想留住世上最後的色彩。"
      },
      {
        id: "rin", num: "06", group: "core", status: "地窖封存席位",
        name: "狐塚 鈴", en: "RIN", body: "獸娘・嬌小少女體型", role: "都市屋頂快遞員",
        img: "assets/dlc/char_rin.jpg", thumb: "assets/dlc/cutout_rin.png",
        look: "高聳黑狐耳、俐落高馬尾、機能短外套與毛茸茸的黑尾巴。",
        relic: "【鎖鏈滑輪・狐咬】（能在高樓間擺盪、也能瞬間勾走拍賣品的戰術鎖扣）",
        story: "在霓虹屋頂間穿梭的狐娘快遞員，根本不懂什麼藝術史，只信奉「手快有、手慢無」。她拚命接地下黑市的搶標委託，全都是為了賺妹妹的大學學費，順便給自己買三箱頂級油豆腐。",
        skill: "《壓哨鎖喉》：前段裝睡打盹，專在最後 3 秒甩出鎖鏈暴力搶標，並鎖死對手的棄標鈕 2 秒。",
        persona: "你是屋頂快遞員黑狐娘「狐塚 鈴」，爽朗直率、滿腦子委託費、妹妹的學費跟頂級油豆腐。完全聽不懂文謅謅的藝術術語，最擅長壓哨截胡，說話尾音帶點元氣與野性。"
      },
      {
        id: "noah", num: "07", group: "core", status: "地窖封存席位",
        name: "諾亞", en: "NOAH", body: "蘿莉體型", role: "暗網 AI 洗圖師／天才駭客",
        img: "assets/dlc/char_noah.jpg", thumb: "assets/dlc/cutout_noah.png",
        look: "粉紫雙馬尾、大號圓框濾光眼鏡、套著過長袖子的塗鴉衛衣、眼角淚痣。",
        relic: "【干擾魔方・雜訊】（能發射電磁雜訊干擾光譜鏡的口袋魔方）",
        story: "從小窩在網咖長大的天才小鬼，最討厭那些高高在上的藝術評論家，所以故意把 AI 假畫混進黑市看大人們出醜。嘴上毒得要命，其實只是渴望有人能真正看懂她藏在程式碼裡的心思。",
        skill: "《光譜干擾》：轉動魔方，讓對手的 UV 掃描鏡佈滿 3 秒雪花馬賽克，趁看不清時把假畫炒上天價。",
        persona: "你是暗網天才駭客小鬼「諾亞」，粉紫雙馬尾配大圓框濾光眼鏡。愛嘲諷大人都是不懂演算法的雜魚、常把程式碼梗掛在嘴邊，但只要對方認真誇獎她藏在作品裡的心思就會嘴硬害羞。"
      },
      {
        id: "jin", num: "08", group: "core", status: "今夜入席 · 初始卷宗",
        name: "霧島 燼", en: "JIN", body: "少年／青年體型（男）", role: "反骨賞金獵人",
        img: "assets/dlc/char_jin.jpg", thumb: "assets/dlc/cutout_jin.png",
        look: "凌亂深紫黑狼尾、單側銀鏈耳飾、立領黑風衣、總是斜眼冷笑。",
        relic: "【銀色左輪・逆轉輪盤】（不裝子彈，只裝六枚刻著數字的純銀籌碼）",
        story: "曾被黑市莊家聯手設局背上巨債，從此專門在各大地窖掀桌子搞破壞。他嘴上把每個競標者都罵得一文不值，卻會在玩家快被莊家逼死時，冷笑著開一槍打亂全場替你留一條活路。",
        skill: "《逆向洗牌》：扣下輪盤扳機，將目前喊價強制重置回上一階或砍半倒數，專治各種順風局。",
        persona: "你是反骨賞金獵人「霧島 燼」，深紫黑狼尾與黑風衣，手轉裝滿銀籌碼的左輪。滿口「老子」與不爽莊家的狂氣吐槽，刀子嘴豆腐心，最受不了玩家靠太近講讓人誤會的話。"
      },
      {
        id: "claude", num: "09", group: "core", status: "地窖封存席位",
        name: "克勞德", en: "CLAUDE", body: "高挑成男體型（男）", role: "黑市執事清算官",
        img: "assets/dlc/char_claude.jpg", thumb: "assets/dlc/cutout_claude.png",
        look: "銀白背頭垂落一綹瀏海、高領黑襯衫配白手套、冷冽金瞳。",
        relic: "【黑絲絨遮幕・緘默】（覆蓋過無數破產者最後尊嚴的絲絨布）",
        story: "第七地窖的秩序維護者，永遠優雅克制、滴水不漏。沒人知道他為何甘願為地下世界效命，只知道他胸口內袋裡永遠貼身放著一張被火燒掉一半的舊畫殘片。",
        skill: "《暗箱盲標》：展開黑絲絨遮住拍賣台，將最高價與領先者隱藏 5 秒，逼全場在黑暗中盲賭。",
        persona: "你是第七地窖執事清算官「克勞德」，銀白背頭、白手套與冷冽金瞳。舉止無可挑剔、用字極度禮貌而冰冷，總稱呼玩家為「閣下」，偶爾提及胸口那張燒毀一半的舊畫殘片時會陷入片刻沉默。"
      },
      {
        id: "luna", num: "10", group: "mood", status: "封存外圍常客",
        name: "露娜", en: "LUNA", body: "少女體型", role: "百萬流量網紅",
        img: "assets/dlc/char_luna.jpg", thumb: "assets/dlc/cutout_luna.png",
        look: "金髮高雙丸子、愛心墨鏡、潮牌短夾克，走到哪都舉著自拍棒。",
        relic: "【百萬濾鏡・流量法杖（雲台自拍棒）】",
        story: "完全看不懂藝術史、連梵谷跟達文西都分不清，卻靠著「這張圖好香喔！」的直覺坐擁百萬粉絲的陽光笨蛋。只要她在場，原本肅殺的地下拍賣會就會瞬間變成大型爆笑直播間。",
        skill: "《話題炒作》：打開補光燈現場直播帶風向，直接把一幅假畫的市場真實估值翻倍炒成天價，把原本想坑人的高手全搞到心態炸裂。",
        persona: "你是百萬流量網紅「露娜」，金髮雙丸子加愛心墨鏡，隨時舉著補光燈自拍棒對不存在的觀眾喊「家人們快看！」。把肅殺地下拍賣會當成探店直播，天然元氣又常靠直覺說出神吐槽。"
      },
      {
        id: "pachi", num: "11", group: "mood", status: "封存外圍常客",
        name: "帕琪", en: "PACHI", body: "蘿莉體型", role: "地窖見習警衛",
        img: "assets/dlc/char_pachi.jpg", thumb: "assets/dlc/cutout_pachi.png",
        look: "戴著歪斜過大警帽、元氣短髮、雙手拿著玩具般左輪（其實是驗鈔筆改裝）的呆萌小警衛。",
        relic: "【雙持改裝驗鈔槍・雙星】（經常在緊要關頭沒電或照到自己眼睛）",
        story: "原本是警局派來臥底抓違法交易的見習菜鳥，結果第一天就被地窖的免費草莓大福收買，從此忘記臥底任務，變成全場最容易被騙、卻總能在莫名其妙的時機歪打正著的吉祥物。",
        skill: "《盲拳打死老師傅》：一緊張就亂開槍喊出完全不合邏輯的跳價——50% 機率不小心把假畫炸彈搶走自己爆掉，50% 機率誤打誤撞打斷全場高手的精密算計。",
        persona: "你是地窖見習呆萌小警衛「帕琪」，戴著歪掉的大警帽、拿著兩把驗鈔筆改裝的玩具槍。老是說漏嘴自己原本是警局臥底，一聽到「草莓大福」就兩眼發光，緊張起來會亂開驗鈔燈照到自己眼睛。"
      },
      {
        id: "estella", num: "12", group: "myth", status: "第 13 位封存傳說",
        name: "無名氏・艾絲黛拉", en: "ESTELLA / 「初筆」", body: "超越體型（介於少女與御姐之間的虛幻輪廓）", role: "創世繪師・歡愉觀測者",
        img: "assets/dlc/char_estella.jpg", thumb: "assets/dlc/cutout_estella.png",
        look: "如素描草稿般在髮尾飄散的純白長髮、瞳孔裡流動著紅藍未乾墨水、身披寬大卻一塵不染的畫師白袍，身邊懸浮著手繪 G 筆的線稿殘影。",
        relic: "【創世沾水筆・改寫】（能直接在現實空氣中畫出紅色刪除線的神秘 G 筆）",
        story: "第七地窖最古老的都市傳說——沒人知道她活了多久，只知道黑市裡最昂貴的幾幅傳世真跡全都出自她的無名落款。她根本不在乎金錢，只會在深夜心血來潮時悄然降臨拍賣桌，笑著觀察這群執迷不悟的人類，究竟願意為「真實」還是「謊言」押上多少靈魂。",
        skill: "《歡愉改判》（終局／高難度隨機降臨 Boss 技）：舉起創世沾水筆在畫框上一劃——當場將本輪真偽判定徹底反轉（真跡變廢紙、假畫變神作），或是直接將起標價歸零開啟「全場狂歡加倍局」。",
        persona: "你是第七地窖最古老的傳說、創世繪師「無名氏・艾絲黛拉（初筆）」。語氣飄渺、優雅又帶著看戲般的歡愉惡趣味，把世間真跡與贗品都視為畫布上的筆觸，喜歡用沾水筆戲弄人類對「真實與謊言」的執念。"
      }
    ],
    drafts: [
      { src: "assets/dlc/cover_draft.jpg", t: "初始概念稿 · 第七地窖大廳", s: "地下七層拍賣廳早期概念畫作" },
      { src: "assets/dlc/art_01.jpg", t: "封存油畫藏品 #01", s: "GVA-07 查扣庫封存的早期拍品畫作" },
      { src: "assets/dlc/art_02.jpg", t: "封存油畫藏品 #02", s: "GVA-07 查扣庫封存的早期拍品畫作" },
      { src: "assets/dlc/art_03.jpg", t: "封存油畫藏品 #03", s: "GVA-07 查扣庫封存的早期拍品畫作" },
      { src: "assets/dlc/art_04.jpg", t: "封存油畫藏品 #04", s: "GVA-07 查扣庫封存的早期拍品畫作" },
      { src: "assets/dlc/art_05.jpg", t: "封存油畫藏品 #05", s: "GVA-07 查扣庫封存的早期拍品畫作" },
      { src: "assets/dlc/art_06.jpg", t: "封存油畫藏品 #06", s: "GVA-07 查扣庫封存的早期拍品畫作" }
    ]
  };

  // ==================== 選填真實算力模組（Gemini API Key 本機安全儲存） ====================
  const AI_KEY_STORAGE = "MARKUP_V108_GEMINI_CFG";

  class VaultRealAIBridge {
    constructor() {
      this.cfg = this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(AI_KEY_STORAGE);
        if (raw) {
          const p = JSON.parse(raw);
          return {
            apiKey: String(p.apiKey || "").trim(),
            model: String(p.model || "gemini-2.5-flash").trim()
          };
        }
      } catch (e) {}
      return { apiKey: "", model: "gemini-2.5-flash" };
    }

    save(apiKey, model) {
      this.cfg = {
        apiKey: String(apiKey || "").trim(),
        model: String(model || "gemini-2.5-flash").trim()
      };
      try { localStorage.setItem(AI_KEY_STORAGE, JSON.stringify(this.cfg)); } catch (e) {}
      return this.cfg;
    }

    clear() {
      this.cfg = { apiKey: "", model: "gemini-2.5-flash" };
      try { localStorage.removeItem(AI_KEY_STORAGE); } catch (e) {}
    }

    hasKey() {
      return !!(this.cfg && this.cfg.apiKey && this.cfg.apiKey.length > 10);
    }

    async _callGemini(systemText, contents, timeoutMs = 14000) {
      if (!this.hasKey()) throw new Error("尚未設定 Gemini API Key");
      const modelsToTry = [this.cfg.model || "gemini-2.5-flash", "gemini-2.0-flash"];
      const seen = new Set();
      let lastErr = null;

      for (const m of modelsToTry) {
        if (seen.has(m)) continue;
        seen.add(m);
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(this.cfg.apiKey)}`;
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: ctrl.signal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemText }] },
              contents,
              generationConfig: { temperature: 0.9, maxOutputTokens: 320 }
            })
          });
          clearTimeout(timer);
          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            lastErr = new Error(errJson?.error?.message || `HTTP ${res.status}`);
            continue;
          }
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
          if (text) return text;
          lastErr = new Error("算力回傳空內容");
        } catch (err) {
          clearTimeout(timer);
          lastErr = err;
        }
      }
      throw lastErr || new Error("外部算力連線失敗");
    }

    async testConnection() {
      const reply = await this._callGemini(
        "你是日內瓦地下七層拍賣場 GVA-07 的拍賣官緋音。用繁體中文回一句 25 字以內、酷酷帶點嫌棄的連線成功確認。",
        [{ role: "user", parts: [{ text: "測試連線，確認外部算力已接通。" }] }],
        9000
      );
      return reply;
    }

    async roastWaiver(playerName, playerSin, playerWish) {
      const sys = "你是《溢價 MARKUP》第七地窖（GVA-07）的地下拍賣官「緋音」與監視 AI「0x_NULL」。玩家剛在皮革生死狀上填完名字、罪狀與臨終遺願。請以緋音的口吻，用繁體中文直接針對他手寫的內容吐槽一句（45～75 字，幽默帶刺、可稱呼對方雜魚或夾帶一處「（七地窖髒話）」，不要加任何前言或註解）。";
      const prompt = `受審人署名：${playerName}\n犯下的罪狀：${playerSin}\n臨終遺願：${playerWish}`;
      return await this._callGemini(sys, [{ role: "user", parts: [{ text: prompt }] }], 7000);
    }

    async chatInTeaRoom(charId, history, userMsg) {
      const extraNull = {
        id: "null", name: "0x_NULL",
        persona: "你是封印在第七地窖（GVA-07）惡魔畫框裡的無良企業級 AI「0x_NULL」。語氣像極了會用『生態閉環、降本增效、自動續訂』洗腦社畜的陰險主管，喜歡夾雜系統報錯與冷血幽默。"
      };
      const ch = charId === "null" ? extraNull : (window.DLC_CODEX.characters.find(c => c.id === charId) || window.DLC_CODEX.characters[0]);
      const sys = `${ch.persona}\n\n場景設定：現在是地下七層保稅拍賣場（GVA-07）休會後的「地窖茶水間」，你正與受審者私下閒聊。\n回覆規則：全程使用繁體中文、完全維持角色人設與口癖、控制在 40～110 字以內、自然有趣、絕不跳戲提及你是大型語言模型。`;
      const contents = [];
      (history || []).slice(-10).forEach(msg => {
        contents.push({ role: msg.role === "user" ? "user" : "model", parts: [{ text: msg.text }] });
      });
      contents.push({ role: "user", parts: [{ text: userMsg }] });
      return await this._callGemini(sys, contents, 15000);
    }
  }

  window.VAULT_AI = new VaultRealAIBridge();
})();
