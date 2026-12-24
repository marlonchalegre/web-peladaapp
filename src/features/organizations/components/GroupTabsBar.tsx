import { useTranslation } from "react-i18next";
import type { OrganizationFeatureFlags } from "../../../shared/api/endpoints";
import SubNav, {
  type SubNavItem,
} from "../../../shared/components/layout/SubNav";

export type GroupTabKey =
  "agenda" | "roster" | "statistics" | "finance" | "settings";

interface GroupTabsBarProps {
  orgId: string;
  orgName: string;
  active: GroupTabKey;
  playersCount?: number;
  financePending?: number;
  isAdmin?: boolean;
  featureFlags?: OrganizationFeatureFlags | null;
}

/** The five places of a group, the same on phone and desktop. */
export default function GroupTabsBar({
  orgId,
  orgName,
  active,
  playersCount,
  financePending,
  isAdmin = false,
  featureFlags,
}: GroupTabsBarProps) {
  const { t } = useTranslation();
  const base = `/organizations/${orgId}`;

  const items: SubNavItem[] = [
    {
      key: "agenda",
      label: t("organizations.tabs.agenda", "Agenda"),
      to: base,
    },
    {
      key: "roster",
      label: t("organizations.tabs.roster", "Elenco"),
      to: `${base}/management?tab=members`,
      count: playersCount,
    },
    {
      key: "statistics",
      label: t("organizations.tabs.statistics", "Estatísticas"),
      to: `${base}/statistics`,
      disabled: featureFlags?.org_statistics === false,
      testId: "org-statistics-button",
    },
  ];
  if (isAdmin) {
    items.push(
      {
        key: "finance",
        label: t("organizations.tabs.finance", "Financeiro"),
        to: `${base}/management?tab=finance`,
        count: financePending,
      },
      {
        key: "settings",
        label: t("organizations.tabs.settings", "Ajustes"),
        to: `${base}/management?tab=settings`,
        testId: "org-management-button",
      },
    );
  }

  return (
    <SubNav
      label={t("organizations.tabs.aria_label", "Seções do grupo")}
      // The agenda already opens with the group's name as its heading.
      title={active === "agenda" ? t("navigation.groups", "Grupos") : orgName}
      backTo="/groups"
      backLabel={t("navigation.groups", "Grupos")}
      items={items}
      active={active}
    />
  );
}
