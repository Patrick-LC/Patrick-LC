# Patrick Lee

**Python 軟體開發｜AI 應用與自動化｜金融科技**

我把市場研究中的問題做成能重複測試的程式。從行情資料何時可用、策略何時應該停手，到一筆請求是否真的執行，每個專案都有各自的驗收方式。

## 市場研究與交易系統

| 專案 | 工程問題 | 可以直接核對的內容 |
| --- | --- | --- |
| [Kline Lab](https://github.com/Patrick-LC/Kline-Lab-Portfolio) | 估計未來波動時，複雜模型是否優於簡單基準？ | [六段歷史驗證](https://github.com/Patrick-LC/Kline-Lab-Portfolio/tree/main/test-reports)涵蓋 13,152 筆樣本。Ridge 的一小時波動預測損失較 HAR 低 12.9%。 |
| [AQL](https://github.com/Patrick-LC/AQL-Portfolio) | 如何限制 AI 權限，避免訊號重送導致重複記帳？ | [17 項歷史驗收、18 組模擬事件配對](https://github.com/Patrick-LC/AQL-Portfolio/tree/main/validation-reports)，另提供可重跑的合成範例。 |
| [ASTER-BP](https://github.com/Patrick-LC/aster-bp-bot) | 結算前收到暫停提醒後，主迴圈是否仍在送單？ | [32 項離線測試](https://github.com/Patrick-LC/aster-bp-bot/blob/main/tests/results/funding-pause.md)。三段模擬暫停期間的送單呼叫合計由 60 次降至 0 次。 |

## 市場監控與鏈上自動化

- [SpotOpportunityBot](https://github.com/Patrick-LC/Patrick-LC/tree/main/SpotOpportunityBot-Portfolio)　用 Python 比對市值、永續合約未平倉量與參考均價。合成案例涵蓋資料缺漏、來源切換與跨標的時間對齊。
- [Mint Bot](https://github.com/Patrick-LC/Patrick-LC/tree/main/Mint-Bot-Portfolio)　使用 Node.js 處理多錢包事件。公開範例展示同一筆確認重送時，如何找出仍未完成的錢包。

## 畢業研究

[以機器學習偵測以太坊龐氏合約](https://github.com/Patrick-LC/Detecting-Ponzi-Scheme-Contracts-on-Ethereum)　從交易間隔、往來地址與金額分布等 45 個特徵，比較決策樹、隨機森林、XGBoost 與神經網路。研究說明包含標籤定義及評估流程的限制。

## AI 輔助開發

我先定義預期輸出、可用資料與禁止操作，再由 AI 協助拆分模組、實作功能與草擬測試。驗收時會追查實際程式行為。例如在 ASTER-BP，我把檢查範圍從「暫停判斷是否正確」延伸到「送單函式實際被呼叫幾次」。
