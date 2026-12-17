import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { storage } from "@/lib/storage";
import { catalogRu } from "./catalog.ru";
import { mobileRu } from "./mobile.ru";
import { ru, ruPlurals } from "./ru";

export type Lang = "en" | "ru";

let current: Lang = "en";
export const getLang = () => current;
export const locale = () => (current === "ru" ? "ru-RU" : "en-US");

const fill = (text: string, args: unknown[]) => text.replace(/\{(\d)\}/g, (_, i) => String(args[Number(i)] ?? ""));

/** Interface text. The English sentence is the key, shared with the website's dictionary. */
export function t(text: string, ...args: unknown[]): string {
  return fill(current === "ru" ? (mobileRu[text] ?? ru[text] ?? text) : text, args);
}

/** The word that goes with a number: plural(2, "item", "items"). */
export function plural(n: number, one: string, many: string): string {
  if (current !== "ru") return n === 1 ? one : many;
  const forms = ruPlurals[one];
  if (!forms) return many;
  const rule = new Intl.PluralRules("ru-RU").select(n);
  return rule === "one" ? forms[0] : rule === "few" ? forms[1] : forms[2];
}

/** Shop content from the database: product names, aisles, recipes. */
export function tr(text: string | null | undefined): string {
  if (!text) return "";
  return current === "ru" ? (catalogRu[text] ?? ru[text] ?? mobileRu[text] ?? text) : text;
}

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });
export const useLang = () => useContext(LangContext);

const KEY = "gs_lang";

/** Remembers the language and redraws the whole app when it changes. */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState<Lang | null>(null);
  useEffect(() => {
    storage.get(KEY).then((v) => {
      current = v === "ru" ? "ru" : "en";
      setState(current);
    });
  }, []);
  const setLang = (l: Lang) => {
    current = l;
    setState(l);
    void storage.set(KEY, l);
  };
  if (!lang) return null;
  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <Keyed key={lang}>{children}</Keyed>
    </LangContext.Provider>
  );
}

const Keyed = ({ children }: { children: ReactNode }) => <>{children}</>;
