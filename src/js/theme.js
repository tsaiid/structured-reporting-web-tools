/**
 * 集中管理深色模式 (Dark Mode)、亮色模式與配色主題 (Palette) 的核心邏輯
 * 確保跨頁面 (AJCC, NHI Lung-RADS, Landing) 主題存取與 data-theme / data-palette 賦值行為一致
 */

/**
 * 各明暗模式的預設配色
 */
export const DEFAULT_PALETTES = {
  dark: 'dracula',
  light: 'default',
};

/**
 * 支援的配色清單與預覽色票（供 UI 選擇器與跨頁複用）
 * modes 宣告該配色支援的明暗模式（'dark' | 'light'）
 */
export const PALETTES = [
  {
    id: 'dracula',
    label: 'Dracula',
    modes: ['dark'],
    dark: { bg: '#282a36', surface: '#383a59', accent: '#bd93f9' },
  },
  {
    id: 'default',
    label: 'Classic',
    modes: ['light', 'dark'],
    dark: { bg: '#111827', surface: '#1f2937', accent: '#3b82f6' },
    light: { bg: '#ffffff', surface: '#f3f4f6', accent: '#2563eb' },
  },
  {
    id: 'github-light',
    label: 'GitHub Light',
    modes: ['light'],
    light: { bg: '#ffffff', surface: '#f6f8fa', accent: '#0969da' },
  },
  {
    id: 'tokyo-night',
    label: 'Tokyo Night',
    modes: ['light', 'dark'],
    dark: { bg: '#1a1b26', surface: '#24283b', accent: '#7aa2f7' },
    light: { bg: '#e1e2e7', surface: '#d5d6db', accent: '#2e7de9' },
  },
  {
    id: 'solarized',
    label: 'Solarized',
    modes: ['light', 'dark'],
    dark: { bg: '#002b36', surface: '#073642', accent: '#268bd2' },
    light: { bg: '#fdf6e3', surface: '#eee8d5', accent: '#268bd2' },
  },
  {
    id: 'catppuccin',
    label: 'Catppuccin',
    modes: ['light', 'dark'],
    dark: { bg: '#1e1e2e', surface: '#313244', accent: '#89b4fa' },
    light: { bg: '#eff1f5', surface: '#e6e9ef', accent: '#1e66f5' },
  },
  {
    id: 'nord',
    label: 'Nord',
    modes: ['light', 'dark'],
    dark: { bg: '#2e3440', surface: '#3b4252', accent: '#88c0d0' },
    light: { bg: '#eceff4', surface: '#e5e9f0', accent: '#5e81ac' },
  },
  {
    id: 'gruvbox',
    label: 'Gruvbox',
    modes: ['light', 'dark'],
    dark: { bg: '#282828', surface: '#3c3836', accent: '#83a598' },
    light: { bg: '#fbf1c7', surface: '#ebdbb2', accent: '#076678' },
  },
  {
    id: 'monokai',
    label: 'Monokai',
    modes: ['dark'],
    dark: { bg: '#272822', surface: '#3e3d32', accent: '#a6e22e' },
  },
  {
    id: 'one-dark',
    label: 'One Dark',
    modes: ['dark'],
    dark: { bg: '#282c34', surface: '#21252b', accent: '#61afef' },
  },
];

const PALETTE_MAP = new Map(PALETTES.map((p) => [p.id, p]));

/**
 * 取得指定明暗模式支援的配色清單
 * @param {'dark' | 'light'} [theme]
 * @returns {Array<typeof PALETTES[number]>}
 */
export function getPalettesForTheme(theme) {
  const mode = theme === 'dark' || theme === 'light' ? theme : getCurrentThemeMode();
  return PALETTES.filter((p) => p.modes.includes(mode));
}

/**
 * 檢查是否為有效的配色 ID（若指定 theme 則同時確認該模式是否支援此配色）
 * @param {string} palette
 * @param {'dark' | 'light'} [theme]
 * @returns {boolean}
 */
export function isValidPalette(palette, theme) {
  if (typeof palette !== 'string') return false;
  const entry = PALETTE_MAP.get(palette);
  if (!entry) return false;
  if (theme === 'dark' || theme === 'light') {
    return entry.modes.includes(theme);
  }
  return true;
}

/**
 * 取得指定明暗模式的預設配色
 * @param {'dark' | 'light'} theme
 * @returns {string}
 */
export function getDefaultPalette(theme) {
  return theme === 'dark' ? DEFAULT_PALETTES.dark : DEFAULT_PALETTES.light;
}

/**
 * 取得指定明暗模式對應的 localStorage key
 * @param {'dark' | 'light'} theme
 * @returns {string}
 */
export function getPaletteStorageKey(theme) {
  return theme === 'dark' ? 'theme_palette_dark' : 'theme_palette_light';
}

/**
 * 取得目前作用中的明暗模式
 * @returns {'dark' | 'light'}
 */
function getCurrentThemeMode() {
  if (typeof document !== 'undefined' && document.documentElement) {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') {
      return attr;
    }
  }
  return getPreferredTheme();
}

/**
 * 取得儲存於 localStorage 的主題設定
 * @returns {'dark' | 'light' | null}
 */
export function getStoredTheme() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch (e) {
    // 忽略 localStorage 存取異常（例如跨網域或安全性限制）
  }
  return null;
}

/**
 * 取得儲存於 localStorage 的指定模式配色設定
 * @param {'dark' | 'light'} [theme]
 * @returns {string | null}
 */
export function getStoredPalette(theme) {
  const mode = theme === 'dark' || theme === 'light' ? theme : getCurrentThemeMode();
  try {
    const saved = localStorage.getItem(getPaletteStorageKey(mode));
    if (isValidPalette(saved, mode)) {
      return saved;
    }
  } catch (e) {
    // 忽略 localStorage 存取異常
  }
  return null;
}

/**
 * 取得指定模式的偏好配色（優先使用儲存值，未設定則使用該模式預設值）
 * @param {'dark' | 'light'} [theme]
 * @returns {string}
 */
export function getPreferredPalette(theme) {
  const mode = theme === 'dark' || theme === 'light' ? theme : getCurrentThemeMode();
  return getStoredPalette(mode) || getDefaultPalette(mode);
}

/**
 * 將配色套用至 document.documentElement (html 元素的 data-palette)
 * @param {string} palette
 * @param {'dark' | 'light'} [theme]
 * @returns {string}
 */
export function applyPalette(palette, theme) {
  const mode = theme === 'dark' || theme === 'light' ? theme : getCurrentThemeMode();
  const targetPalette = isValidPalette(palette, mode) ? palette : getDefaultPalette(mode);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-palette', targetPalette);
  }
  return targetPalette;
}

/**
 * 套用配色並儲存至目前明暗模式專屬的 localStorage key
 * @param {string} palette
 * @param {'dark' | 'light'} [theme]
 * @returns {string}
 */
export function setPalette(palette, theme) {
  const mode = theme === 'dark' || theme === 'light' ? theme : getCurrentThemeMode();
  const targetPalette = applyPalette(palette, mode);
  try {
    localStorage.setItem(getPaletteStorageKey(mode), targetPalette);
  } catch (e) {
    // 忽略 localStorage 存取異常
  }
  return targetPalette;
}

/**
 * 取得系統環境偏好主題 (prefers-color-scheme)
 * @returns {'dark' | 'light'}
 */
export function getSystemTheme() {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      // Fallback 為預設值
    }
  }
  return 'light';
}

/**
 * 取得偏好主題（優先使用儲存的設定，未設定則使用系統偏好）
 * @returns {'dark' | 'light'}
 */
export function getPreferredTheme() {
  const stored = getStoredTheme();
  if (stored) {
    return stored;
  }
  return getSystemTheme();
}

/**
 * 將主題套用至 document.documentElement (html 元素)，並同步載入該模式記憶的配色
 * @param {'dark' | 'light'} theme
 * @returns {'dark' | 'light'}
 */
export function applyTheme(theme) {
  const targetTheme = theme === 'dark' ? 'dark' : 'light';
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-theme', targetTheme);
  }
  applyPalette(getPreferredPalette(targetTheme), targetTheme);
  return targetTheme;
}

/**
 * 套用主題並儲存偏好至 localStorage
 * @param {'dark' | 'light'} theme
 * @returns {'dark' | 'light'}
 */
export function setTheme(theme) {
  const targetTheme = applyTheme(theme);
  try {
    localStorage.setItem('theme', targetTheme);
  } catch (e) {
    // 忽略 localStorage 存取異常
  }
  return targetTheme;
}

/**
 * 切換主題（dark <-> light）
 * @returns {'dark' | 'light'} 切換後的新主題
 */
export function toggleTheme() {
  const currentTheme =
    (typeof document !== 'undefined' && document.documentElement?.getAttribute('data-theme')) ||
    getPreferredTheme();
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  return setTheme(newTheme);
}

/**
 * 初始化主題與配色設定
 * @param {(theme: 'dark' | 'light') => void} [onInit]
 * @returns {'dark' | 'light'}
 */
export function initTheme(onInit) {
  const preferred = getPreferredTheme();
  applyTheme(preferred);
  if (typeof onInit === 'function') {
    try {
      onInit(preferred);
    } catch (e) {
      console.error('Error in onInit callback:', e);
    }
  }
  return preferred;
}
