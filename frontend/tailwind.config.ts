import type { Config } from "tailwindcss";

const color = (nombre: string) => `hsl(var(--${nombre}))`;
const conTexto = (nombre: string) => ({ DEFAULT: color(nombre), foreground: color(`${nombre}-foreground`) });

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
        background: color("background"),
        foreground: color("foreground"),
        card: conTexto("card"),
        primary: conTexto("primary"),
        secondary: conTexto("secondary"),
        muted: conTexto("muted"),
        accent: conTexto("accent"),
        destructive: conTexto("destructive"),
        sidebar: { ...conTexto("sidebar"), accent: color("sidebar-accent") },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
} satisfies Config;
