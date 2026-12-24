import { useEffect, useRef, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Box } from "@mui/material";
import "./App.css";
import { AuthProvider } from "./app/providers/AuthProvider";
import { useAuth } from "./app/providers/AuthContext";
import { useTranslation } from "react-i18next";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import "dayjs/locale/pt-br";
import ProtectedRoute from "./app/routing/ProtectedRoute";
import {
  initGA,
  logAppVersion,
  logPageView,
  logClickEvent,
  extractClickDetails,
  getMeasurementId,
} from "./lib/analytics";
import {
  getClientVersion,
  isDevVersion,
  fetchVersionInfo,
} from "./lib/version";
import { getPageTitle } from "./lib/pageTitles";
import { PWAInstallPrompt } from "./shared/components/PWAInstallPrompt";
import { PullToRefresh } from "./shared/components/PullToRefresh";
import { PWAProvider } from "./app/providers/PWAProvider";
import { lazyRetry } from "./shared/utils/lazyRetry";
import BottomNav from "./shared/components/BottomNav";
import SkipLink from "./shared/components/SkipLink";
import AppHeader from "./shared/components/AppHeader";
import { Loading } from "./shared/components/Loading";

// Lazy load pages to reduce initial bundle size
const LoginPage = lazyRetry(
  () => import("./features/auth/pages/LoginPage"),
  "LoginPage",
);
const RegisterPage = lazyRetry(
  () => import("./features/auth/pages/RegisterPage"),
  "RegisterPage",
);
const FirstAccessPage = lazyRetry(
  () => import("./features/auth/pages/FirstAccessPage"),
  "FirstAccessPage",
);
const ForgotPasswordPage = lazyRetry(
  () => import("./features/auth/pages/ForgotPasswordPage"),
  "ForgotPasswordPage",
);
const ResetPasswordPage = lazyRetry(
  () => import("./features/auth/pages/ResetPasswordPage"),
  "ResetPasswordPage",
);
const HomePage = lazyRetry(
  () => import("./features/home/pages/HomePage"),
  "HomePage",
);
const GroupsPage = lazyRetry(
  () => import("./features/home/pages/GroupsPage"),
  "GroupsPage",
);
const NotFoundPage = lazyRetry(
  () => import("./shared/pages/NotFoundPage"),
  "NotFoundPage",
);
const OrganizationDetailPage = lazyRetry(
  () => import("./features/organizations/pages/OrganizationDetailPage"),
  "OrganizationDetailPage",
);
const JoinOrganizationPage = lazyRetry(
  () => import("./features/organizations/pages/JoinOrganizationPage"),
  "JoinOrganizationPage",
);
const OrganizationStatisticsPage = lazyRetry(
  () => import("./features/organizations/pages/OrganizationStatisticsPage"),
  "OrganizationStatisticsPage",
);
const OrganizationManagementPage = lazyRetry(
  () => import("./features/organizations/pages/OrganizationManagementPage"),
  "OrganizationManagementPage",
);
const PeladaDetailPage = lazyRetry(
  () => import("./features/peladas/pages/PeladaDetailPage"),
  "PeladaDetailPage",
);
const PeladaFormatPage = lazyRetry(
  () => import("./features/peladas/pages/PeladaFormatPage"),
  "PeladaFormatPage",
);
const ScheduleBuilderPage = lazyRetry(
  () => import("./features/peladas/pages/ScheduleBuilderPage"),
  "ScheduleBuilderPage",
);
const PeladaSummaryPage = lazyRetry(
  () => import("./features/peladas/pages/PeladaSummaryPage"),
  "PeladaSummaryPage",
);
const AttendanceListPage = lazyRetry(
  () => import("./features/peladas/pages/AttendanceListPage"),
  "AttendanceListPage",
);
const PeladaMatchesPage = lazyRetry(
  () => import("./features/peladas/pages/PeladaMatchesPage"),
  "PeladaMatchesPage",
);
const PeladaVotingPage = lazyRetry(
  () => import("./features/peladas/pages/PeladaVotingPage"),
  "PeladaVotingPage",
);
const PeladaVotingResultsPage = lazyRetry(
  () => import("./features/peladas/pages/PeladaVotingResultsPage"),
  "PeladaVotingResultsPage",
);
const UserProfilePage = lazyRetry(
  () => import("./features/user/pages/UserProfilePage"),
  "UserProfilePage",
);
const YearReviewPage = lazyRetry(
  () => import("./features/review/pages/YearReviewPage"),
  "YearReviewPage",
);
const WelcomePage = lazyRetry(
  () => import("./features/auth/pages/WelcomePage"),
  "WelcomePage",
);
const AdminPanelPage = lazyRetry(
  () => import("./features/admin/pages/AdminPanelPage"),
  "AdminPanelPage",
);

function AnalyticsTracker() {
  const location = useLocation();
  const currentPathRef = useRef(location.pathname);
  const versionLoggedRef = useRef(false);

  useEffect(() => {
    currentPathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    if (!getMeasurementId()) return;
    initGA();

    if (!versionLoggedRef.current) {
      versionLoggedRef.current = true;
      fetchVersionInfo().then((info) => {
        const clientVersion = getClientVersion();
        const activeVersion =
          isDevVersion() && info?.version ? info.version : clientVersion;
        logAppVersion({
          version: activeVersion,
          gitHash: info?.gitHash,
          buildTime: info?.buildTime,
        });
      });
    }
  }, []);

  useEffect(() => {
    if (!getMeasurementId()) return;

    const handleGlobalClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const clickable = target.closest<HTMLElement>(
        "button, a, [role='button']",
      );
      if (!clickable) return;

      const clickDetails = extractClickDetails(
        clickable,
        currentPathRef.current,
      );
      logClickEvent(clickDetails);
    };

    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, []);

  useEffect(() => {
    const title = getPageTitle(location.pathname);
    document.title = title;
    logPageView(location.pathname + location.search, title);
  }, [location.pathname, location.search]);

  return null;
}

/** Screens reached from the bottom navigation, where phones show the brand. */
const TOP_LEVEL_ROUTES = ["/home", "/groups", "/profile", "/admin"];
/** Screens that stand on their own even for someone already signed in. */
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/first-access",
  "/forgot-password",
  "/reset-password",
];

function AppLayout() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();

  // The live match has its own controls; on phones it takes the whole screen.
  const isMatchRoute = /^\/peladas\/[^/]+\/matches/.test(pathname);
  const isPublicRoute =
    PUBLIC_ROUTES.includes(pathname) || pathname.startsWith("/join/");
  const showShell = isAuthenticated && !isPublicRoute;
  const showBottomNav = showShell && !isMatchRoute;

  return (
    <>
      <AnalyticsTracker />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          bgcolor: "background.default",
        }}
      >
        {showShell && (
          <>
            <SkipLink targetId="main-content" />
            <AppHeader showOnMobile={TOP_LEVEL_ROUTES.includes(pathname)} />
          </>
        )}
        <Box
          component="main"
          id="main-content"
          tabIndex={-1}
          sx={{
            outline: 0,
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            pb: showBottomNav
              ? { xs: "calc(92px + env(safe-area-inset-bottom))", md: 0 }
              : 0,
          }}
        >
          <PullToRefresh>
            <Suspense fallback={<Loading />}>
              <Routes>
                {/* Rotas públicas */}
                <Route path="/" element={<WelcomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/first-access" element={<FirstAccessPage />} />
                <Route
                  path="/forgot-password"
                  element={<ForgotPasswordPage />}
                />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Rotas protegidas */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/groups" element={<GroupsPage />} />
                  <Route
                    path="/join/:token"
                    element={<JoinOrganizationPage />}
                  />
                  <Route
                    path="/organizations/:id"
                    element={<OrganizationDetailPage />}
                  />
                  <Route
                    path="/organizations/:id/statistics"
                    element={<OrganizationStatisticsPage />}
                  />
                  <Route
                    path="/organizations/:id/management"
                    element={<OrganizationManagementPage />}
                  />
                  <Route path="/peladas/:id" element={<PeladaDetailPage />} />
                  <Route
                    path="/peladas/:id/format"
                    element={<PeladaFormatPage />}
                  />
                  <Route
                    path="/peladas/:id/build-schedule"
                    element={<ScheduleBuilderPage />}
                  />
                  <Route
                    path="/peladas/:id/summary"
                    element={<PeladaSummaryPage />}
                  />
                  <Route
                    path="/peladas/:id/attendance"
                    element={<AttendanceListPage />}
                  />
                  <Route
                    path="/peladas/:id/matches"
                    element={<PeladaMatchesPage />}
                  />
                  <Route
                    path="/peladas/:id/voting"
                    element={<PeladaVotingPage />}
                  />
                  <Route
                    path="/peladas/:id/results"
                    element={<PeladaVotingResultsPage />}
                  />
                  <Route path="/profile" element={<UserProfilePage />} />
                  <Route
                    path="/year-review/:year"
                    element={<YearReviewPage />}
                  />
                  <Route path="/admin" element={<AdminPanelPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </PullToRefresh>
        </Box>
        {showBottomNav && <BottomNav />}
        <PWAInstallPrompt />
      </Box>
    </>
  );
}

export default function App() {
  const { i18n } = useTranslation();
  return (
    <AuthProvider>
      <PWAProvider>
        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          adapterLocale={i18n.language === "pt-BR" ? "pt-br" : "en"}
        >
          <BrowserRouter>
            <AppLayout />
          </BrowserRouter>
        </LocalizationProvider>
      </PWAProvider>
    </AuthProvider>
  );
}
