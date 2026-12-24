import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../app/providers/AuthContext";
import { api } from "../../../shared/api/client";
import {
  createApi,
  type Pelada,
  type OrganizationInvitation,
  type AttendanceStatus,
} from "../../../shared/api/endpoints";
import { useUserOrganizations } from "./useUserOrganizations";

const endpoints = createApi(api);

export type { OrganizationWithRole } from "./useUserOrganizations";

export function useHomeDashboard() {
  const { user } = useAuth();
  const {
    adminOrgs,
    memberOrgs,
    loading,
    setLoading,
    error,
    fetchOrganizations,
    createOrganization,
  } = useUserOrganizations();
  const [pendingInvitations, setPendingInvitations] = useState<
    OrganizationInvitation[]
  >([]);

  const [peladas, setPeladas] = useState<Pelada[]>([]);
  const [peladasPage, setPeladasPage] = useState(1);
  const [peladasTotalPages, setPeladasTotalPages] = useState(1);
  const [peladasTotal, setPeladasTotal] = useState(0);
  const PELADAS_PER_PAGE = 5;

  const fetchPeladas = useCallback(
    async (page: number) => {
      if (!user?.id) return;
      try {
        const response = await endpoints.listPeladasByUser(
          user.id,
          page,
          PELADAS_PER_PAGE,
        );
        setPeladas(response.data);
        setPeladasPage(response.page);
        setPeladasTotalPages(response.totalPages);
        setPeladasTotal(response.total);
      } catch (err) {
        console.error("Failed to fetch peladas", err);
      }
    },
    [user?.id],
  );

  const fetchPendingInvitations = useCallback(async () => {
    if (!user?.id) return;
    try {
      const invites = await endpoints.listPendingInvitations();
      setPendingInvitations(invites);
    } catch (err) {
      console.error("Failed to fetch pending invitations", err);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.is_blocked) {
      setLoading(false);
      return;
    }
    fetchOrganizations();
    fetchPeladas(1);
    fetchPendingInvitations();
  }, [
    user?.is_blocked,
    setLoading,
    fetchOrganizations,
    fetchPeladas,
    fetchPendingInvitations,
  ]);

  const handlePeladaPageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number,
  ) => {
    fetchPeladas(value);
  };

  const acceptInvitation = useCallback(
    async (token: string) => {
      try {
        await endpoints.acceptInvitation(token);
        await fetchPendingInvitations();
        await fetchOrganizations();
      } catch (err) {
        console.error("Failed to accept invitation", err);
      }
    },
    [fetchPendingInvitations, fetchOrganizations],
  );

  const updateAttendance = useCallback(
    async (peladaId: string, status: AttendanceStatus) => {
      setPeladas((prev) =>
        prev.map((p) =>
          p.id === peladaId ? { ...p, user_attendance_status: status } : p,
        ),
      );
      try {
        await endpoints.updateAttendance(peladaId, status);
        await fetchPeladas(peladasPage);
      } catch (err) {
        console.error("Failed to update attendance", err);
        await fetchPeladas(peladasPage);
        throw err;
      }
    },
    [fetchPeladas, peladasPage],
  );

  return {
    loading,
    error,
    adminOrgs,
    memberOrgs,
    pendingInvitations,
    peladas,
    peladasPage,
    peladasTotalPages,
    peladasTotal,
    fetchOrganizations,
    handlePeladaPageChange,
    acceptInvitation,
    createOrganization,
    updateAttendance,
  };
}
