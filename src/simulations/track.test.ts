import { describe, expect, it } from "vitest";

import { adjustTrack, applyEdit, type TrackEdit } from "./track";

const track = { startPosition: -20, initialPosition: 0, finalPosition: 20 };

describe("adjustTrack", () => {
  it("não mexe na pista enquanto Aline cabe nela", () => {
    expect(adjustTrack(track, "initialPosition", 15)).toEqual({
      startPosition: -20,
      initialPosition: 15,
      finalPosition: 20,
    });
  });

  it("aumenta o fim quando Aline passa dele", () => {
    expect(adjustTrack(track, "initialPosition", 40)).toEqual({
      startPosition: -20,
      initialPosition: 40,
      finalPosition: 40,
    });
  });

  it("recua o início quando Aline fica antes dele", () => {
    expect(adjustTrack(track, "initialPosition", -25)).toEqual({
      startPosition: -25,
      initialPosition: -25,
      finalPosition: 20,
    });
  });

  it("leva Aline junto quando a pista encolhe", () => {
    expect(adjustTrack(track, "startPosition", 5).initialPosition).toBe(5);
    expect(adjustTrack(track, "finalPosition", -5).initialPosition).toBe(-5);
  });

  it("não tira Aline do lugar se a pista ficar ao contrário", () => {
    expect(adjustTrack(track, "startPosition", 60)).toEqual({
      startPosition: 60,
      initialPosition: 0,
      finalPosition: 20,
    });
  });
});

describe("applyEdit", () => {
  const start: TrackEdit = { track, field: null, before: track };

  it("o que foi digitado no meio do caminho não deixa rastro", () => {
    // digitou 400, apagou um zero e ficou com 40
    const typed400 = applyEdit(start, "initialPosition", 400);
    const typed40 = applyEdit(typed400, "initialPosition", 40);

    expect(typed400.track.finalPosition).toBe(400);
    expect(typed40.track.finalPosition).toBe(40);
  });

  it("ao mudar de campo, parte do que está na tela", () => {
    const moved = applyEdit(start, "initialPosition", 40);
    const resized = applyEdit(moved, "startPosition", -10);

    expect(resized.track).toEqual({
      startPosition: -10,
      initialPosition: 40,
      finalPosition: 40,
    });
  });
});
