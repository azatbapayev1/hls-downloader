import { Playlist, PlaylistStatus } from "@hls-downloader/core/lib/entities";
import { RootState } from "@hls-downloader/core/lib/store/root-reducer";
import {
  levelsSlice,
  playlistsSlice,
} from "@hls-downloader/core/lib/store/slices";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

interface ReturnType {
  playlists: Playlist[];
  clearPlaylists: () => void;
  directURI: string;
  setDirectURI: (uri: string) => void;
  addDirectPlaylist: () => void;
  showAddUrl: boolean;
  toggleAddUrl: () => void;
}

function isPlaylist(playlist: Playlist | null): playlist is Playlist {
  return playlist !== null;
}

const useHomeController = (): ReturnType => {
  const [directURI, setDirectURI] = useState("");
  const [showAddUrl, setShowAddUrl] = useState(false);
  const dispatch = useDispatch();

  const playlistsRecord = useSelector<
    RootState,
    Record<string, Playlist | null>
  >((state) => state.playlists.playlists);
  const playlistsStatusRecord = useSelector<
    RootState,
    Record<string, PlaylistStatus | null>
  >((state) => state.playlists.playlistsStatus);

  function clearPlaylists() {
    dispatch(levelsSlice.actions.clear());
    dispatch(playlistsSlice.actions.clearPlaylists());
  }

  function addDirectPlaylist() {
    if (!directURI) return;
    dispatch(
      playlistsSlice.actions.addPlaylist({
        id: directURI,
        uri: directURI,
        createdAt: Date.now(),
        initiator: "Direct",
      })
    );
    setDirectURI("");
    setShowAddUrl(false);
  }

  const playlists = Object.values(playlistsRecord)
    .filter(isPlaylist)
    .filter(
      (playlist) =>
        playlistsStatusRecord[playlist.id]?.status === "ready" ||
        playlist.initiator === "Direct"
    );

  playlists.sort((a, b) => b.createdAt - a.createdAt);

  return {
    playlists,
    clearPlaylists,
    directURI,
    setDirectURI,
    addDirectPlaylist,
    showAddUrl,
    toggleAddUrl: () => setShowAddUrl((v) => !v),
  };
};

export default useHomeController;
