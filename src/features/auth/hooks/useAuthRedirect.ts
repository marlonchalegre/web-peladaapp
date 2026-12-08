import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthContext";
import {
  buildSafeRedirectQuery,
  getSafeRedirectPath,
} from "../../../shared/utils/navigation";

export function useAuthRedirect() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const rawRedirect = searchParams.get("redirect");

  const redirectPath = useMemo(
    () => getSafeRedirectPath(rawRedirect),
    [rawRedirect],
  );
  const redirectQuery = useMemo(
    () => buildSafeRedirectQuery(rawRedirect),
    [rawRedirect],
  );

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectPath]);

  return { redirectPath, redirectQuery };
}
