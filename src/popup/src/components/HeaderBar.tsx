import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@hls-downloader/design-system";
import { Settings as SettingsIcon, Download } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";

interface Props {
  onOpenSettings: () => void;
}

const HeaderBar = ({ onOpenSettings }: Props) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between gap-2 px-4 pb-3 border-b border-border/60">
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Download className="h-4 w-4" />
        </div>
        <h1 className="text-sm font-semibold truncate">{t("header.title")}</h1>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <LanguageSwitcher variant="compact" />
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          aria-label={t("header.settings")}
          onClick={onOpenSettings}
        >
          <SettingsIcon className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default HeaderBar;
