import React from "react";
import { useTranslation } from "react-i18next";
import { Playlist } from "@hls-downloader/core/lib/entities";
import {
  Button,
  Input,
  ScrollArea,
} from "@hls-downloader/design-system";
import { Plus, Trash2, Inbox, X } from "lucide-react";
import VideoCard from "../../components/VideoCard";

interface Props {
  playlists: Playlist[];
  clearPlaylists: () => void;
  directURI: string;
  setDirectURI: (uri: string) => void;
  addDirectPlaylist: () => void;
  showAddUrl: boolean;
  toggleAddUrl: () => void;
}

const HomeView = ({
  playlists,
  clearPlaylists,
  directURI,
  setDirectURI,
  addDirectPlaylist,
  showAddUrl,
  toggleAddUrl,
}: Props) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col px-4 pb-4 pt-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Button
          size="sm"
          variant="ghost"
          className="gap-1.5 text-xs"
          onClick={toggleAddUrl}
        >
          {showAddUrl ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          {t("videos.addUrl")}
        </Button>
        {playlists.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            className="gap-1.5 text-xs"
            onClick={clearPlaylists}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t("videos.clear")}
          </Button>
        )}
      </div>

      {showAddUrl && (
        <div className="flex items-center gap-2">
          <Input
            type="text"
            placeholder={t("videos.pasteUrl")}
            value={directURI}
            onChange={(e) => setDirectURI(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addDirectPlaylist();
            }}
            className="flex-1 h-8 text-sm"
            autoFocus
          />
          <Button
            size="sm"
            variant="default"
            onClick={addDirectPlaylist}
            disabled={!directURI}
          >
            {t("videos.add")}
          </Button>
        </div>
      )}

      {playlists.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-12">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
            <Inbox className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-semibold">{t("videos.empty")}</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-[280px]">
            {t("videos.emptyHint")}
          </p>
        </div>
      ) : (
        <ScrollArea className="h-[calc(600px-9rem)] -mx-2 px-2">
          <div className="space-y-2">
            {playlists.map((playlist) => (
              <VideoCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};

export default HomeView;
