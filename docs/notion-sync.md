# Notion 增量同步的設計

目標：筆記改了幾行，就只處理那幾行；沒變的頁面不抓、不寫、不花 AI。

```mermaid
flowchart TD
    A[按下同步預覽] --> B{頁面 last_edited_time 變了?}
    B -->|否| Z[略過整頁]
    B -->|是| C[讀取 blocks]
    C --> D[切成一個個單字／文法單元，各算 content_hash]
    D --> E{與資料庫比對}
    E -->|沒有這個 block| F[新增]
    E -->|hash 不同| G[更新]
    E -->|hash 相同| H[略過]
    E -->|Notion 已刪| I[列為孤兒，由使用者決定]
    F --> J[預覽畫面：使用者勾選後才寫入]
    G --> J
    I --> J
```

## 為什麼這樣設計

- **用 Notion block id 當對照鍵，不用標題。** 標題常會改（「て形」→「て形（活用）」），block id 通常不變，改名才不會變成一筆刪除加一筆新增。
- **用內容 hash 判斷有沒有變。** 標題、內文和圖片一起算；相同就不寫資料庫。
- **圖片只上傳一次。** Notion 的圖片網址會過期，所以存一份到 Supabase Storage，並記住 Notion 圖片對應到哪個網址。
- **先預覽再寫入。** 規則解析會出錯，所以新增、更新、刪除都要使用者確認；手動編輯過的內容預設不覆蓋。
- **AI 只補規則判斷不了的部分。** 分不出是分類標籤（「N2文法」）還是文法點本身（「て形」）的標題才問 AI，結果存在 `notion_heading_classifications`，同一個標題不會問第二次。

定時檢查（`.github/workflows/notion-scheduled-sync.yml`）只跑到預覽為止，發現變更時在匯入頁顯示提示，不會自己寫入。
