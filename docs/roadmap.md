# 產品待辦（個人用）與手機部署

**產品定位：只給自己用**（`AUTH_ENABLED=false` + 固定 singleton owner）。  
不規劃多使用者、不規劃正式 Auth 產品化。完成一項就改狀態；新想法用同一格式追加。

---

## 怎麼更新

```markdown
### YYYY-MM-DD — 標題

- 狀態：pending / in_progress / done / wontfix
- 說明：…
```

---

## 範圍決策（2026-07-16）

| 決定                | 說明                                                  |
| ------------------- | ----------------------------------------------------- |
| Solo only           | 進度綁 `a0000000-…0001`，不開多帳                     |
| 不做 R4 / R8        | 個人用無 anonymous／多使用者問題                      |
| 不做 R7（產品佇列） | 例句／補充已人工清零；之後缺欄單筆手修即可 |
| 部署維持方案 A      | Vercel + Render Free + Supabase                       |

---

## 待辦清單（個人用，2026-07-16）

### 建議優先（會直接影響你每天用）

| ID  | 項目                | 狀態        | 說明                                                                        |
| --- | ------------------- | ----------- | --------------------------------------------------------------------------- |
| P1  | 手機可穩定學習      | in_progress | 冷啟動橫幅改為 sticky＋秒數；單字／文法庫慢載入提示；待 CORS＋手機再實測 |
| P2  | Notion 同步品質回報 | done        | 確認後回傳 SyncReport；Upload 顯示來源／新增／更新／略過／去重表（原 R5）    |
| P3  | 知識圖譜語意品質    | done        | 門檻 0.93；Map 信心過濾／修剪弱連線／批次重算；學習路徑不再自動 sync（原 R6） |
| P6  | 練習模式擴充        | done        | 複習卡發音補強；例句挖空四選一；AI 問答／帶提示翻譯＋`practice_dialogues`   |

### 暫擱置

| ID  | 項目       | 狀態    | 說明                                                       |
| --- | ---------- | ------- | ---------------------------------------------------------- |
| P6b | 配對翻牌遊戲 | deferred | Play Hub／配對翻牌暫擱置，優先練習模式                       |

### 已完成

| ID  | 項目               | 狀態 | 說明                                                   |
| --- | ------------------ | ---- | ------------------------------------------------------ |
| R1  | JLPT 分級補齊      | done | Upload「JLPT」preview → apply                          |
| R2  | 單字例句／補充覆蓋 | done | 老師視角 gap-fill；primary defs 缺欄 = 0        |
| R3  | 文法複習／測驗     | done | 文法閃卡 SRS + 文法四選一                              |
| P4  | 匯出／備份         | done | 匯入頁「備份資料」下載全部資料表的 JSON（原 R10）      |
| P5  | 冷啟動體感         | done | Render 喚醒提示、連線重試與錯誤提示                    |
| F1  | 複習動機輕量包     | done | streak／每日 20 張目標、四檔評分、錯題回 SRS           |
| F2  | 日文發音           | done | Web Speech `ja-JP`；單字／文法詳情與複習卡可播放       |
| UX1 | 庫頁先顯示列表     | done | 進單字／文法庫不再自動開第一筆；deep-link 仍可直達詳情 |

### 明確不做（個人用）

| ID  | 項目                 | 狀態    | 說明                        |
| --- | -------------------- | ------- | --------------------------- |
| R4  | SRS 綁定登入帳號     | wontfix | Solo owner 已夠穩定         |
| R7  | 批次 AI 補缺產品佇列 | wontfix | 資料已滿；不另做一鍵佇列 UI |
| R8  | Auth／多使用者       | wontfix | 不對外給別人各自帳號        |

---

## 已具備（對照用，勿當待辦）

- 單字庫／單字卡、文法中心、單字／文法四選一、挖空、翻譯測驗、AI 練習、唱歌學文法、Dashboard
- 單字＋文法閃卡 SRS（SM-2）、考試分寫入 `exam_attempts`
- Notion／CSV／文字匯入、JLPT unknown 批次、知識圖譜
- 單字／文法手修與 AI 草稿 → 確認小視窗才寫入
- List API 輕量化；Gemini 多 key failover
- Solo：`AUTH_ENABLED=false` + singleton owner，整站用一組密碼登入

---

## 手機上使用要怎麼做？

目標：**用手機瀏覽器打開就能學**（必要時「加到主畫面」），不做原生 App。

```text
手機 Safari/Chrome
    → HTTPS 前端（Vercel）
    → HTTPS 後端 API（Render Free）
    → Supabase + Gemini（後端）
```

| 層     | 建議             | 說明           |
| ------ | ---------------- | -------------- |
| 資料庫 | **Supabase**     | 已在雲端       |
| 後端   | **Render Free**  | 會休眠＋冷啟動 |
| 前端   | **Vercel**       | 靜態站         |
| 體驗   | 響應式；PWA 可選 | 免上架         |

### 手機可用檢查清單（歸入 P1）

- [x] 前端指向**公開**後端 URL（`VITE_API_BASE` → Render）
- [ ] 後端 CORS 允許 `https://jp-learning-two.vercel.app`（Render 後台確認）
- [x] 全站 **HTTPS**（Vercel + Render）
- [ ] 單字卡／測驗在窄螢幕可點、可滑（手機實測）
- [ ] （選）PWA：`manifest` + service worker

### 不建議做

- App Store／Play 上架
- 自架 Postgres 取代 Supabase
- Kubernetes／重型多租戶

---

## 建議下一步順序（個人用）

1. **P1** — 手機開得出、學得了（部署核對 + 小螢幕摩擦）
2. 在 Supabase 執行還沒跑過的 migration，最新的是 `025_close_open_policies.sql`（關掉開放給所有人的 RLS 規則）

細節部署步驟見 **[docs/deploy-a.md](deploy-a.md)**。

### 部署決策紀錄

- **2026-07-11** — 方案 A（託管拆分）；暫緩 VPS + Docker Compose。
- **2026-07-12** — 後端以 **Render Free** 為主；備 `backend/Dockerfile`、`render.yaml`。
- **2026-07-16** — 產品範圍改為**個人用 only**；砍 R4／R7／R8，待辦改編號 P1–P5。
