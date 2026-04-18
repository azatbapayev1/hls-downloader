import React from "react";
import { useTranslation } from "react-i18next";
import { Button, ScrollArea } from "@hls-downloader/design-system";
import { ArrowLeft } from "lucide-react";
import SettingsModule from "./SettingsModule";

interface Props {
  open: boolean;
  onClose: () => void;
}

const SettingsOverlay = ({ open, onClose }: Props) => {
  const { t } = useTranslation();

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-30 bg-background flex flex-col animate-in slide-in-from-right duration-200">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/60">
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          onClick={onClose}
          aria-label={t("settings.close")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-sm font-semibold">{t("settings.title")}</h2>
      </div>
      <ScrollArea className="flex-1 pt-3">
        <SettingsModule />
      </ScrollArea>
    </div>
  );
};

export default SettingsOverlay;
