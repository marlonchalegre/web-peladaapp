import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Button, Modal, Typography } from "@mui/material";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import { api } from "../../../shared/api/client";
import { createApi, type YearReview } from "../../../shared/api/endpoints";
import { Loading } from "../../../shared/components/Loading";
import Toast from "../../../shared/components/Toast";
import { loadAvatar } from "../../../shared/share/loadAvatar";
import { canvasToPng, shareImage } from "../../../shared/share/shareImage";
import { loadStageFonts } from "../../../shared/share/stage";
import StoryPlayer from "../components/StoryPlayer";
import {
  buildSlides,
  renderStory,
  type Slide,
  type SlideContext,
} from "../slides";
import { initialsOf } from "../slides/format";

const endpoints = createApi(api);

interface Loaded {
  review: YearReview;
  photo: ImageBitmap | null;
  photos: SlideContext["photos"];
}

async function loadPhotos(review: YearReview): Promise<Loaded["photos"]> {
  if (!review.has_data) return new Map();
  const { partner, company, results } = review;
  const files = new Map(
    [
      ...(partner ? [partner] : []),
      ...company.most,
      ...company.least,
      ...results.drought_ranking,
    ].map((person) => [person.user_id, person.avatar_filename]),
  );
  return new Map(
    await Promise.all(
      [...files].map(
        async ([id, file]) => [id, await loadAvatar(id, file)] as const,
      ),
    ),
  );
}

export default function YearReviewPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const year = Number(useParams().year);
  const validYear = Number.isInteger(year) && year > 0;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    severity: "success" | "error";
  } | null>(null);
  const userId = user?.id;
  const avatar = user?.avatar_filename;

  useEffect(() => {
    if (!validYear) {
      setFailed(true);
      return;
    }
    if (!userId) return;
    let active = true;
    setFailed(false);
    const load = async () => {
      const [review, photo] = await Promise.all([
        endpoints.getYearReview(userId, year),
        loadAvatar(userId, avatar),
        loadStageFonts(),
      ]);
      const photos = await loadPhotos(review);
      if (active) setLoaded({ review, photo, photos });
    };
    load().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [userId, avatar, year, validYear]);

  const name = user?.name ?? "";
  const slides = useMemo(
    () =>
      loaded?.review.has_data
        ? buildSlides({
            review: loaded.review,
            userId: userId ?? "",
            name,
            initials: initialsOf(name),
            photo: loaded.photo,
            photos: loaded.photos,
            locale: t("common.locale_code", "pt-BR"),
            t,
          })
        : [],
    [loaded, userId, name, t],
  );

  const close = useCallback(() => navigate("/home"), [navigate]);

  const share = async (slide: Slide) => {
    setSharing(true);
    try {
      const image = await canvasToPng(renderStory(slide, year));
      const outcome = await shareImage(
        image,
        `minha-pelada-${year}-${slide.key}.png`,
      );
      if (outcome === "downloaded")
        setToast({ message: t("share.downloaded"), severity: "success" });
    } catch {
      setToast({ message: t("share.failed"), severity: "error" });
    } finally {
      setSharing(false);
    }
  };

  return (
    <Modal open aria-label={t("review.title", { year })} hideBackdrop>
      <Box
        data-surface="pitch"
        sx={{
          position: "fixed",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "pitch.dark",
          color: "hero.text",
          outline: 0,
          overscrollBehavior: "contain",
        }}
      >
        {slides.length > 0 ? (
          <StoryPlayer
            slides={slides}
            year={year}
            onClose={close}
            onShare={share}
            sharing={sharing}
          />
        ) : failed || loaded ? (
          <Box sx={{ p: 3, maxWidth: 420, textAlign: "center" }}>
            <Typography variant="h2" component="h1">
              {failed
                ? t("review.error.title")
                : t("review.empty.title", { year })}
            </Typography>
            <Typography sx={{ mt: 1.5, mb: 3 }}>
              {failed
                ? t("review.error.description")
                : t("review.empty.description")}
            </Typography>
            <Button component={RouterLink} to="/home" variant="contained">
              {t("review.empty.back")}
            </Button>
          </Box>
        ) : (
          <Loading message={t("review.loading", { year })} />
        )}
        <Toast
          message={toast?.message ?? null}
          severity={toast?.severity}
          onClose={() => setToast(null)}
        />
      </Box>
    </Modal>
  );
}
