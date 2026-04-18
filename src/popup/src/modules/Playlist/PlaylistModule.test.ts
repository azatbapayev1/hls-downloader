import { describe, it, expect } from "vitest";
import { Level } from "@hls-downloader/core/lib/entities";
import {
  selectBestVideoLevel,
  selectPreferredAudioLevel,
} from "./PlaylistModule";

const createAudioLevel = (id: string, props: Partial<Level> = {}): Level =>
  ({
    type: "audio",
    id,
    playlistID: "p1",
    uri: `${id}.m3u8`,
    ...props,
  } as Level);

const createVideoLevel = (id: string, props: Partial<Level> = {}): Level =>
  ({
    type: "stream",
    id,
    playlistID: "p1",
    uri: `${id}.m3u8`,
    ...props,
  } as Level);

describe("selectBestVideoLevel", () => {
  it("returns undefined for empty input", () => {
    expect(selectBestVideoLevel([])).toBeUndefined();
    expect(selectBestVideoLevel(undefined as unknown as Level[])).toBeUndefined();
  });

  it("picks the highest-bitrate level", () => {
    const levels = [
      createVideoLevel("v1", { width: 640, height: 360, bitrate: 800_000 }),
      createVideoLevel("v2", { width: 1920, height: 1080, bitrate: 5_000_000 }),
      createVideoLevel("v3", { width: 1280, height: 720, bitrate: 2_500_000 }),
    ];
    expect(selectBestVideoLevel(levels)).toBe("v2");
  });

  it("breaks ties on width", () => {
    const levels = [
      createVideoLevel("v1", { width: 1280, height: 720, bitrate: 3_000_000 }),
      createVideoLevel("v2", { width: 1920, height: 1080, bitrate: 3_000_000 }),
    ];
    expect(selectBestVideoLevel(levels)).toBe("v2");
  });
});

describe("selectPreferredAudioLevel", () => {
  it("prefers languages in user priority list", () => {
    const levels = [
      createAudioLevel("a1", { language: "spa", isDefault: true }),
      createAudioLevel("a2", { language: "eng" }),
    ];

    const result = selectPreferredAudioLevel(levels, "eng");
    expect(result).toBe("a2");
  });

  it("falls back to default then autoselect", () => {
    const levels = [
      createAudioLevel("a1", { language: "deu", autoSelect: true }),
      createAudioLevel("a2", { language: "deu", isDefault: true }),
      createAudioLevel("a3", { language: "deu" }),
    ];

    const result = selectPreferredAudioLevel(levels, null);
    expect(result).toBe("a2");
  });
});
