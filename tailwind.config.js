module.exports = {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(222, 8%, 25%)",
        input: "hsl(222, 8%, 30%)",
        ring: "hsl(45, 95%, 60%)",
        background: "hsl(222, 10%, 8%)",
        foreground: "hsl(220, 10%, 92%)",
        primary: {
          DEFAULT: "hsl(243, 60%, 55%)",
          foreground: "hsl(0, 0%, 100%)",
          hover: "hsl(243, 60%, 45%)",
          active: "hsl(243, 70%, 40%)",
        },
        secondary: {
          DEFAULT: "hsl(243, 30%, 25%)",
          foreground: "hsl(0, 0%, 100%)",
          hover: "hsl(243, 30%, 30%)",
          active: "hsl(243, 35%, 35%)",
        },
        tertiary: {
          DEFAULT: "hsl(0, 0%, 15%)",
          foreground: "hsl(220, 15%, 80%)",
        },
        accent: {
          DEFAULT: "hsl(45, 90%, 55%)",
          foreground: "hsl(0, 0%, 10%)",
        },
        success: {
          DEFAULT: "hsl(145, 55%, 40%)",
          foreground: "hsl(145, 25%, 95%)",
        },
        warning: {
          DEFAULT: "hsl(45, 90%, 50%)",
          foreground: "hsl(45, 20%, 10%)",
        },
        error: {
          DEFAULT: "hsl(0, 70%, 50%)",
          foreground: "hsl(0, 30%, 98%)",
        },
        info: {
          DEFAULT: "hsl(210, 70%, 55%)",
          foreground: "hsl(210, 30%, 95%)",
        },
        muted: {
          DEFAULT: "hsl(222, 13%, 12%)",
          foreground: "hsl(220, 5%, 55%)",
        },
        card: {
          DEFAULT: "hsl(222, 13%, 12%)",
          foreground: "hsl(220, 10%, 92%)",
        },
        popover: {
          DEFAULT: "hsl(222, 13%, 12%)",
          foreground: "hsl(220, 10%, 92%)",
        },
        destructive: {
          DEFAULT: "hsl(0, 70%, 50%)",
          foreground: "hsl(0, 30%, 98%)",
        },
        gray: {
          50: "hsl(220, 15%, 95%)",
          100: "hsl(220, 15%, 90%)",
          200: "hsl(220, 10%, 75%)",
          300: "hsl(220, 8%, 60%)",
          400: "hsl(220, 8%, 50%)",
          500: "hsl(220, 9%, 40%)",
          600: "hsl(220, 10%, 30%)",
          700: "hsl(220, 10%, 20%)",
          800: "hsl(222, 12%, 14%)",
          900: "hsl(225, 15%, 10%)",
        },
      },
      fontFamily: {
        sans: ['"Spline Sans"', '"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      fontSize: {
        h1: ['32px', { lineHeight: '1.2', fontWeight: '500' }],
        h2: ['24px', { lineHeight: '1.2', fontWeight: '500' }],
        h3: ['20px', { lineHeight: '1.2', fontWeight: '500' }],
        h4: ['18px', { lineHeight: '1.2', fontWeight: '500' }],
        'body-lg': ['18px', { lineHeight: '1.5', fontWeight: '400' }],
        body: ['16px', { lineHeight: '1.5', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '1.4', fontWeight: '400' }],
        caption: ['12px', { lineHeight: '1.4', fontWeight: '400' }],
      },
      spacing: {
        '1': '4px',
        '2': '8px',
        '4': '16px',
        '6': '24px',
        '8': '32px',
        '12': '48px',
        '16': '64px',
        'xs': '8px',
        'sm': '16px',
        'md': '24px',
        'lg': '32px',
        'xl': '48px',
        '2xl': '64px',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px hsl(0 0% 0% / 0.15)',
        md: '0 2px 6px hsl(0 0% 0% / 0.25)',
        lg: '0 4px 12px hsl(0 0% 0% / 0.35)',
        xl: '0 8px 24px hsl(0 0% 0% / 0.4)',
      },
      transitionDuration: {
        fast: '150ms',
        normal: '250ms',
        slow: '400ms',
      },
      transitionTimingFunction: {
        'ease-in': 'cubic-bezier(0.55, 0.06, 1.0, 0.4)',
        'ease-out': 'cubic-bezier(0.23, 1, 0.32, 1)',
        'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, hsl(243, 70%, 55%) 0%, hsl(255, 78%, 62%) 100%)',
        'gradient-secondary': 'linear-gradient(135deg, hsl(243, 30%, 25%) 0%, hsl(238, 30%, 20%) 100%)',
        'gradient-accent': 'linear-gradient(120deg, hsl(45, 95%, 60%) 0%, hsl(35, 90%, 55%) 100%)',
      },
    },
  },
  plugins: [],
}
