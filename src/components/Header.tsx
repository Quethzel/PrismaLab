import { Box, Moon, Sun } from "lucide-react";
import { usePrismStore } from "../store/prismStore";

export function Header() {
  const theme = usePrismStore((state) => state.theme);
  const toggleTheme = usePrismStore((state) => state.toggleTheme);
  const isDark = theme === "dark";

  return (
    <header className="app-header">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">
          <Box size={18} strokeWidth={2.1} />
        </div>
        <div>
          <h1>PrismaLab</h1>
          <p>Diseno geometrico para fabricacion precisa</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          className={`theme-switch ${isDark ? "active" : ""}`}
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
          aria-pressed={isDark}
        >
          <span className="theme-switch-track" aria-hidden="true">
            <span className="theme-switch-thumb">{isDark ? <Moon size={13} /> : <Sun size={13} />}</span>
          </span>
          <span>{isDark ? "Oscuro" : "Claro"}</span>
        </button>
      </div>
    </header>
  );
}
