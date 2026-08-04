import { useEffect, useState } from "react";

type Theme = "dark" | "light";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem("shape-theme");
      if (stored === "light" || stored === "dark") return stored;
    }
    return "dark"; // Default to dark for this premium app
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    window.localStorage.setItem("shape-theme", theme);
  }, [theme]);

  return { theme, setTheme };
}
