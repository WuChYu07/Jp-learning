# 種子資料

`curated/` 放兩份逐筆檢查過的 CSV，用來建立一個有內容的資料庫，也是「匯入 → CSV」頁的格式範例。

```powershell
cd backend
python scripts/load_curated.py
```

重複執行是安全的：已存在的單字、文法會略過。

## vocabulary.csv（415 筆）

| 欄位 | 說明 |
|------|------|
| `kanji` | 單字寫法；只有假名的字填假名 |
| `kana` | 讀音 |
| `meaning` | 中文意思 |
| `part_of_speech` | `noun`、`verb`、`i_adjective`、`na_adjective`、`adverb`、`particle`、`counter`、`expression`、`other` |
| `jlpt_level` | `N5`–`N1` 或 `unknown` |
| `example_sentence`、`example_reading`、`example_chinese` | 例句，可留空 |
| `entry_id`、`tags`、`enriched_by`、`confidence` | 轉檔時留下的紀錄，載入時不使用 |

## grammar.csv（100 筆）

| 欄位 | 說明 |
|------|------|
| `grammar_point` | 句型 |
| `semantic_concept`、`meaning_zh` | 用途與中文意思 |
| `connection_rule` | 接續規則 |
| `example_japanese`、`example_reading`、`example_chinese` | 例句，可留空 |
| `jlpt_level` | `N5`–`N1` 或 `unknown` |

這兩份最初由 PDF 筆記轉出，轉檔程式已封存在 `archive/curriculum-pipeline/`，App 本身用不到。
