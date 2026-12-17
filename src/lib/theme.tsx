import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { storage } from "@/lib/storage";

export const palette = {
  light: {
    bg: "#FBF8F2",
    surface: "#FFFFFF",
    border: "#E8E1D3",
    text: "#1C2321",
    dimmed: "#6B6F66",
    brand: "#22613F",
    brandDeep: "#123626",
    brandSoft: "#ECF6F0",
    accent: "#EF6F06",
    accentSoft: "#FFF3E6",
    danger: "#C92A2A",
    art: ["#FBF1E1", "#FDECE6", "#E3F4F3", "#ECF6F0", "#F3EDE1"],
  },
  dark: {
    bg: "#111714",
    surface: "#19211D",
    border: "#2C3731",
    text: "#E6ECE8",
    dimmed: "#98A69D",
    brand: "#55A87A",
    brandDeep: "#0A0F0C",
    brandSoft: "rgba(85,168,122,0.16)",
    accent: "#FD8B34",
    accentSoft: "rgba(239,111,6,0.16)",
    danger: "#FF6B6B",
    art: ["#2B2519", "#2C1F1B", "#172A2A", "#1B2A21", "#242019"],
  },
};

export type Colors = typeof palette.light;
type Mode = "system" | "light" | "dark";

const Ctx = createContext<{ colors: Colors; dark: boolean; mode: Mode; setMode: (m: Mode) => void }>({
  colors: palette.light,
  dark: false,
  mode: "system",
  setMode: () => {},
});

export const useTheme = () => useContext(Ctx);

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<Mode>("system");
  useEffect(() => {
    storage.get("gs_theme").then((v) => v && setModeState(v as Mode));
  }, []);
  const setMode = (m: Mode) => {
    setModeState(m);
    void storage.set("gs_theme", m);
  };
  const dark = mode === "system" ? system === "dark" : mode === "dark";
  return <Ctx.Provider value={{ colors: dark ? palette.dark : palette.light, dark, mode, setMode }}>{children}</Ctx.Provider>;
}

export const serif = "Georgia";
