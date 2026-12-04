import type { Project, Word } from "../types";
import { PLAN as demoPlan } from "./demo/plan";
import demoWords from "./demo/captions.json";
import { PLAN as thmPlan } from "./thm/plan";
import thmWords from "./thm/captions.json";

/**
 * Senarai projek. Setiap satu muncul sebagai Composition dalam Remotion Studio.
 * Projek baru: salin folder demo/, ubah plan.ts & captions.json, kemudian tambah di sini.
 */
export const PROJECTS: Project[] = [
  { id: "Demo", plan: demoPlan, words: demoWords as Word[] },
  { id: "THM", plan: thmPlan, words: thmWords as Word[] },
];
