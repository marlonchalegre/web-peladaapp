import type { GroupTabKey } from "../components/GroupTabsBar";

export type ManagementSectionKey =
  | "members"
  | "waitlist"
  | "substitutions"
  | "ratings"
  | "finance"
  | "settings"
  | "invitations"
  | "admins"
  | "waha";

interface ManagementSection {
  key: ManagementSectionKey;
  /** Tab of the group this section lives under. */
  group: GroupTabKey;
  labelKey: string;
  adminOnly: boolean;
}

const label = (name: string) => `organizations.management.sections.${name}`;

export const MANAGEMENT_SECTIONS: ManagementSection[] = [
  {
    key: "members",
    group: "roster",
    labelKey: label("members"),
    adminOnly: false,
  },
  {
    key: "waitlist",
    group: "roster",
    labelKey: label("waitlist"),
    adminOnly: true,
  },
  {
    key: "substitutions",
    group: "roster",
    labelKey: label("substitutions"),
    adminOnly: false,
  },
  {
    key: "ratings",
    group: "roster",
    labelKey: label("ratings"),
    adminOnly: true,
  },
  {
    key: "finance",
    group: "finance",
    labelKey: label("finance"),
    adminOnly: true,
  },
  {
    key: "settings",
    group: "settings",
    labelKey: label("general"),
    adminOnly: true,
  },
  {
    key: "invitations",
    group: "settings",
    labelKey: label("invitations"),
    adminOnly: true,
  },
  {
    key: "admins",
    group: "settings",
    labelKey: label("admins"),
    adminOnly: true,
  },
  { key: "waha", group: "settings", labelKey: label("waha"), adminOnly: true },
];

const DEFAULT_SECTION = MANAGEMENT_SECTIONS[0];

/** Section asked for in the URL, or the first one when it is not allowed. */
export function resolveManagementSection(
  requested: string | null,
  isAdmin: boolean,
): ManagementSection {
  const match = MANAGEMENT_SECTIONS.find(
    (section) => section.key === requested,
  );
  return match && (isAdmin || !match.adminOnly) ? match : DEFAULT_SECTION;
}
