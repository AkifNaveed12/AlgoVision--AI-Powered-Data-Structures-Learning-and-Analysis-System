/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        stencil: ['"Big Shoulders Stencil Display Variable"', 'Impact', 'sans-serif'],
        display: ['"Big Shoulders Display Variable"', 'Impact', 'sans-serif'],
        sans: ['"Schibsted Grotesk Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: '#f8f9fa',   // pulp white ground
        sheet: '#ffffff',   // cut sheet lifted off the ground
        kraft: { DEFAULT: '#e8dcc4', deep: '#d6c6a4', dark: '#b9a57d' },
        grey: '#dcd5c8',    // paper grey
        line: '#d9d3c7',    // hairlines on paper
        ink: '#252422',     // shadow ink
        ash: '#5f594f',     // pressed ash: secondary text, passes AA on paper and kraft
        signal: { DEFAULT: '#eb5e28', deep: '#c4471a', wash: '#fbe3d6' }, // the fold in motion
        leaf: { DEFAULT: '#2f7a4b', wash: '#dcebe0' },   // found / accepted
        rust: { DEFAULT: '#b3261e', wash: '#f6dcd9' },   // removed / error
      },
      boxShadow: {
        lift: '0 1px 0 rgba(37,36,34,.06), 0 8px 18px -10px rgba(37,36,34,.45)',
        'lift-hi': '0 2px 0 rgba(37,36,34,.06), 0 16px 28px -14px rgba(37,36,34,.55)',
        press: '0 1px 0 rgba(37,36,34,.08), 0 3px 6px -4px rgba(37,36,34,.4)',
        slot: 'inset 0 2px 3px rgba(37,36,34,.18)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)', // exponential ease-out
      },
    },
  },
  plugins: [],
}
