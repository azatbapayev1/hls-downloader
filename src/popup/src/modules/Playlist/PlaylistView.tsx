import {
  Level,
  Playlist,
  PlaylistStatus,
} from "@hls-downloader/core/lib/entities";
import { Button } from "@hls-downloader/design-system";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Video, Music2, Subtitles, Clipboard, Loader2 } from "lucide-react";
import { formatBytes } from "../../utils/format-bytes";

interface Props {
  playlist?: Playlist | null;
  status: PlaylistStatus | null;
  videoLevels: Level[];
  audioLevels: Level[];
  subtitleLevels: Level[];
  selectedVideoId?: string;
  selectedAudioId?: string;
  selectedSubtitleId?: string;
  onSelectVideo: (id: string) => void;
  onSelectAudio: (id: string) => void;
  onSelectSubtitle: (id: string) => void;
  onDownload: () => void;
  canDownload: boolean;
  onBack?: () => void;
  encryptionSummaries: {
    label: string;
    supported: boolean;
    method: string | null;
    keyUris: string[];
    pending: boolean;
    message?: string;
  }[];
  inspectionPending: boolean;
  encryptionBlocked: boolean;
  estimate?: {
    expectedBytes?: number;
    storedBytes?: number;
    totalFragments?: number;
  };
}

const PlaylistView = ({
  videoLevels,
  audioLevels,
  subtitleLevels,
  selectedVideoId,
  selectedAudioId,
  selectedSubtitleId,
  onSelectVideo,
  onSelectAudio,
  onSelectSubtitle,
  onDownload,
  canDownload,
  status,
  inspectionPending,
  encryptionBlocked,
  estimate,
}: Props) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState<"video" | "audio" | "subtitle" | null>(
    null
  );
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (!status) {
    return null;
  }

  if (status.status === "fetching") {
    return (
      <div className="flex items-center text-xs text-muted-foreground p-3">
        <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
        {t("videos.loading")}
      </div>
    );
  }

  if (status.status !== "ready") {
    return null;
  }

  const selectedVideo = videoLevels.find((v) => v.id === selectedVideoId);
  const selectedAudio = audioLevels.find((a) => a.id === selectedAudioId);
  const selectedSubtitle = subtitleLevels.find(
    (s) => s.id === selectedSubtitleId
  );

  function copy(value: string | undefined, kind: "video" | "audio" | "subtitle") {
    if (!value) return;
    if (copyTimeout.current) clearTimeout(copyTimeout.current);
    void navigator.clipboard?.writeText(value);
    setCopied(kind);
    copyTimeout.current = setTimeout(() => setCopied(null), 1200);
  }

  function videoDetails(item: Level) {
    return [
      item.width && item.height ? `${item.width}×${item.height}` : undefined,
      item.bitrate ? `${(item.bitrate / 1024 / 1024).toFixed(1)} mbps` : undefined,
      item.fps ? `${item.fps} fps` : undefined,
    ]
      .filter(Boolean)
      .join(" · ");
  }

  function audioDetails(item: Level) {
    return [
      item.language,
      item.name && item.name !== item.language ? item.name : undefined,
      item.channels ? `${item.channels}ch` : undefined,
      item.bitrate ? `${(item.bitrate / 1024 / 1024).toFixed(1)} mbps` : undefined,
      item.isDefault ? "default" : undefined,
    ]
      .filter(Boolean)
      .join(" · ");
  }

  function subtitleDetails(item: Level) {
    return [
      item.language,
      item.name && item.name !== item.language ? item.name : undefined,
      item.characteristics,
    ]
      .filter(Boolean)
      .join(" · ");
  }

  return (
    <div className="flex flex-col gap-2.5 p-3 text-xs">
      {videoLevels.length > 0 && (
        <Row icon={<Video className="h-3.5 w-3.5" />} label="Video">
          <select
            className="flex-1 h-8 px-2 text-xs bg-background border rounded-md min-w-0"
            value={selectedVideoId ?? ""}
            onChange={(e) => onSelectVideo(e.target.value)}
          >
            {videoLevels.map((item) => (
              <option key={item.id} value={item.id}>
                {videoDetails(item) || item.id}
              </option>
            ))}
          </select>
          <CopyButton
            onClick={() => copy(selectedVideo?.uri, "video")}
            disabled={!selectedVideo?.uri}
            copied={copied === "video"}
          />
        </Row>
      )}

      {audioLevels.length > 0 && (
        <Row icon={<Music2 className="h-3.5 w-3.5" />} label="Audio">
          <select
            className="flex-1 h-8 px-2 text-xs bg-background border rounded-md min-w-0"
            value={selectedAudioId ?? ""}
            onChange={(e) => onSelectAudio(e.target.value)}
          >
            {audioLevels.map((item) => (
              <option key={item.id} value={item.id}>
                {audioDetails(item) || item.id}
              </option>
            ))}
          </select>
          <CopyButton
            onClick={() => copy(selectedAudio?.uri, "audio")}
            disabled={!selectedAudio?.uri}
            copied={copied === "audio"}
          />
        </Row>
      )}

      {subtitleLevels.length > 0 && (
        <Row icon={<Subtitles className="h-3.5 w-3.5" />} label="CC">
          <select
            className="flex-1 h-8 px-2 text-xs bg-background border rounded-md min-w-0"
            value={selectedSubtitleId ?? ""}
            onChange={(e) => onSelectSubtitle(e.target.value)}
          >
            <option value="">—</option>
            {subtitleLevels.map((item) => (
              <option key={item.id} value={item.id}>
                {subtitleDetails(item) || item.id}
              </option>
            ))}
          </select>
          <CopyButton
            onClick={() => copy(selectedSubtitle?.uri, "subtitle")}
            disabled={!selectedSubtitle?.uri}
            copied={copied === "subtitle"}
          />
        </Row>
      )}

      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-muted-foreground">
          {estimate?.expectedBytes !== undefined
            ? `~${formatBytes(estimate.expectedBytes)}`
            : ""}
        </span>
        <Button
          size="sm"
          variant="default"
          disabled={!canDownload}
          onClick={onDownload}
        >
          {inspectionPending
            ? t("videos.checkingEncryption")
            : encryptionBlocked
            ? t("videos.encryptionBlocked")
            : t("videos.download")}
        </Button>
      </div>
    </div>
  );
};

const Row = ({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-center gap-2">
    <div className="flex items-center gap-1 w-14 shrink-0 text-muted-foreground">
      {icon}
      <span className="text-[11px]">{label}</span>
    </div>
    {children}
  </div>
);

const CopyButton = ({
  onClick,
  disabled,
  copied,
}: {
  onClick: () => void;
  disabled?: boolean;
  copied?: boolean;
}) => (
  <Button
    type="button"
    size="icon"
    variant="ghost"
    className="h-8 w-8 shrink-0"
    disabled={disabled}
    onClick={onClick}
    aria-label="Copy URL"
  >
    <Clipboard className={`h-3.5 w-3.5 ${copied ? "text-primary" : ""}`} />
  </Button>
);

export default PlaylistView;
