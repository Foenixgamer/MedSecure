/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#E1F5EE',
          100: '#C2EBDE',
          200: '#85D7BD',
          300: '#48C39C',
          400: '#1A9E75',
          500: '#0F6E56',
          600: '#085041',
          700: '#04382D',
          800: '#02241C',
          900: '#011410',
        },
        surface: {
          DEFAULT: '#ffffff',
          secondary: '#f5f5f3',
          dark: '#242422',
        },
        border: {
          DEFAULT: '#d3d1c7',
          light: '#ebebeb',
          dark: '#333333',
        },
        text: {
          primary: '#2c2c2a',
          secondary: '#888780',
          tertiary: '#5f5e5a',
          dark: '#111827',
        },
        role: {
          admin: '#0F6E56',
          doctor: '#0C447C',
          nurse: '#633806',
          patient: '#444441',
          master: '#ffd700',
        },
        rolebg: {
          admin: '#E1F5EE',
          doctor: '#E6F1FB',
          nurse: '#FAEEDA',
          patient: '#F1EFE8',
          master: '#1a1a1a',
        },
        success: {
          light: '#EAF3DE',
          DEFAULT: '#27500A',
        },
        warning: {
          light: '#FAEEDA',
          DEFAULT: '#633806',
        },
        danger: {
          light: '#FCEBEB',
          400: '#E24B4A',
          500: '#DC2626',
          DEFAULT: '#791F1F',
          bg: '#f09595',
        },
        info: {
          light: '#E6F1FB',
          DEFAULT: '#0C447C',
        },
      },
      borderRadius: {
        md: '8px',
        lg: '12px',
        pill: '20px',
      },
      fontSize: {
        '2xs': '10px',
        '3xs': '11px',
      },
      letterSpacing: {
        label: '0.04em',
        wide: '0.06em',
      },
    },
  },
  plugins: [],
};
