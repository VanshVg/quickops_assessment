import { Skill, UnassignedReason } from "@/database/types";

export const PRIORITY_LABELS: Record<number, string> = {
  1: "High",
  2: "Medium",
  3: "Low",
};

export const PRIORITY_COLORS: Record<number, string> = {
  1: "bg-red-100 text-red-700",
  2: "bg-yellow-100 text-yellow-700",
  3: "bg-gray-100 text-gray-600",
};

export const REASON_LABELS: Record<UnassignedReason, string> = {
  [UnassignedReason.NoMatchingSkill]: "No agent has this skill",
  [UnassignedReason.NoCapacity]: "No agent has enough capacity",
};

export const NOT_RUN_LABEL = "Not run yet";

export const SKILL_OPTIONS = Object.values(Skill);

export const PRIORITY_OPTIONS = [1, 2, 3];

export const EFFORT_OPTIONS = [1, 2, 3, 4, 5];
