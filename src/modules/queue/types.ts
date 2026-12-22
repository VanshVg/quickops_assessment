export interface INotice {
  type: "success" | "error";
  text: string;
}

export interface IRequestForm {
  title: string;
  priority: string;
  skill: string;
  effortPoints: string;
}
