import { useTranslation } from "react-i18next";
import SubNav, {
  type SubNavItem,
} from "../../../shared/components/layout/SubNav";

export type PeladaTabKey =
  "attendance" | "teams" | "matches" | "voting" | "results";

export interface PeladaTabsBarProps {
  peladaId: string;
  /** Group this pelada belongs to; the back button returns to it. */
  orgId?: string;
  orgName?: string;
  dayStr?: string | number;
  monthStr?: string | number;
  dateStr?: string;
  active: PeladaTabKey;
  confirmedCount?: number;
  totalConfirmed?: number;
  isPeladaOpen?: boolean;
  status?: "open" | "closed" | string | null;
}

/** The path of a pelada, from the list to the match report. */
export default function PeladaTabsBar({
  peladaId,
  orgId,
  orgName,
  dayStr,
  monthStr,
  dateStr,
  active,
  confirmedCount,
  totalConfirmed,
  isPeladaOpen,
  status,
}: PeladaTabsBarProps) {
  const { t } = useTranslation();
  const isOpen = isPeladaOpen ?? (status ? status === "open" : true);
  const base = `/peladas/${peladaId}`;
  const date = dateStr ?? (dayStr && monthStr ? `${dayStr}/${monthStr}` : "");
  const name = date ? `Pelada ${date}` : "Pelada";

  const items: SubNavItem[] = [
    {
      key: "attendance",
      label: t("peladas.tabs.attendance"),
      to: `${base}/attendance`,
      count: confirmedCount ?? totalConfirmed,
    },
    { key: "teams", label: t("peladas.tabs.teams"), to: base },
    {
      key: "matches",
      label: t("peladas.tabs.matches"),
      to: isOpen ? `${base}/build-schedule` : `${base}/matches`,
    },
    {
      key: "voting",
      label: t("peladas.tabs.voting"),
      to: `${base}/voting`,
    },
    {
      key: "results",
      label: t("peladas.tabs.results"),
      to: `${base}/matches?tab=sumula`,
    },
  ];

  return (
    <SubNav
      label={t("peladas.tabs.aria_label")}
      title={orgName ? `${orgName}, ${name.toLowerCase()}` : name}
      backTo={orgId ? `/organizations/${orgId}` : "/home"}
      backLabel={orgName}
      items={items}
      active={active}
    />
  );
}
