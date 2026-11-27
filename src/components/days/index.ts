import type { ComponentType } from "react";
import { Day1 } from "./Day1";
import { Day2 } from "./Day2";
import { Day3 } from "./Day3";
import { Day4 } from "./Day4";
import { Day5 } from "./Day5";
import { Day6 } from "./Day6";
import { Day7 } from "./Day7";
import { Day8 } from "./Day8";
import { Day9 } from "./Day9";
import { Day10 } from "./Day10";
import { Day11 } from "./Day11";
import { Day12 } from "./Day12";
import { Day13 } from "./Day13";
import { Day14 } from "./Day14";
import { Day15 } from "./Day15";
import { Day16 } from "./Day16";
import { Day17 } from "./Day17";
import { Day18 } from "./Day18";
import { Day19 } from "./Day19";

/** What appears behind each door, by day number. Days without an entry show only their sticker. */
export const DAY_CONTENT: Partial<Record<number, ComponentType>> = {
  1: Day1,
  2: Day2,
  3: Day3,
  4: Day4,
  5: Day5,
  6: Day6,
  7: Day7,
  8: Day8,
  9: Day9,
  10: Day10,
  11: Day11,
  12: Day12,
  13: Day13,
  14: Day14,
  15: Day15,
  16: Day16,
  17: Day17,
  18: Day18,
  19: Day19,
};
