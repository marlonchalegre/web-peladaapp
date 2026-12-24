import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Alert } from "@mui/material";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import { useOrganizationStatistics } from "../hooks/useOrganizationStatistics";
import { useAuth } from "../../../app/providers/AuthContext";
import ImportStatsDialog from "../components/ImportStatsDialog";
import ExportStatsDialog from "../components/ExportStatsDialog";
import GroupTabsBar from "../components/GroupTabsBar";
import StatisticsView from "../components/stats/StatisticsView";
import { api } from "../../../shared/api/client";
import { createApi, type WeeklyPresence } from "../../../shared/api/endpoints";

const endpoints = createApi(api);

export default function OrganizationStatisticsPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const orgId = id!;
  const { user } = useAuth();

  const {
    org,
    year,
    setYear,
    error,
    stats,
    sortedStats,
    players,
    handleImport,
  } = useOrganizationStatistics(orgId);

  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [weeklyPresence, setWeeklyPresence] = useState<WeeklyPresence[]>([]);

  useEffect(() => {
    if (!orgId) return;
    let active = true;
    endpoints
      .getWeeklyPresence(orgId, 12)
      .then((data) => {
        if (active) setWeeklyPresence(data);
      })
      .catch(() => {
        if (active) setWeeklyPresence([]);
      });
    return () => {
      active = false;
    };
  }, [orgId]);

  useEffect(() => {
    if (!orgId || !user) return;
    const userIsAdmin = user.admin_orgs?.includes(orgId) ?? false;

    setIsAdmin(userIsAdmin);

    endpoints.listAdminsByOrganization(orgId).then((admins) => {
      if (admins.some((a) => a.user_id === user.id)) {
        setIsAdmin(true);
      }
    });
  }, [orgId, user]);

  const years = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i,
  );

  if (error)
    return (
      <Container sx={{ pt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  if (!org) return <Loading message={t("common.loading")} />;

  return (
    <>
      <GroupTabsBar
        orgId={orgId}
        orgName={org.name}
        active="statistics"
        isAdmin={isAdmin}
      />
      <StatisticsView
        stats={stats}
        weeklyPresence={weeklyPresence}
        year={year}
        years={years}
        onYearChange={setYear}
        userId={user?.id}
        isAdmin={isAdmin}
        onOpenImport={() => setImportOpen(true)}
        onOpenExport={() => setExportOpen(true)}
      />
      <ImportStatsDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
        players={players}
        defaultYear={year}
      />
      <ExportStatsDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        stats={sortedStats}
        year={year}
      />
    </>
  );
}
