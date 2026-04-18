import React from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { configSlice } from "@hls-downloader/core/lib/store/slices";
import { RootState } from "@hls-downloader/core/lib/store/root-reducer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@hls-downloader/design-system";
import { Languages } from "lucide-react";
import {
  SUPPORTED_LANGUAGES,
  normalizeLanguage,
  SupportedLanguage,
} from "../i18n";

interface Props {
  variant?: "compact" | "row";
}

const LanguageSwitcher = ({ variant = "compact" }: Props) => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const stored = useSelector<RootState, string | null>(
    (state) => state.config.language ?? null
  );
  const current: SupportedLanguage = normalizeLanguage(
    stored ?? i18n.resolvedLanguage ?? i18n.language
  );

  function onChange(value: string) {
    const lang = normalizeLanguage(value);
    dispatch(configSlice.actions.setLanguage({ language: lang }));
  }

  if (variant === "row") {
    return (
      <Select value={current} onValueChange={onChange}>
        <SelectTrigger
          aria-label={t("header.language")}
          className="w-full"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_LANGUAGES.map((code) => (
            <SelectItem key={code} value={code}>
              {t(`language.${code}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <Select value={current} onValueChange={onChange}>
      <SelectTrigger
        aria-label={t("header.language")}
        className="h-8 w-[92px] gap-1 px-2 text-xs"
      >
        <Languages className="h-3.5 w-3.5 opacity-70" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SUPPORTED_LANGUAGES.map((code) => (
          <SelectItem key={code} value={code} className="text-xs">
            {t(`language.${code}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default LanguageSwitcher;
