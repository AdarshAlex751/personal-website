import type { Painter } from "../SceneCanvas";
import type { SceneKey } from "@/lib/content";
import { paintAgentTest } from "./agentTest";
import { paintNoir } from "./noir";
import { paintDistro } from "./distro";
import { paintTuya } from "./tuya";
import { paintLeRobot } from "./lerobot";
import { paintMyRide } from "./myride";
import { paintKpmg } from "./kpmg";
import { paintTown } from "./town";

export const SCENES: Record<SceneKey, Painter> = {
  agentTest: paintAgentTest,
  noir: paintNoir,
  distro: paintDistro,
  tuya: paintTuya,
  lerobot: paintLeRobot,
  myride: paintMyRide,
  kpmg: paintKpmg,
  town: paintTown,
};
