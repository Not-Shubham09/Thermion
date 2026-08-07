export const tokens = {
  colors: {
    space: {
      950: '#09090b',
      900: '#121215',
      850: '#18181b',
      800: '#27272a',
      700: '#3f3f46',
    },
    cyan: {
      400: '#22d3ee',
      500: '#06b6d4',
      600: '#0891b2',
      glow: 'rgba(6, 182, 212, 0.4)',
    },
    amber: {
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      glow: 'rgba(245, 158, 11, 0.4)',
    },
    emerald: {
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      glow: 'rgba(16, 185, 129, 0.4)',
    },
    red: {
      400: '#f87171',
      500: '#ef4444',
      600: '#dc2626',
      glow: 'rgba(239, 68, 68, 0.4)',
    }
  },
  glass: {
    standard: 'bg-[#18181b]/70 backdrop-blur-xl border border-white/10 shadow-2xl',
    glow: 'bg-[#18181b]/80 backdrop-blur-xl border border-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.15)]',
    warning: 'bg-[#18181b]/85 backdrop-blur-xl border border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.2)]',
    critical: 'bg-[#18181b]/90 backdrop-blur-xl border border-red-500/50 shadow-[0_0_35px_rgba(239,68,68,0.25)]',
  },
  typography: {
    display: 'font-display font-extrabold tracking-tight',
    sans: 'font-sans font-normal',
    mono: 'font-mono font-medium',
  }
};

export default tokens;
