import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Playlist, Job } from "@hls-downloader/core/lib/entities";
import { RootState } from "@hls-downloader/core/lib/store/root-reducer";
import {
  Badge,
  Button,
  Card,
  cn,
} from "@hls-downloader/design-system";
import {
  AlertTriangle,
  ChevronDown,
  Copy,
  Download,
  Loader2,
  Sliders,
} from "lucide-react";
import { useAutoDownload } from "../hooks/useAutoDownload";
import PlaylistModule from "../modules/Playlist/PlaylistModule";
import JobModule from "../modules/Job/JobModule";

interface Props {
  playlist: Playlist;
}

const VideoCard = ({ playlist }: Props) => {
  const { t } = useTranslation();
  const auto = useAutoDownload(playlist.id);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const jobs = useSelector<RootState, Job[]>((state) =>
    Object.values(state.jobs.jobs)
      .flatMap((j) => (j ? [j] : []))
      .filter((j) => j.playlistId === playlist.id)
      .sort((a, b) => b.createdAt - a.createdAt)
  );

  const title = playlist.pageTitle || playlist.uri;
  const detectedAt = useMemo(
    () =>
      new Date(playlist.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    [playlist.createdAt]
  );

  const qualitySummary = useMemo(() => {
    const parts: string[] = [];
    if (auto.height) parts.push(`${auto.height}p`);
    if (auto.fps && auto.fps >= 24) parts.push(`${Math.round(auto.fps)}fps`);
    if (auto.audioLanguage) parts.push(auto.audioLanguage.toUpperCase());
    return parts.join(" · ");
  }, [auto.height, auto.fps, auto.audioLanguage]);

  const downloading = auto.state !== "ready";
  const blocked = auto.state === "blocked";
  const checking = auto.state === "checking" || auto.state === "loading";

  function copyUrl() {
    navigator.clipboard?.writeText(playlist.uri);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <Card className="w-full overflow-hidden p-0">
      <div className="flex items-start gap-3 p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted">
          <Download className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold truncate" title={title}>
            {title}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>{t("videos.detectedAt", { time: detectedAt })}</span>
            {qualitySummary && (
              <>
                <span>·</span>
                <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                  {qualitySummary}
                </Badge>
              </>
            )}
          </div>
        </div>
      </div>

      {blocked && (
        <div className="mx-3 mb-3 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-2 text-[11px] text-destructive">
          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span>{t("videos.encryptionBlocked")}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
        <Button
          size="sm"
          variant="default"
          onClick={auto.triggerDownload}
          disabled={downloading || blocked}
          className="gap-1.5"
        >
          {checking ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          {checking ? t("videos.checkingEncryption") : t("videos.download")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="gap-1.5"
          onClick={() => setAdvancedOpen((v) => !v)}
        >
          <Sliders className="h-3.5 w-3.5" />
          {advancedOpen ? t("videos.hideAdvanced") : t("videos.advanced")}
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform",
              advancedOpen ? "rotate-180" : ""
            )}
          />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto gap-1.5"
          onClick={copyUrl}
          aria-label={t("videos.copyUrl")}
        >
          <Copy className="h-3.5 w-3.5" />
          {copied ? t("videos.copied") : t("videos.copyUrl")}
        </Button>
      </div>

      {advancedOpen && (
        <div className="border-t border-border/60 bg-muted/30">
          <PlaylistModule id={playlist.id} />
        </div>
      )}

      {jobs.length > 0 && (
        <div className="border-t border-border/60 px-3 py-2 space-y-2">
          {jobs.map((job) => (
            <JobModule key={job.id} id={job.id} />
          ))}
        </div>
      )}
    </Card>
  );
};

export default VideoCard;
