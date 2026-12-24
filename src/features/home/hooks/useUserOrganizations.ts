import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import { api } from "../../../shared/api/client";
import { createApi } from "../../../shared/api/endpoints";

const endpoints = createApi(api);

export type OrganizationWithRole = {
  id: string;
  name: string;
  role: "admin" | "player";
};

/** The groups of the signed-in player, split by role. */
export function useUserOrganizations() {
  const { user, refreshUser } = useAuth();
  const { t } = useTranslation();
  const [adminOrgs, setAdminOrgs] = useState<OrganizationWithRole[]>([]);
  const [memberOrgs, setMemberOrgs] = useState<OrganizationWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrganizations = useCallback(async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const userOrgs = await endpoints.listUserOrganizations(user.id);
      if (!Array.isArray(userOrgs)) {
        throw new Error(t("home.error.invalid_format_org_list"));
      }
      setAdminOrgs(userOrgs.filter((org) => org.role === "admin"));
      setMemberOrgs(userOrgs.filter((org) => org.role === "player"));
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("home.error.load_failed"),
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id, t]);

  const createOrganization = useCallback(
    async (name: string) => {
      await endpoints.createOrganization(name);
      await refreshUser();
      fetchOrganizations();
    },
    [fetchOrganizations, refreshUser],
  );

  return {
    adminOrgs,
    memberOrgs,
    loading,
    setLoading,
    error,
    fetchOrganizations,
    createOrganization,
  };
}
