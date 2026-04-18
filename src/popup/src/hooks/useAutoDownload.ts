import { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Level, PlaylistStatus } from "@hls-downloader/core/lib/entities";
import { RootState } from "@hls-downloader/core/lib/store/root-reducer";
import {
  ILevelInspectionsState,
  levelInspectionsSlice,
  levelsSlice,
} from "@hls-downloader/core/lib/store/slices";
import {
  selectBestVideoLevel,
  selectPreferredAudioLevel,
} from "../modules/Playlist/PlaylistModule";

export type AutoDownloadState =
  | "loading"
  | "checking"
  | "blocked"
  | "ready"
  | "missing";

export interface AutoDownloadResult {
  state: AutoDownloadState;
  videoId?: string;
  audioId?: string;
  height?: number;
  bitrate?: number;
  fps?: number;
  audioLanguage?: string;
  triggerDownload: () => void;
}

export function useAutoDownload(playlistId: string): AutoDownloadResult {
  const dispatch = useDispatch();

  const status = useSelector<RootState, PlaylistStatus | null>(
    (state) => state.playlists.playlistsStatus[playlistId] ?? null
  );
  const levels = useSelector<RootState, Level[]>((state) => {
    return Object.values(state.levels.levels)
      .flatMap((l) => (l ? [l] : []))
      .filter((l) => l.playlistID === playlistId);
  });
  const inspections = useSelector<RootState, ILevelInspectionsState>(
    (state) => state.levelInspections
  );
  const preferredAudioLanguage = useSelector<RootState, string | null>(
    (state) => state.config.preferredAudioLanguage
  );

  const videoLevels = useMemo(
    () => levels.filter((l) => l.type === "stream"),
    [levels]
  );
  const audioLevels = useMemo(
    () => levels.filter((l) => l.type === "audio"),
    [levels]
  );

  const videoId = useMemo(() => selectBestVideoLevel(videoLevels), [videoLevels]);

  const selectedVideo = useMemo(
    () => videoLevels.find((v) => v.id === videoId),
    [videoLevels, videoId]
  );

  const filteredAudio = useMemo(() => {
    if (!selectedVideo?.audioGroupId) return audioLevels;
    return audioLevels.filter(
      (a) => a.groupId === selectedVideo.audioGroupId
    );
  }, [audioLevels, selectedVideo]);

  const audioId = useMemo(
    () => selectPreferredAudioLevel(filteredAudio, preferredAudioLanguage),
    [filteredAudio, preferredAudioLanguage]
  );

  const requiresAudio = !!selectedVideo?.audioGroupId && filteredAudio.length > 0;
  const hasMedia = videoLevels.length > 0 || audioLevels.length > 0;

  useEffect(() => {
    if (
      videoId &&
      inspections.status[videoId] !== "pending" &&
      !inspections.inspections[videoId]
    ) {
      dispatch(levelInspectionsSlice.actions.inspect({ levelId: videoId }));
    }
  }, [videoId, inspections, dispatch]);

  useEffect(() => {
    if (
      audioId &&
      inspections.status[audioId] !== "pending" &&
      !inspections.inspections[audioId]
    ) {
      dispatch(levelInspectionsSlice.actions.inspect({ levelId: audioId }));
    }
  }, [audioId, inspections, dispatch]);

  const videoInspection = videoId ? inspections.inspections[videoId] : null;
  const audioInspection = audioId ? inspections.inspections[audioId] : null;

  const inspectionPending =
    (videoId && inspections.status[videoId] === "pending") ||
    (audioId && inspections.status[audioId] === "pending");

  const blocked =
    (videoInspection && videoInspection.supported === false) ||
    (audioInspection && audioInspection.supported === false);

  const playlistFetching = status?.status === "fetching";

  let derivedState: AutoDownloadState;
  if (playlistFetching) {
    derivedState = "loading";
  } else if (!hasMedia) {
    derivedState = "missing";
  } else if (blocked) {
    derivedState = "blocked";
  } else if (inspectionPending) {
    derivedState = "checking";
  } else {
    derivedState = "ready";
  }

  const triggerDownload = useCallback(() => {
    if (derivedState !== "ready" || !videoId) return;
    dispatch(
      levelsSlice.actions.download({
        levelID: videoId,
        audioLevelID: requiresAudio ? audioId : undefined,
        subtitleLevelID: undefined,
      })
    );
  }, [derivedState, videoId, audioId, requiresAudio, dispatch]);

  return {
    state: derivedState,
    videoId,
    audioId: requiresAudio ? audioId : undefined,
    height: selectedVideo?.height,
    bitrate: selectedVideo?.bitrate,
    fps: selectedVideo?.fps,
    audioLanguage: filteredAudio.find((a) => a.id === audioId)?.language,
    triggerDownload,
  };
}
