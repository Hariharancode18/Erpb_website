
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type Theme = {
  name: string
  primary: string
  accent: string
}

type ThemeMode = 'light' | 'dark'

type ThemeContextValue = {
  theme: Theme
  setTheme: (theme: Theme) => void
  resetTheme: () => void
  mode: ThemeMode
  toggleMode: () => void
}

const DEFAULT_THEME: Theme = {
  name: 'Forest Green',
  primary: '#17452E',
  accent: '#D6B45C',
}

const STORAGE_KEY = 'sga-appearance-theme-v3'
const MODE_STORAGE_KEY = 'sga-appearance-mode-v1'

const ThemeContext = createContext<ThemeContextValue | null>(null)

const clamp = (n: number) =>
  Math.max(0, Math.min(255, Math.round(n)))

function hexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean

  const value = Number.parseInt(full, 16)

  return [
    (value >> 16) & 255,
    (value >> 8) & 255,
    value & 255,
  ]
}

function mix(a: number, b: number, amount: number) {
  return clamp(a + (b - a) * amount)
}

function rgbTriplet(rgb: [number, number, number]) {
  return rgb.join(' ')
}

function applyAppearance(theme: Theme, mode: ThemeMode) {
  const root = document.documentElement

  root.dataset.themeMode = mode
  root.style.colorScheme = mode

  // Generate brand shades
  const [r, g, b] = hexRgb(theme.primary)
  const base: [number, number, number] = [r, g, b]

  const shades: Record<number, [number, number, number]> = {
    50: base.map((v) => mix(v, 255, 0.94)) as [number, number, number],
    100: base.map((v) => mix(v, 255, 0.87)) as [number, number, number],
    200: base.map((v) => mix(v, 255, 0.73)) as [number, number, number],
    300: base.map((v) => mix(v, 255, 0.56)) as [number, number, number],
    400: base.map((v) => mix(v, 255, 0.34)) as [number, number, number],
    500: base.map((v) => mix(v, 255, 0.17)) as [number, number, number],
    600: base.map((v) => mix(v, 0, 0.10)) as [number, number, number],
    700: base,
    800: base.map((v) => mix(v, 0, 0.18)) as [number, number, number],
    900: base.map((v) => mix(v, 0, 0.34)) as [number, number, number],
    950: base.map((v) => mix(v, 0, 0.62)) as [number, number, number],
  }

  Object.entries(shades).forEach(([shade, rgb]) => {
    root.style.setProperty(`--brand-${shade}`, rgbTriplet(rgb))
  })

  const [ar, ag, ab] = hexRgb(theme.accent)

  root.style.setProperty('--theme-accent', `${ar} ${ag} ${ab}`)
  root.style.setProperty('--theme-accent-hex', theme.accent)
  root.style.setProperty('--theme-primary-hex', theme.primary)

  const toHex = (rgb: [number, number, number]) =>
    `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`

  root.style.setProperty('--theme-primary-dark-hex', toHex(shades[800]))
  root.style.setProperty('--sidebar-start', toHex(shades[950]))
  root.style.setProperty('--sidebar-end', toHex(shades[900]))

  root.style.setProperty('--chart-primary', theme.primary)
  root.style.setProperty('--chart-accent', theme.accent)

  if (mode === 'light') {
    // BRIGHT WHITE-CREAM LIGHT MODE
    root.style.setProperty('--app-bg', '#FFFDF8')
    root.style.setProperty('--paper-rgb', '255 253 248')
    root.style.setProperty('--surface-rgb', '255 255 255')
    root.style.setProperty('--surface-muted-rgb', '250 248 241')
    root.style.setProperty('--line-rgb', '232 229 220')

    root.style.setProperty('--text-primary', '#26382C')
    root.style.setProperty('--text-secondary', '#53675A')
    root.style.setProperty('--text-muted', '#78867C')

    root.style.setProperty('--card-bg', '#FFFFFF')
    root.style.setProperty('--input-bg', '#FFFFFF')
    root.style.setProperty('--hover-bg', '#F3F1E9')

    // Common colour aliases
    root.style.setProperty('--background', '#FFFDF8')
    root.style.setProperty('--foreground', '#26382C')
    root.style.setProperty('--border', '#E8E5DC')
    root.style.setProperty('--muted-foreground', '#53675A')
  } else {
    // DARK MODE WITH HIGH TEXT CONTRAST
    root.style.setProperty('--app-bg', '#241D0E')
    root.style.setProperty('--paper-rgb', '36 29 14')
    root.style.setProperty('--surface-rgb', '56 43 25')
    root.style.setProperty('--surface-muted-rgb', '69 54 32')
    root.style.setProperty('--line-rgb', '105 86 58')

    root.style.setProperty('--text-primary', '#FFF8E9')
    root.style.setProperty('--text-secondary', '#E8DEC9')
    root.style.setProperty('--text-muted', '#C5B99F')

    root.style.setProperty('--card-bg', '#382B19')
    root.style.setProperty('--input-bg', '#302414')
    root.style.setProperty('--hover-bg', '#493820')

    // Common colour aliases
    root.style.setProperty('--background', '#241D0E')
    root.style.setProperty('--foreground', '#FFF8E9')
    root.style.setProperty('--border', '#69563A')
    root.style.setProperty('--muted-foreground', '#E8DEC9')
  }

  root.style.setProperty('--paper', 'var(--app-bg)')
}

export function ThemeProvider({
  children,
}: {
  children: ReactNode
}) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(MODE_STORAGE_KEY) === 'light'
        ? 'light'
        : 'dark'
    } catch {
      return 'dark'
    }
  })

  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved
        ? { ...DEFAULT_THEME, ...JSON.parse(saved) }
        : DEFAULT_THEME
    } catch {
      return DEFAULT_THEME
    }
  })

  useEffect(() => {
    applyAppearance(theme, mode)

    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode)
    } catch {
      // Storage unavailable
    }
  }, [theme, mode])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode,

      toggleMode: () => {
        setMode((current) =>
          current === 'light' ? 'dark' : 'light'
        )
      },

      setTheme: (next: Theme) => {
        setThemeState(next)

        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {
          // Storage unavailable
        }
      },

      resetTheme: () => {
        setThemeState(DEFAULT_THEME)

        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(DEFAULT_THEME)
          )
        } catch {
          // Storage unavailable
        }
      },
    }),
    [theme, mode]
  )

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const value = useContext(ThemeContext)

  if (!value) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }

  return value
}

export const THEME_PRESETS: Theme[] = [
  DEFAULT_THEME,
  {
    name: 'Burgundy',
    primary: '#852D43',
    accent: '#D6B477',
  },
  {
    name: 'Ocean Blue',
    primary: '#245A86',
    accent: '#E2B45B',
  },
  {
    name: 'Royal Purple',
    primary: '#604080',
    accent: '#D8B76A',
  },
  {
    name: 'Charcoal',
    primary: '#374151',
    accent: '#C6A45A',
  },
  {
    name: 'Teal',
    primary: '#176B68',
    accent: '#D5B45C',
  },
]
