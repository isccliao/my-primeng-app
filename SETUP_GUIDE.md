# Angular 21 + PrimeNG 21 + Tailwind v4 安裝與設定指南

本指南將引導您從零開始建立一個整合了 Angular 21、PrimeNG 21 與 Tailwind CSS v4 的開發環境，並實現**與 PrimeNG 官網相同的主題切換功能**。

## 目錄
- [1. 建立 Angular 21 專案](#1-建立-angular-21-專案)
- [2. 安裝 Tailwind CSS v4](#2-安裝-tailwind-css-v4)
- [3. 配置 PostCSS](#3-配置-postcss)
- [4. 安裝 PrimeNG 21](#4-安裝-primeng-21)
- [5. 配置全域樣式](#5-配置全域樣式)
- [6. 配置 Angular 應用程式](#6-配置-angular-應用程式)
- [7. 實作主題切換系統](#7-實作主題切換系統)
- [8. 建立 UI 模板](#8-建立-ui-模板)
- [9. 執行專案](#9-執行專案)
- [附錄 A：語義化顏色說明](#附錄-a語義化顏色-semantic-colors)
- [附錄 B：官網主題切換原理](#附錄-b官網的多顏色切換效果是如何實現的)
- [附錄 C：SSR 設定](#附錄-c關於-ssr-server-side-rendering)

## 1. 建立 Angular 21 專案

> [!IMPORTANT]
> **安裝順序非常重要**：Tailwind v4 的 PostCSS 配置（步驟 2 & 3）必須在 PrimeNG 整合之前完成。如果跳過 Tailwind 的基礎設定，PrimeNG 的 Tailwind 插件將無法運作，導致樣式失效。

首先，使用 Angular CLI 建立一個新的專案。

```bash
ng new my-primeng-app --style css --routing --ssr false
cd my-primeng-app
```

## 2. 安裝 Tailwind CSS v4

Tailwind CSS v4 採用了全新的引擎，在 Angular 中建議透過 PostCSS 進行整合。

```bash
npm install tailwindcss @tailwindcss/postcss postcss --save-dev
```

## 3. 配置 PostCSS

在專案根目錄（與 `package.json` 同層）建立 `.postcssrc.json` 檔案，讓 Angular 的編譯器能夠識別並處理 Tailwind v4。

**檔案：`.postcssrc.json`**
```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

## 4. 安裝 PrimeNG 21

安裝 PrimeNG 核心套件、主題套件、圖示套件以及專為 Tailwind v4 設計的 PrimeUI 插件。

```bash
npm install primeng @primeng/themes primeicons tailwindcss-primeui
```

## 5. 配置全域樣式

在 `src/styles.css` 中引入 Tailwind v4、PrimeIcons 與 PrimeUI 的樣式。Tailwind v4 不再需要 `tailwind.config.js`，所有的配置都可以直接在 CSS 中完成。

**檔案：`src/styles.css`**
```css
/* 引入 Tailwind CSS v4 */
@import "tailwindcss";

/* 引入 PrimeIcons */
@import "primeicons/primeicons.css";

/* 引入 PrimeNG 的 Tailwind 插件 */
@plugin "tailwindcss-primeui";

/* 定義主題與 CSS Layer 順序，確保 Tailwind 優先級 */
@layer theme, base, primeng, components, utilities;

/* 定義暗色模式變體 */
@custom-variant dark (&:where(.my-app-dark, .my-app-dark *));
```

## 6. 配置 Angular 應用程式

在 `src/app/app.config.ts` 中初始化 PrimeNG，並設定 `cssLayer` 以確保樣式不會衝突。

**檔案：`src/app/app.config.ts`**
```typescript
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAnimationsAsync(),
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
  ]
};
```

## 7. 實作主題切換系統

這是本指南的核心部分，實作與 PrimeNG 官網相同的主題切換功能，包含：
- **Preset 切換**：Aura / Lara / Nora / Material
- **Primary 主色切換**：17 種顏色 + Noir 黑白模式
- **Surface 表面色切換**：8 種表面色系
- **深色模式**：手動切換 Light / Dark

**檔案：`src/app/app.ts`**
```typescript
import { Component, signal, inject, computed, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { PrimeNG } from 'primeng/config';
import { definePreset, updatePreset, updateSurfacePalette } from '@primeng/themes';
import Aura from '@primeng/themes/aura';
import Lara from '@primeng/themes/lara';
import Nora from '@primeng/themes/nora';
import Material from '@primeng/themes/material';

// 色板類型定義
interface ColorPalette {
  50?: string;
  100?: string;
  200?: string;
  300?: string;
  400?: string;
  500?: string;
  600?: string;
  700?: string;
  800?: string;
  900?: string;
  950?: string;
  [key: string]: string | undefined;
}

interface SurfacePalette extends ColorPalette {
  0?: string;
}

interface PrimaryColor {
  name: string;
  palette: ColorPalette;
}

// 建立 presets 物件，用來動態取得 preset 的 primitive 色板
const presets = {
  Aura,
  Lara,
  Nora,
  Material
} as const;

type PresetName = keyof typeof presets;

@Component({
  selector: 'app-root',
  imports: [FormsModule, Button, InputTextModule, ToggleSwitchModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private primeng = inject(PrimeNG);
  private document = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);
  
  protected isDark = signal(false);
  protected currentTheme = signal('Aura');
  protected currentPrimary = signal('emerald');
  protected currentSurface = signal('zinc');
  protected toggleValue = signal(true);
  protected readonly presetNames: PresetName[] = ['Aura', 'Lara', 'Nora', 'Material'];

  // Surface 色系定義 (8 種)
  protected surfaces: { name: string; palette: SurfacePalette }[] = [
    { name: 'slate', palette: {} },
    { name: 'gray', palette: {} },
    { name: 'zinc', palette: {} },
    { name: 'neutral', palette: {} },
    { name: 'stone', palette: {} },
    { 
      name: 'soho', 
      palette: {
        0: '#ffffff',
        50: '#ececec',
        100: '#dedfdf',
        200: '#c4c4c6',
        300: '#adaeb0',
        400: '#97979b',
        500: '#7f8084',
        600: '#6a6b70',
        700: '#55565b',
        800: '#3f4046',
        900: '#2c2c34',
        950: '#16161d'
      }
    },
    { 
      name: 'viva', 
      palette: {
        0: '#ffffff',
        50: '#f3f3f3',
        100: '#e7e7e8',
        200: '#cfd0d0',
        300: '#b7b8b9',
        400: '#9fa1a1',
        500: '#87898a',
        600: '#6e7173',
        700: '#565a5b',
        800: '#3e4244',
        900: '#262b2c',
        950: '#0e1315'
      }
    },
    { 
      name: 'ocean', 
      palette: {
        0: '#ffffff',
        50: '#fbfcfc',
        100: '#F7F9F8',
        200: '#EFF3F2',
        300: '#DADEDD',
        400: '#B1B7B6',
        500: '#828787',
        600: '#5F7274',
        700: '#415B61',
        800: '#29444E',
        900: '#183240',
        950: '#0c1920'
      }
    }
  ];

  // primaryColors 動態從 preset 的 primitive 取得色板
  protected primaryColors = computed((): PrimaryColor[] => {
    const preset = presets[this.currentTheme() as PresetName];
    const presetPalette = (preset.primitive ?? {}) as Record<string, ColorPalette>;
    const colorNames = ['emerald', 'green', 'lime', 'orange', 'amber', 'yellow', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
    
    // noir 放第一個，palette 為空 (特殊處理)
    const palettes: PrimaryColor[] = [{ name: 'noir', palette: {} }];
    
    colorNames.forEach((color) => {
      palettes.push({
        name: color,
        palette: presetPalette[color] ?? {}
      });
    });
    
    return palettes;
  });

  // 顯示用的主色圓形顏色
  protected primaryDisplayColors: Record<string, string> = {
    noir: '#000000',
    emerald: '#10b981',
    green: '#22c55e',
    lime: '#84cc16',
    orange: '#f97316',
    amber: '#f59e0b',
    yellow: '#eab308',
    teal: '#14b8a6',
    cyan: '#06b6d4',
    sky: '#0ea5e9',
    blue: '#3b82f6',
    indigo: '#6366f1',
    violet: '#8b5cf6',
    purple: '#a855f7',
    fuchsia: '#d946ef',
    pink: '#ec4899',
    rose: '#f43f5e'
  };

  // 顯示用的表面色圓形顏色
  protected surfaceColors: Record<string, string> = {
    slate: '#64748b',
    gray: '#6b7280',
    zinc: '#71717a',
    neutral: '#737373',
    stone: '#78716c',
    soho: '#7f8084',
    viva: '#87898a',
    ocean: '#828787'
  };

  constructor() {
    this.initTheme();
  }

  // 初始化主題配置
  private initTheme(): void {
    const preset = presets[this.currentTheme() as PresetName];
    const surfacePalette = this.getSurfacePalette();

    this.primeng.theme.set({
      preset: definePreset(preset, {
        semantic: {
          primary: this.getPresetExt().semantic.primary,
          colorScheme: {
            light: {
              ...this.getPresetExt().semantic.colorScheme?.light,
              surface: surfacePalette
            },
            dark: {
              ...this.getPresetExt().semantic.colorScheme?.dark,
              surface: surfacePalette
            }
          }
        }
      }),
      options: {
        darkModeSelector: '.my-app-dark',
        cssLayer: {
          name: 'primeng',
          order: 'theme, base, primeng, components, utilities'
        }
      }
    });
  }

  // 切換深色模式
  toggleDarkMode(): void {
    this.isDark.update(dark => !dark);
    if (isPlatformBrowser(this.platformId)) {
      this.document.documentElement.classList.toggle('my-app-dark');
    }
  }

  // 切換 Preset (Aura/Lara/Nora/Material)
  changeTheme(presetName: string): void {
    if (!(presetName in presets)) return;
    const name = presetName as PresetName;
    if (this.currentTheme() === name) return;
    this.currentTheme.set(name);
    
    // Material preset 需要特殊處理 (ripple 效果)
    if (isPlatformBrowser(this.platformId)) {
      if (name === 'Material') {
        this.document.body.classList.add('material');
        this.primeng.ripple.set(true);
      } else {
        this.document.body.classList.remove('material');
        this.primeng.ripple.set(false);
      }
    }
    
    // 使用 theme.set() 完整重設主題
    const preset = presets[name];
    const surfacePalette = this.getSurfacePalette();
    
    this.primeng.theme.set({
      preset: definePreset(preset, {
        semantic: {
          primary: this.getPresetExt().semantic.primary,
          colorScheme: {
            light: {
              ...this.getPresetExt().semantic.colorScheme?.light,
              surface: surfacePalette
            },
            dark: {
              ...this.getPresetExt().semantic.colorScheme?.dark,
              surface: surfacePalette
            }
          }
        }
      }),
      options: {
        darkModeSelector: '.my-app-dark',
        cssLayer: {
          name: 'primeng',
          order: 'theme, base, primeng, components, utilities'
        }
      }
    });
  }

  // 切換主色 (使用 updatePreset 增量更新)
  changePrimary(name: string): void {
    if (this.currentPrimary() === name) return;
    this.currentPrimary.set(name);
    updatePreset(this.getPresetExt());
  }

  // 切換表面色 (使用 updateSurfacePalette 增量更新)
  changeSurface(name: string): void {
    if (this.currentSurface() === name) return;
    this.currentSurface.set(name);
    updateSurfacePalette(this.getSurfacePalette());
  }

  // 取得表面色色板
  private getSurfacePalette(): SurfacePalette {
    const surfaceName = this.currentSurface();
    const surface = this.surfaces.find(s => s.name === surfaceName);
    
    // soho, viva, ocean 有自訂色板
    if (surface && Object.keys(surface.palette).length > 0) {
      return surface.palette;
    }
    
    // 其他使用 PrimeNG 內建語義變數
    return {
      0: '#ffffff',
      50: `{${surfaceName}.50}`,
      100: `{${surfaceName}.100}`,
      200: `{${surfaceName}.200}`,
      300: `{${surfaceName}.300}`,
      400: `{${surfaceName}.400}`,
      500: `{${surfaceName}.500}`,
      600: `{${surfaceName}.600}`,
      700: `{${surfaceName}.700}`,
      800: `{${surfaceName}.800}`,
      900: `{${surfaceName}.900}`,
      950: `{${surfaceName}.950}`
    };
  }

  // 根據目前選擇的主色和 Preset 產生正確的配置
  private getPresetExt() {
    const colorName = this.currentPrimary();
    const color = this.primaryColors().find(c => c.name === colorName);
    const preset = this.currentTheme();

    // Noir 模式 - 使用 {surface.xxx} 讓主色跟隨表面色變化
    if (colorName === 'noir') {
      return {
        semantic: {
          primary: {
            50: '{surface.50}',
            100: '{surface.100}',
            200: '{surface.200}',
            300: '{surface.300}',
            400: '{surface.400}',
            500: '{surface.500}',
            600: '{surface.600}',
            700: '{surface.700}',
            800: '{surface.800}',
            900: '{surface.900}',
            950: '{surface.950}'
          },
          colorScheme: {
            light: {
              primary: {
                color: '{primary.950}',
                contrastColor: '#ffffff',
                hoverColor: '{primary.800}',
                activeColor: '{primary.700}'
              },
              highlight: {
                background: '{primary.950}',
                focusBackground: '{primary.700}',
                color: '#ffffff',
                focusColor: '#ffffff'
              }
            },
            dark: {
              primary: {
                color: '{primary.50}',
                contrastColor: '{primary.950}',
                hoverColor: '{primary.200}',
                activeColor: '{primary.300}'
              },
              highlight: {
                background: '{primary.50}',
                focusBackground: '{primary.300}',
                color: '{primary.950}',
                focusColor: '{primary.950}'
              }
            }
          }
        }
      };
    }

    // Nora preset 使用不同的 colorScheme 配置 (600/500)
    if (preset === 'Nora') {
      return {
        semantic: {
          primary: color?.palette,
          colorScheme: {
            light: {
              primary: {
                color: '{primary.600}',
                contrastColor: '#ffffff',
                hoverColor: '{primary.700}',
                activeColor: '{primary.800}'
              },
              highlight: {
                background: '{primary.600}',
                focusBackground: '{primary.700}',
                color: '#ffffff',
                focusColor: '#ffffff'
              }
            },
            dark: {
              primary: {
                color: '{primary.500}',
                contrastColor: '{surface.900}',
                hoverColor: '{primary.400}',
                activeColor: '{primary.300}'
              },
              highlight: {
                background: '{primary.500}',
                focusBackground: '{primary.400}',
                color: '{surface.900}',
                focusColor: '{surface.900}'
              }
            }
          }
        }
      };
    }

    // Material preset 使用不同的 colorScheme 配置 (500/400)
    if (preset === 'Material') {
      return {
        semantic: {
          primary: color?.palette,
          colorScheme: {
            light: {
              primary: {
                color: '{primary.500}',
                contrastColor: '#ffffff',
                hoverColor: '{primary.400}',
                activeColor: '{primary.300}'
              },
              highlight: {
                background: '{primary.50}',
                focusBackground: '{primary.100}',
                color: '{primary.700}',
                focusColor: '{primary.800}'
              }
            },
            dark: {
              primary: {
                color: '{primary.400}',
                contrastColor: '{surface.900}',
                hoverColor: '{primary.300}',
                activeColor: '{primary.200}'
              },
              highlight: {
                background: 'color-mix(in srgb, {primary.400}, transparent 84%)',
                focusBackground: 'color-mix(in srgb, {primary.400}, transparent 76%)',
                color: 'rgba(255,255,255,.87)',
                focusColor: 'rgba(255,255,255,.87)'
              }
            }
          }
        }
      };
    }

    // Aura / Lara 使用 preset 預設值
    return {
      semantic: {
        primary: color?.palette,
        colorScheme: {}
      }
    };
  }
}
```

## 8. 建立 UI 模板

建立一個展示主題切換功能的 UI 介面。

**檔案：`src/app/app.html`**
```html
<div class="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 p-4 transition-colors duration-500">
  
  <!-- 頂部裝飾條 -->
  <div class="fixed top-0 left-0 w-full h-1.5 bg-primary z-50 shadow-sm transition-colors duration-500"></div>
  
  <!-- 主卡片 -->
  <div class="relative w-full max-w-xl bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl shadow-2xl rounded-3xl border border-white/20 dark:border-surface-700/30 overflow-hidden">
    
    <div class="p-8">
      <!-- 標題區域 -->
      <div class="flex justify-between items-start mb-10">
        <div>
          <h1 class="text-3xl font-black text-surface-900 dark:text-surface-0 tracking-tighter mb-1">
            設計 <span class="text-primary">系統</span>
          </h1>
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-widest border border-primary/20">
              v21.0.0
            </span>
            <span class="text-[10px] text-surface-400 font-medium uppercase tracking-widest">
              {{ currentTheme() }} · {{ currentPrimary() }}
            </span>
          </div>
        </div>
        
        <!-- 深色模式切換 -->
        <button 
          (click)="toggleDarkMode()"
          class="group relative w-12 h-12 flex items-center justify-center rounded-2xl bg-surface-100 dark:bg-surface-800 hover:bg-primary/10 dark:hover:bg-primary/20 transition-all duration-300 shadow-inner overflow-hidden"
        >
          <div class="relative w-6 h-6 transition-transform duration-500" [class.rotate-[360deg]]="isDark()">
            @if (isDark()) {
              <i class="pi pi-sun text-xl text-amber-400 absolute inset-0 flex items-center justify-center"></i>
            } @else {
              <i class="pi pi-moon text-xl text-indigo-600 absolute inset-0 flex items-center justify-center"></i>
            }
          </div>
        </button>
      </div>

      <!-- 區塊 1: 框架風格 (Preset) -->
      <div class="mb-8">
        <div class="flex items-center gap-2 mb-4">
          <div class="w-1 h-4 bg-primary rounded-full"></div>
          <label class="text-xs font-bold text-surface-500 uppercase tracking-widest">1. 選擇框架風格 (Preset)</label>
        </div>
        <div class="grid grid-cols-4 gap-2">
          @for (t of presetNames; track t) {
            <p-button 
              (click)="changeTheme(t)"
              [label]="t"
              [severity]="currentTheme() === t ? undefined : 'secondary'"
              [outlined]="currentTheme() !== t"
              size="small"
              styleClass="w-full justify-center"
            />
          }
        </div>
      </div>

      <!-- 區塊 2: 品牌主色 (Primary Color) -->
      <div class="mb-6">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-1 h-4 bg-primary rounded-full"></div>
          <label class="text-[10px] font-bold text-surface-500 uppercase tracking-widest">2. 品牌識別色 (Primary Color)</label>
        </div>
        <div class="grid grid-cols-9 gap-2 p-3 bg-surface-50 dark:bg-surface-800/50 rounded-2xl border border-surface-200/50 dark:border-surface-700/50">
          @for (color of primaryColors(); track color.name) {
            <button 
              (click)="changePrimary(color.name)"
              [style.background-color]="color.name === 'noir' ? (isDark() ? '#ffffff' : '#000000') : primaryDisplayColors[color.name]"
              [class.ring-2]="currentPrimary() === color.name"
              class="w-full aspect-square rounded-full cursor-pointer hover:scale-110 transition-all duration-300 ring-primary/30 shadow-sm border border-white dark:border-surface-900 flex items-center justify-center"
              [title]="color.name">
              @if (currentPrimary() === color.name) {
                <i class="pi pi-check text-[8px]" 
                   [style.color]="color.name === 'noir' ? (isDark() ? '#000000' : '#ffffff') : 'white'"></i>
              }
            </button>
          }
        </div>
      </div>

      <!-- 區塊 3: 表面色系 (Surface Color) -->
      <div class="mb-8">
        <div class="flex items-center gap-2 mb-3">
          <div class="w-1 h-4 bg-primary rounded-full"></div>
          <label class="text-[10px] font-bold text-surface-500 uppercase tracking-widest">3. 表面色系 (Surface Color)</label>
        </div>
        <div class="grid grid-cols-4 gap-2 p-3 bg-surface-50 dark:bg-surface-800/50 rounded-2xl border border-surface-200/50 dark:border-surface-700/50">
          @for (s of surfaces; track s.name) {
            <button 
              (click)="changeSurface(s.name)"
              class="group flex items-center justify-center gap-1.5 py-1.5 rounded-lg border transition-all duration-300"
              [class]="currentSurface() === s.name 
                ? 'bg-surface-900 dark:bg-surface-0 text-surface-0 dark:text-surface-900 border-transparent shadow-sm' 
                : 'bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400 border-surface-200 dark:border-surface-700 hover:border-primary'">
              <div class="w-2.5 h-2.5 rounded-full" [style.background-color]="surfaceColors[s.name]"></div>
              <span class="text-[10px] font-semibold capitalize">{{ s.name }}</span>
            </button>
          }
        </div>
      </div>

      <!-- 區塊 4: 組件預覽 -->
      <div class="space-y-4">
        <div class="flex items-center gap-2 mb-2">
          <div class="w-1 h-4 bg-primary rounded-full"></div>
          <label class="text-xs font-bold text-surface-500 uppercase tracking-widest">4. 組件預覽</label>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <p-button label="Primary" icon="pi pi-check" styleClass="w-full" />
          <p-button label="Secondary" icon="pi pi-times" severity="secondary" styleClass="w-full" />
        </div>
        
        <div class="flex items-center gap-4 p-3 bg-surface-100 dark:bg-surface-800 rounded-xl">
          <input pInputText placeholder="輸入文字..." class="flex-1" />
          <p-toggleSwitch [(ngModel)]="toggleValue" />
        </div>
        
        <div class="grid grid-cols-3 gap-2">
          <p-button label="Success" severity="success" size="small" styleClass="w-full" />
          <p-button label="Warning" severity="warn" size="small" styleClass="w-full" />
          <p-button label="Danger" severity="danger" size="small" styleClass="w-full" />
        </div>
      </div>
    </div>

    <!-- 頁尾 -->
    <div class="px-8 py-4 bg-surface-100/50 dark:bg-surface-800/50 border-t border-surface-200/50 dark:border-surface-700/30">
      <div class="flex justify-between items-center text-[10px] text-surface-400">
        <span>Angular 21 + PrimeNG 21 + Tailwind v4</span>
        <span class="uppercase tracking-widest">主題系統展示</span>
      </div>
    </div>
  </div>
</div>
```

## 9. 執行專案

啟動開發伺服器：

```bash
npm start
```

打開瀏覽器訪問 `http://localhost:4200`，您應該會看到一個完整的主題切換系統。

---

## 附錄 A：語義化顏色 (Semantic Colors)

在 PrimeNG 21 與 Tailwind v4 的整合中，我們使用**語義化類別**而非固定顏色：

| 類別 | 說明 |
|------|------|
| `bg-primary` | 品牌主色背景，切換 Preset 或 Primary Color 時自動變色 |
| `text-primary` | 品牌主色文字 |
| `bg-surface-{0-950}` | 表面色階，0 最亮，950 最暗 |
| `dark:bg-surface-*` | 深色模式下的表面色 |
| `text-primary-contrast` | 自動計算最適合主色的對比文字顏色 |

## 附錄 B：官網的「多顏色切換」效果是如何實現的？

PrimeNG 官網的顏色切換效果透過以下 API 實現：

### 1. 完整切換 (Preset 切換)
使用 `theme.set()` 完整重設主題：
```typescript
this.primeng.theme.set({
  preset: definePreset(Aura, { ... }),
  options: { darkModeSelector: '.my-app-dark', ... }
});
```

### 2. 增量更新 (Primary/Surface 切換)
使用 `updatePreset()` 和 `updateSurfacePalette()` 進行增量更新：
```typescript
updatePreset({ semantic: { primary: newPalette } });
updateSurfacePalette({ 50: '{zinc.50}', ... });
```

### 3. Noir 模式特殊處理
Noir 使用 `{surface.xxx}` 語義變數，讓主色跟隨表面色變化，並自訂 `colorScheme` 使深色模式顯示為白色：
```typescript
colorScheme: {
  dark: {
    primary: {
      color: '{primary.50}',  // 深色模式使用淺色 (接近白色)
      contrastColor: '{primary.950}'
    }
  }
}
```

### 4. Preset 特定配置
不同 Preset 使用不同的 colorScheme 預設值：
- **Aura / Lara**：使用預設值
- **Nora**：Light 用 600，Dark 用 500
- **Material**：Light 用 500，Dark 用 400，並啟用 ripple 效果

---

## 附錄 C：關於 SSR (Server-Side Rendering)

在步驟 1 中，我們使用了 `--ssr false` 關閉了伺服器端渲染。

### 什麼是 SSR？
SSR 會在伺服器上預先生成 HTML，這對於 **SEO（搜尋引擎優化）**、**社群分享預覽**以及**提升首屏加載速度**非常有幫助。

### 如果後續想要啟用 SSR，該怎麼做？

執行以下指令：

```bash
ng add @angular/ssr
```

這個指令會自動幫您完成以下設定：
1. **安裝必要套件**：安裝 `@angular/ssr` 與 `express`。
2. **建立伺服器檔案**：產生 `server.ts`（Express 伺服器）與 `src/main.server.ts`。
3. **更新配置**：
   - 修改 `angular.json` 加入 `server` 編譯目標。
   - 在 `src/app/app.config.ts` 中加入 `provideClientHydration()` 以支援客戶端接管（Hydration）。
4. **更新進入點**：修改 `src/main.ts` 以支援啟動流程。

> [!WARNING]
> 啟用 SSR 後，請確保您的程式碼中沒有直接存取瀏覽器特有物件（如 `window`, `document`, `localStorage`），否則在伺服器端執行時會報錯。若必須使用，請透過 `isPlatformBrowser` 進行判斷（如本範例所示）。

