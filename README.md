# Angular 21 + PrimeNG 21 + Tailwind v4 主題切換系統

一個完整實作 PrimeNG 官網主題切換功能的 Angular 專案範例。

![Angular](https://img.shields.io/badge/Angular-21-red?logo=angular)
![PrimeNG](https://img.shields.io/badge/PrimeNG-21-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss)

## ✨ 功能特色

- 🎨 **Preset 切換** - Aura / Lara / Nora / Material 四種框架風格
- 🌈 **Primary Color 切換** - 17 種品牌色 + Noir 黑白模式
- 🎭 **Surface Color 切換** - 8 種表面色系 (含自訂色板)
- 🌙 **深色模式** - 手動切換 Light / Dark
- ⚡ **即時預覽** - 所有切換立即生效，無需重新載入
- 📱 **響應式設計** - 使用 Tailwind CSS 語義化類別

## 🚀 快速開始

### 安裝依賴

```bash
npm install
```

### 啟動開發伺服器

```bash
npm start
```

打開瀏覽器訪問 `http://localhost:4200`

### 建置專案

```bash
npm run build
```

## 📦 技術棧

| 套件 | 版本 | 用途 |
|------|------|------|
| Angular | 21 | 前端框架 |
| PrimeNG | 21 | UI 元件庫 |
| @primeng/themes | 21 | 主題系統 |
| Tailwind CSS | v4 | 工具類 CSS |
| tailwindcss-primeui | - | PrimeNG Tailwind 整合插件 |
| PrimeIcons | - | 圖示庫 |

## 🏗️ 專案結構

```
src/
├── app/
│   ├── app.ts          # 主元件 (主題切換邏輯)
│   ├── app.html        # UI 模板
│   ├── app.css         # 元件樣式
│   ├── app.config.ts   # Angular 應用配置
│   └── app.routes.ts   # 路由配置
├── styles.css          # 全域樣式 (Tailwind 配置)
└── main.ts             # 應用程式進入點
```

## 🎨 主題 API 說明

### 完整切換 (Preset)

使用 `theme.set()` 完整重設主題：

```typescript
this.primeng.theme.set({
  preset: definePreset(Aura, { ... }),
  options: {
    darkModeSelector: '.my-app-dark',
    cssLayer: { name: 'primeng', order: '...' }
  }
});
```

### 增量更新 (Primary / Surface)

```typescript
// 更新主色
updatePreset({ semantic: { primary: newPalette } });

// 更新表面色
updateSurfacePalette({ 50: '{zinc.50}', ... });
```

### Noir 模式

Noir 使用 `{surface.xxx}` 語義變數，讓主色跟隨表面色變化：

```typescript
semantic: {
  primary: {
    50: '{surface.50}',
    // ...
    950: '{surface.950}'
  },
  colorScheme: {
    dark: {
      primary: {
        color: '{primary.50}',  // 深色模式顯示白色
        contrastColor: '{primary.950}'
      }
    }
  }
}
```

## 📖 語義化顏色

| 類別 | 說明 |
|------|------|
| `bg-primary` | 品牌主色背景 |
| `text-primary` | 品牌主色文字 |
| `bg-surface-{0-950}` | 表面色階 |
| `dark:bg-surface-*` | 深色模式表面色 |
| `text-primary-contrast` | 主色對比文字 |

## 🔧 配置說明

### styles.css

```css
@import "tailwindcss";
@import "primeicons/primeicons.css";
@plugin "tailwindcss-primeui";
@layer theme, base, primeng, components, utilities;
@custom-variant dark (&:where(.my-app-dark, .my-app-dark *));
```

### app.config.ts

```typescript
providePrimeNG({
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: '.my-app-dark',
      cssLayer: {
        name: 'primeng',
        order: 'theme, base, primeng, components, utilities'
      }
    }
  }
})
```

## 📚 延伸閱讀

- [完整安裝指南](./SETUP_GUIDE.md)
- [PrimeNG 官方文件](https://primeng.org/)
- [Tailwind CSS v4 文件](https://tailwindcss.com/)

## 📄 授權

MIT License
