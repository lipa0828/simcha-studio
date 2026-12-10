import type { Template } from "./types";

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
  at: string;
};

export type DesignIdea = {
  id: string;
  title: string;
  brief: string;
  category: string;
  preset: string;
  at: string;
};

export type PendingDelete = {
  id: string;
  name: string;
  at: string;
};

export type DraftRecord = {
  id: string;
  template: Template;
  summary: string;
  baseId?: string;
  at: string;
};

export type HistoryItem = {
  id: string;
  at: string;
  summary: string;
  source: string;
  current: boolean;
};

export type AssistantState = {
  configured: boolean;
  mock: boolean;
  model: string;
  baseHost: string;
  imageModel: string;
  chat: ChatTurn[];
  drafts: DraftRecord[];
  hidden: { id: string; name: string; category: string }[];
  pendingDeletes: PendingDelete[];
  ideas: DesignIdea[];
  undoCount: number;
  history: HistoryItem[];
};
