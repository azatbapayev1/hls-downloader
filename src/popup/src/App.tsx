import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useTheme } from "@hls-downloader/design-system";
import { configSlice } from "@hls-downloader/core/lib/store/slices";
import { RootState } from "@hls-downloader/core/lib/store/root-reducer";
import HeaderBar from "./components/HeaderBar";
import HomeModule from "./modules/Home/HomeModule";
import SettingsOverlay from "./modules/Settings/SettingsOverlay";
import StorageBanner from "./modules/Storage/StorageBanner";
import { useStorageInfo } from "./hooks/useStorageInfo";
import { normalizeLanguage } from "./i18n";

function App() {
  useTheme();
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const storedLanguage = useSelector<RootState, string | null>(
    (state) => state.config.language ?? null
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { storage, startCleanup } = useStorageInfo();

  useEffect(() => {
    if (storedLanguage) {
      const normalized = normalizeLanguage(storedLanguage);
      if (i18n.resolvedLanguage !== normalized) {
        i18n.changeLanguage(normalized);
      }
      return;
    }
    const detected = normalizeLanguage(
      i18n.resolvedLanguage ?? i18n.language ?? null
    );
    if (i18n.resolvedLanguage !== detected) {
      i18n.changeLanguage(detected);
    }
    dispatch(configSlice.actions.setLanguage({ language: detected }));
  }, [storedLanguage, dispatch, i18n]);

  return (
    <div
      id="hls-downloader-ext"
      className="relative w-[500px] h-[600px] overflow-hidden transition-all pt-3 font-sans antialiased"
    >
      <HeaderBar onOpenSettings={() => setSettingsOpen(true)} />
      <StorageBanner
        visible={storage.nearQuota}
        usedBytes={storage.totalUsedBytes}
        availableBytes={storage.availableBytes}
        cleanupStatus={storage.cleanupStatus}
        onCleanup={startCleanup}
      />
      <HomeModule />
      <SettingsOverlay
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
