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

interface PrimaryColor {
  name: string;
  palette: ColorPalette;
}

// 官網: 建立 presets 物件，用來動態取得 preset 的 primitive 色板
// 使用 typeof Aura 推斷 Preset 類型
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
  protected currentPrimary = signal('emerald');  // 官網使用小寫
  protected currentSurface = signal('zinc');     // 官網使用小寫
  protected toggleValue = signal(true);          // 組件預覽用開關 (獨立狀態)
  protected readonly presetNames: PresetName[] = ['Aura', 'Lara', 'Nora', 'Material'];

  // 官網: Surface 色系定義 (8 種)
  protected surfaces = [
    { name: 'slate', palette: {} },  // 使用 preset 內建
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

  // 官網: 顯示用的色塊顏色 (圓形按鈕用)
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

  // 官網: primaryColors 是 computed，動態從 preset 的 primitive 取得色板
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

  // 官網: 顯示用的主色圓形顏色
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

  constructor() {
    // 官網: 初始化主題 (使用預設配置)
    this.initTheme();
  }

  // 官網: 初始化主題配置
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

  toggleDarkMode() {
    this.isDark.update(dark => !dark);
    if (isPlatformBrowser(this.platformId)) {
      this.document.documentElement.classList.toggle('my-app-dark');
    }
  }

  changeTheme(presetName: string): void {
    if (!(presetName in presets)) return;
    const name = presetName as PresetName;
    if (this.currentTheme() === name) return;
    this.currentTheme.set(name);
    
    // 官網: Material preset 需要特殊處理
    if (isPlatformBrowser(this.platformId)) {
      if (name === 'Material') {
        this.document.body.classList.add('material');
        this.primeng.ripple.set(true);
      } else {
        this.document.body.classList.remove('material');
        this.primeng.ripple.set(false);
      }
    }
    
    // 切換 Preset: 使用 theme.set() 完整重設主題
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

  changePrimary(name: string) {
    if (this.currentPrimary() === name) return;
    this.currentPrimary.set(name);
    // 官網: 使用 updatePreset 增量更新
    updatePreset(this.getPresetExt());
  }

  changeSurface(name: string) {
    if (this.currentSurface() === name) return;
    this.currentSurface.set(name);
    // 官網: 使用 updateSurfacePalette 增量更新
    updateSurfacePalette(this.getSurfacePalette());
  }

  // 官網: 取得表面色色板
  private getSurfacePalette() {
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

  // 官網: getPresetExt - 根據目前選擇的主色和 Preset 產生正確的配置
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

    // 官網: Nora preset 使用不同的 colorScheme 配置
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

    // 官網: Material preset 使用不同的 colorScheme 配置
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

    // 官網: Aura / Lara 預設使用 primary.color (Aura 預設)
    // 這些 preset 不需要額外的 colorScheme 配置，只需設定 primary 色板
    return {
      semantic: {
        primary: color?.palette,
        colorScheme: {}  // Aura/Lara 使用 preset 預設值
      }
    };
  }
}
