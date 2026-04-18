import { Button, Switch, Card } from "@hls-downloader/design-system";
import React from "react";
import { useTranslation } from "react-i18next";
import StorageSummary from "../Storage/StorageSummary";
import { StorageState } from "@hls-downloader/core/lib/store/slices/storage-slice";
import LanguageSwitcher from "../../components/LanguageSwitcher";

interface Props {
  concurrency: number;
  maxActiveDownloads: number;
  activeDownloadsUnlimited: boolean;
  fetchAttempts: number;
  saveDialog: boolean;
  autoDeleteAfterSave: boolean;
  onFetchAttemptsIncrease: () => void;
  onFetchAttemptsDecrease: () => void;
  onSaveDialogToggle: () => void;
  onAutoDeleteAfterSaveToggle: () => void;
  onConcurrencyIncrease: () => void;
  onConcurrencyDecrease: () => void;
  onActiveDownloadsIncrease: () => void;
  onActiveDownloadsDecrease: () => void;
  onActiveDownloadsUnlimited: () => void;
  preferredAudioLanguage?: string | null;
  onSetPreferredAudioLanguage: (lang: string | null) => void;
  storage: StorageState;
  onCleanupStorage: () => void;
  onRefreshStorage: () => void;
}

const AUDIO_LANGUAGE_KEYS = [
  { code: "", labelKey: "settings.audioAuto" },
  { code: "rus", labelKey: "settings.audioRu" },
  { code: "kaz", labelKey: "settings.audioKk" },
  { code: "eng", labelKey: "settings.audioEn" },
] as const;

const SettingsView = ({
  concurrency,
  fetchAttempts,
  saveDialog,
  autoDeleteAfterSave,
  onConcurrencyIncrease,
  onConcurrencyDecrease,
  onActiveDownloadsIncrease,
  onActiveDownloadsDecrease,
  onActiveDownloadsUnlimited,
  activeDownloadsUnlimited,
  maxActiveDownloads,
  onFetchAttemptsIncrease,
  onFetchAttemptsDecrease,
  onSaveDialogToggle,
  onAutoDeleteAfterSaveToggle,
  preferredAudioLanguage = "",
  onSetPreferredAudioLanguage,
  storage,
  onCleanupStorage,
  onRefreshStorage,
}: Props) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col px-4 pb-4 space-y-4">
      <StorageSummary
        compact
        usedBytes={storage.totalUsedBytes}
        availableBytes={storage.availableBytes}
        quotaBytes={storage.quotaBytes}
        estimateSource={storage.estimateSource}
        nearQuota={storage.nearQuota}
        loading={storage.loading}
        subtitlesBytes={storage.subtitlesBytes}
        cleanupStatus={storage.cleanupStatus}
        onCleanup={onCleanupStorage}
        onRefresh={onRefreshStorage}
      />
      <div className="space-y-3">
        <Card className="gap-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{t("settings.language")}</p>
            <p className="text-[11px] text-muted-foreground">
              {t("settings.languageHint")}
            </p>
          </div>
          <div className="w-full">
            <LanguageSwitcher variant="row" />
          </div>
        </Card>

        <Card className="gap-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">
              {t("settings.preferredAudio")}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t("settings.preferredAudioHint")}
            </p>
          </div>
          <div className="w-full border rounded-md">
            <select
              className="w-full p-2 text-sm bg-background text-foreground border-r-8 border-r-transparent"
              value={preferredAudioLanguage ?? ""}
              onChange={(e) =>
                onSetPreferredAudioLanguage(e.target.value || null)
              }
            >
              {AUDIO_LANGUAGE_KEYS.map((option) => (
                <option key={option.code} value={option.code}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </div>
        </Card>

        <Card className="flex-row items-center justify-between gap-2">
          <div className="flex flex-col">
            <p className="text-sm font-medium">{t("settings.activeDownloads")}</p>
            <p className="text-[11px] text-muted-foreground">
              {t("settings.activeDownloadsHint")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={activeDownloadsUnlimited ? "default" : "outline"}
              aria-label="set active downloads to unlimited"
              onClick={onActiveDownloadsUnlimited}
            >
              {t("settings.unlimited")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              aria-label="decrease active downloads"
              onClick={onActiveDownloadsDecrease}
              disabled={activeDownloadsUnlimited || maxActiveDownloads <= 1}
            >
              -
            </Button>
            <div className="w-16 border rounded-md h-8 flex items-center bg-muted justify-center text-center text-sm px-2">
              <div>
                {activeDownloadsUnlimited ? (
                  "∞"
                ) : (
                  <span className="inline-flex leading-tight min-w-[1ch] justify-center">
                    {maxActiveDownloads}
                  </span>
                )}
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              aria-label="increase active downloads"
              onClick={onActiveDownloadsIncrease}
            >
              +
            </Button>
          </div>
        </Card>

        <Card className="flex-row items-center justify-between gap-2">
          <div className="flex flex-col">
            <p className="text-sm font-medium">{t("settings.concurrency")}</p>
            <p className="text-[11px] text-muted-foreground">
              {t("settings.concurrencyHint")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              aria-label="decrease fragment concurrency"
              onClick={onConcurrencyDecrease}
            >
              -
            </Button>
            <div className="w-16 border rounded-md h-8 flex items-center bg-muted justify-center text-center text-sm">
              <div className="inline-flex leading-tight min-w-[2ch] justify-center">
                {concurrency}
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              aria-label="increase fragment concurrency"
              onClick={onConcurrencyIncrease}
            >
              +
            </Button>
          </div>
        </Card>

        <Card className="flex-row items-center justify-between gap-2">
          <div className="flex flex-col">
            <p className="text-sm font-medium">{t("settings.fetchAttempts")}</p>
            <p className="text-[11px] text-muted-foreground">
              {t("settings.fetchAttemptsHint")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              aria-label="decrease fetch attempts"
              onClick={onFetchAttemptsDecrease}
            >
              -
            </Button>
            <div className="w-16 border rounded-md h-8 flex items-center bg-muted justify-center text-center text-sm">
              <div className="inline-flex leading-tight min-w-[2ch] justify-center">
                {fetchAttempts}
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              aria-label="increase fetch attempts"
              onClick={onFetchAttemptsIncrease}
            >
              +
            </Button>
          </div>
        </Card>

        <Card className="flex-row items-center justify-between gap-2">
          <div className="flex flex-col">
            <p className="text-sm font-medium">{t("settings.saveDialog")}</p>
            <p className="text-[11px] text-muted-foreground">
              {t("settings.saveDialogHint")}
            </p>
          </div>
          <Switch
            aria-label="toggle save dialog"
            onClick={onSaveDialogToggle}
            checked={saveDialog}
          ></Switch>
        </Card>

        <Card className="flex-row items-center justify-between gap-2">
          <div className="flex flex-col">
            <p className="text-sm font-medium">{t("settings.autoDelete")}</p>
            <p className="text-[11px] text-muted-foreground">
              {t("settings.autoDeleteHint")}
            </p>
          </div>
          <Switch
            aria-label="toggle auto delete after save"
            onClick={onAutoDeleteAfterSaveToggle}
            checked={autoDeleteAfterSave}
          ></Switch>
        </Card>

        <p className="text-[11px] text-muted-foreground text-center pt-2">
          {t("settings.credits")}
        </p>
      </div>
    </div>
  );
};

export default SettingsView;
