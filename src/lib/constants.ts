import { FlyerSize } from "./types";

export const FLYER_SIZES: FlyerSize[] = [
  {
    id: "letter",
    name: "Letter",
    width: 8.5,
    height: 11,
    unit: "in",
    aspectRatio: "17/22",
  },
  {
    id: "poster",
    name: "Poster",
    width: 11,
    height: 17,
    unit: "in",
    aspectRatio: "11/17",
  },
  {
    id: "ig-square",
    name: "Instagram Square",
    width: 1080,
    height: 1080,
    unit: "px",
    aspectRatio: "1/1",
  },
  {
    id: "ig-story",
    name: "Instagram Story",
    width: 1080,
    height: 1920,
    unit: "px",
    aspectRatio: "9/16",
  },
  {
    id: "fb-cover",
    name: "Facebook Cover",
    width: 820,
    height: 312,
    unit: "px",
    aspectRatio: "205/78",
  },
];
