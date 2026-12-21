export enum Skill {
  Api = "api",
  Ui = "ui",
  Data = "data",
  Security = "security",
}

export enum UnassignedReason {
  NoMatchingSkill = "no_matching_skill",
  NoCapacity = "no_capacity",
}

export interface IAgent {
  id: string;
  name: string;
  skills: Skill[];
  capacityPoints: number;
  remainingCapacity: number;
}

export interface IRequest {
  id: string;
  title: string;
  priority: number;
  skill: Skill;
  effortPoints: number;
  createdAt: string;
  assignedAgentId: string | null;
  assignedAgentName: string | null;
  unassignedReason: UnassignedReason | null;
}

export interface ICreateRequest {
  title: string;
  priority: number;
  skill: Skill;
  effortPoints: number;
}
