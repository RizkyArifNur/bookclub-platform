import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper:    '#f5e9d8',
        'paper-2':'#ede0cc',
        'paper-3':'#e8d4bb',
        ink:      '#1f1611',
        'ink-soft':'#3d2b1f',
        'ink-mute':'#6b4f3a',
        'ink-faint':'#9c7a62',
        brick:    '#8b3a2a',
        gold:     '#e8c97a',
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body:    ['Lora', 'Georgia', 'serif'],
        meta:    ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
