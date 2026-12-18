# FinTech 學院｜金融科技教學知識庫

以 **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase** 打造的動態金融科技教學知識庫與後台 CMS，已串接 GitHub 自動部署至 **Vercel**。

---

## 雲端資源總覽

- **正式網站前台**：https://fintech-docs-two.vercel.app
- **正式網站後台 CMS**：https://fintech-docs-two.vercel.app/admin
- **GitHub 程式碼倉庫**：https://github.com/acechan0626/fintech-docs
- **Supabase 專案（`fintech-docs` · 東京 `ap-northeast-1`）**：https://supabase.com/dashboard/project/vlfqoaktoskhqiduamgt

---

## 已完成項目（Done）

### 1. 雲端資料庫與檔案空間（Supabase）
- [x] 建立 Supabase 免費雲端專案 `fintech-docs`（區域：`ap-northeast-1`）。
- [x] 建立資料表與索引：`categories`（分類）、`lessons`（講義文章，含 `draft`/`published` 狀態）、`quizzes`（隨堂選擇題與解析），完整 SQL 見 [`supabase/schema.sql`](./supabase/schema.sql)。
- [x] 設定 `updated_at` 自動更新 Trigger。
- [x] 啟用所有資料表的 RLS（Row-Level Security）公開唯讀政策（前台僅可讀取已發布講義與對應測驗）。
- [x] 建立公開 Storage Bucket `lesson-images`（上限 5MB，支援 PNG/JPG/WEBP/GIF/SVG）。
- [x] 寫入金融科技初始範例內容：3 大分類、4 篇已發布講義、1 篇草稿範例、5 題隨堂測驗。

### 2. 前台閱讀體驗（現代技術文件風）
- [x] 首頁總覽（`src/app/page.tsx`）：Hero 區塊、課程統計、分類卡片與講義入口。
- [x] 三欄式講義閱讀頁（`src/app/docs/[slug]/page.tsx`）：
  - 左側：兩層可折疊分類與講義目錄（支援手機版側滑選單）。
  - 中間：Markdown 渲染、程式碼語法高亮（Highlight.js）與**一鍵複製程式碼**按鈕。
  - 右側：頁內大綱（TOC）與捲動自動高亮（Scroll-spy）。
  - 底部：上下篇導覽。
- [x] 全站即時搜尋（`Ctrl+K` / `Cmd+K`）：搜尋講義標題、摘要、分類與內文，支援鍵盤上下鍵操作。
- [x] 免登入個人互動（`localStorage`）：講義收藏清單、隨堂測驗即時作答、計分、詳解與重做功能。
- [x] 支援深色 / 淺色主題切換。

### 3. 後台管理系統 CMS（`/admin`）
- [x] 單一管理員密碼登入保護（`/admin/login`）：以 `ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET` 簽章 `HttpOnly Cookie`。
- [x] 分類管理（`/admin`）：新增分類、排序權重與刪除。
- [x] 講義管理（`/admin`）：依分類/狀態篩選、快速建立新講義、草稿/發布一鍵切換、刪除。
- [x] 左右分割 Markdown 編輯器（`/admin/lessons/[id]`）：
  - 左側編輯（附快速插入標題、程式碼區塊、表格工具列）、右側即時渲染預覽。
  - 支援圖片直接上傳至 Supabase Storage `lesson-images` 並自動插入 Markdown 語法。
  - 內建隨堂測驗題庫編輯器（新增/編輯/刪除題目、指定正解與解析）。
- [x] 所有後台寫入 API 均會自動觸發 Next.js `revalidatePath`，讓 Vercel 前台即時更新。

### 4. 部署與自動化
- [x] 本機通過 `npm run typecheck` 與 `npm run build` 驗證。
- [x] 專案推送至 GitHub（`main` 分支），並透過 `.gitignore` 排除 `.env*.local` 與 `node_modules`。
- [x] 建立 Vercel 專案並綁定 GitHub `main` 分支自動部署（Production 狀態 `READY`）。
- [x] 已在 Vercel 設定 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`、`ADMIN_PASSWORD`、`ADMIN_SESSION_SECRET`。

---

## 未完成 / 待辦項目（To-Do）

### 高優先（上線必補設定）
- [ ] **補上 `SUPABASE_SERVICE_ROLE_KEY` 啟用後台寫入與圖片上傳**
  1. 前往 [Supabase API 設定頁](https://supabase.com/dashboard/project/vlfqoaktoskhqiduamgt/settings/api) 複製 `service_role`（或 Secret）金鑰。
  2. 前往 Vercel 專案 → **Settings → Environment Variables** 新增 `SUPABASE_SERVICE_ROLE_KEY`。
  3. 到 Vercel **Deployments** 點選最新一筆執行 **Redeploy**。
- [ ] **修改正式後台登入密碼**
  - 在 Vercel Environment Variables 將 `ADMIN_PASSWORD` 由預設值 `fintech-admin` 改為你的正式強密碼，並重新部署。
- [ ] **補完草稿講義並開始撰寫正式教材**
  - 登入 `/admin` 將範例草稿「均線交叉策略回測實戰（草稿範例）」補齊內容後切換為「已發布」，或新增你自己的金融科技課程。

### 中長期可選擴充（二期規劃）
- [ ] **數學公式與流程圖支援**：導入 `remark-math` + `rehype-katex`（金融定價公式、Black-Scholes 等）與 Mermaid 流程圖（金流清算架構圖）。
- [ ] **分類編輯與拖拉排序**：目前後台支援建立分類時指定排序數字，後續可加上分類名稱編輯與拖拉調整順序。
- [ ] **文章編輯器強化**：加入自動草稿備份、Ctrl+S 快捷鍵儲存、刪除已上傳未使用圖片的管理介面。
- [ ] **學生會員登入（選配）**：若未來需要跨裝置同步收藏與測驗進度，可接 Supabase Auth（Google / Email 登入）並新增 `user_bookmarks` 與 `user_quiz_attempts` 資料表。
- [ ] **自訂網域與 SEO**：在 Vercel 綁定專屬網域，並為每篇 `/docs/[slug]` 加上動態 `generateMetadata` 與 Open Graph 預覽圖。

---

## 下次換電腦接續開發指南

若只修改教材內容，**不需任何開發環境**，直接打開 https://fintech-docs-two.vercel.app/admin 登入即可。

若要修改網站程式碼：

```powershell
# 1. 下載專案
git clone https://github.com/acechan0626/fintech-docs.git
cd fintech-docs

# 2. 安裝相依套件
npm install

# 3. 建立本機環境變數檔（複製 .env.example 改名為 .env.local 並填入對應金鑰）
Copy-Item .env.example .env.local

# 4. 啟動本機開發伺服器（http://localhost:3000）
npm run dev
```

修改完成後執行 `git add .`、`git commit -m "說明"`、`git push`，Vercel 就會自動重新建置並更新正式網站。
