"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

const STORAGE_KEY = "kunal-portfolio-theme";

function applyThemeToDocument(nextTheme) {
  const root = document.documentElement;
  root.dataset.theme = nextTheme;
  root.classList.toggle("dark", nextTheme === "dark");
  root.style.colorScheme = nextTheme;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("light");

  useEffect(() => {
    const rootTheme = document.documentElement.dataset.theme;
    if (rootTheme === "dark" || rootTheme === "light") {
      setThemeState(rootTheme);
      return;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        applyThemeToDocument(saved);
        setThemeState(saved);
        return;
      }
      applyThemeToDocument("light");
      setThemeState("light");
    } catch {
      applyThemeToDocument("light");
    }
  }, []);

  const setTheme = (nextTheme) => {
    setThemeState(nextTheme);
    applyThemeToDocument(nextTheme);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage restrictions.
    }
    requestAnimationFrame(() => {
      try {
        ScrollTrigger.refresh();
      } catch {
        // Ignore if ScrollTrigger is not yet initialized.
      }
    });
  };

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
