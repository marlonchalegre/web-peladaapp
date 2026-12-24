export type MatchTabKey = "live" | "standings" | "sumula" | "support";

export interface MatchTab {
  key: MatchTabKey;
  labelKey: string;
  testId: string;
}

export const MATCH_TABS: MatchTab[] = [
  {
    key: "live",
    labelKey: "peladas.matches.dashboard_tab",
    testId: "pill-tab-live",
  },
  {
    key: "standings",
    labelKey: "peladas.panel.standings.title",
    testId: "pill-tab-standings",
  },
  {
    key: "sumula",
    labelKey: "peladas.timeline.title",
    testId: "pill-tab-sumula",
  },
  {
    key: "support",
    labelKey: "peladas.support_lineup.tab_title",
    testId: "tab-support-lineup",
  },
];

/** Reads `?tab=`; anything unknown falls back to the match itself. */
export const matchTabFromParam = (param: string | null): MatchTabKey =>
  MATCH_TABS.find((tab) => tab.key === param)?.key ?? "live";
