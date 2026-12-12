# 青島八大關 · 海濱漫遊

這是一個使用 Three.js 製作的第一人稱秋日街景。從黃海路花石樓出發，可以沿海邊走，也可以轉進樹蔭下的街道，到公主樓前看綠色山牆。四個觀景點在同一個立體場景裡。街道長度、建築位置與岸線為方便漫遊而調整，適合作為景觀體驗，不適合實地導航。

## 開啟方式

有單檔版時，直接用支援 WebGL 2 的瀏覽器開啟 `Badaguan.html`。素材都已內嵌，可以離線使用。若從原始碼啟動，建議使用 Node.js 22.12 以上版本。

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

| 操作 | 電腦 | 手機或平板 |
| --- | --- | --- |
| 走動 | W、A、S、D，按住 Shift 加速 | 左下搖桿 |
| 環視 | 滑鼠拖曳或方向鍵 | 單指滑動 |
| 變焦 | 滾輪 | 雙指縮放 |
| 前往觀景點 | 1 到 4 或點擊縮圖 | 輕觸縮圖 |
| 回到目前觀景點 | R 或 Home | 再次輕觸目前縮圖 |
| 隱藏及顯示介面 | H 或連按景觀兩下 | 連點景觀兩下 |

右上角可以選擇清晨、午後、黃昏，開關環境音，或查看操作指南。支援全螢幕的瀏覽器還會顯示全螢幕按鈕。點擊羅盤可轉向北方。環境音以 Web Audio 合成，預設靜音。系統若開啟減少動態效果，景物動畫會暫停。

## 建置與檢查

- `npm run build` 產生可部署至靜態伺服器的 `dist/`。執行時會清空先前的建置產物。
- `npm run portable` 將程式、所有材質、縮圖、字型與授權文字封裝為 `dist/Badaguan.html`。
- `npm test` 檢查沿牆移動、旋轉建築的碰撞以及海岸邊界。
- 產生單檔版後，`npm run verify` 使用 Playwright 的 Chromium 測試離線版的桌面及觸控操作。若本機尚無對應的 Chromium，可先執行 `npx playwright install chromium`。共用開發主機的瀏覽器啟動方式見 `AGENTS.md`。

## 部署至 GitHub Pages

在儲存庫的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。之後每次推送至 `master` 都會自動建置並發佈網站。若要立即部署，前往 **Actions → Deploy to GitHub Pages → Run workflow**，選擇 `master` 執行。

## 場景參考與素材

花石樓的石牆、圓塔、拱窗及頂部雉堞參考[青島市文物局的建築群照片](https://www.qingdao.gov.cn/lslm/zt/whyc/wwzl/202111/t20211129_3882608.shtml)。公主樓的立面和斜屋頂參考[青島新聞網的實景照片](https://news.qingdaonews.com/qingdao/2022-01/07/content_23039612.htm)。居庸關路的秋楓與花石樓臨海的環境參考[青島旅痕](https://news.qingdaonews.com/zonghe/2024-10/05/content_23609963.htm)。建築與植被以程式生成，縮圖取自本專案的 3D 場景。

石牆、樹皮、路面、草地、海岸礁石及屋瓦的漫反射材質使用 [Poly Haven 的 CC0 素材](https://polyhaven.com/license)。原始資產名稱對應 `src/assets/textures/` 的檔名。

| 材質 | 來源 |
| --- | --- |
| 花崗石牆與基座 | [Rustic Stone Wall](https://polyhaven.com/a/rustic_stone_wall)、[Stone Wall 05](https://polyhaven.com/a/stone_wall_05) |
| 街道與人行道 | [Stone Floor](https://polyhaven.com/a/stone_floor)、[Large Floor Tiles 02](https://polyhaven.com/a/large_floor_tiles_02) |
| 植被與海岸 | [Bark Brown 02](https://polyhaven.com/a/bark_brown_02)、[Grass Ground](https://polyhaven.com/a/grass_ground)、[Seaside Rock](https://polyhaven.com/a/seaside_rock) |
| 紅瓦 | [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02) |

標題使用 [Noto Serif TC](https://github.com/google/fonts/tree/main/ofl/notoseriftc) 的字型子集，授權見 [OFL.txt](public/OFL.txt)。Three.js 的授權見 [THREE-LICENSE.txt](public/THREE-LICENSE.txt)。
