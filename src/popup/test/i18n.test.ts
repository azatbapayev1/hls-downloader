import { describe, it, expect } from "vitest";
import {
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
} from "../src/i18n";

describe("i18n helpers", () => {
  it("supports ru, kk, en", () => {
    expect([...SUPPORTED_LANGUAGES]).toEqual(["ru", "kk", "en"]);
  });

  it("defaults to Russian", () => {
    expect(DEFAULT_LANGUAGE).toBe("ru");
    expect(normalizeLanguage(null)).toBe("ru");
    expect(normalizeLanguage(undefined)).toBe("ru");
    expect(normalizeLanguage("")).toBe("ru");
  });

  it("normalizes locales to base codes", () => {
    expect(normalizeLanguage("ru-RU")).toBe("ru");
    expect(normalizeLanguage("kk-KZ")).toBe("kk");
    expect(normalizeLanguage("en-US")).toBe("en");
    expect(normalizeLanguage("EN")).toBe("en");
  });

  it("falls back to Russian for unsupported locales", () => {
    expect(normalizeLanguage("fr")).toBe("ru");
    expect(normalizeLanguage("zh-CN")).toBe("ru");
  });

  it("identifies supported codes", () => {
    expect(isSupportedLanguage("ru")).toBe(true);
    expect(isSupportedLanguage("kk")).toBe(true);
    expect(isSupportedLanguage("en")).toBe(true);
    expect(isSupportedLanguage("fr")).toBe(false);
    expect(isSupportedLanguage(null)).toBe(false);
  });
});
