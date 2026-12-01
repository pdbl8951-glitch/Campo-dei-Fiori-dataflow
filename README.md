# Campo dei Fiori data map

PSSD Semester 1 project studio, Politecnico di Milano, 2026.

This is the source of the live page https://claude.ai/artifact/Bfgtop2NVPvKADdffVqb9L. The page shows where the data for each row of the team's collection plan comes from today. Every line on the map is a route that a public source confirms.

## How it works

1. **Edit.** Anyone, including an AI agent, edits `index.html` on a branch or on `main`. Edits go only in the data block, and follow the rules in [AGENTS.md](AGENTS.md).
2. **Check.** Run `node tools/check.mjs` before committing.
3. **Publish.** The page owner asks their Claude to publish the page from the repo; [CLAUDE.md](CLAUDE.md) lists the steps. The URL stays the same.

Pushing to GitHub alone does not change the live page.

## 中文說明

- **網頁原始檔**：`index.html`。
- **修改**：只能改檔案裡 `DATA START` 和 `DATA END` 之間的資料。規則寫在 `AGENTS.md`：
  - 每個方塊都要有來源。
  - 只畫有來源佐證的路線。
  - 不加假設。
- **提交前**：先跑 `node tools/check.mjs`，檢查通過才提交。
- **上線**：由頁面擁有者請自己的 Claude「從 GitHub 更新 Campo dei Fiori 頁面」，網址不變。光推到 GitHub 不會改動線上頁面。
