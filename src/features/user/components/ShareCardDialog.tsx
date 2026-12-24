import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import IosShareRoundedIcon from "@mui/icons-material/IosShareRounded";
import { useTranslation } from "react-i18next";
import ChoiceBar from "../../../shared/components/layout/ChoiceBar";
import Toast from "../../../shared/components/Toast";
import { loadAvatar } from "../../../shared/share/loadAvatar";
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  drawCardStory,
  drawPlayerCard,
  type CardData,
} from "../../../shared/share/playerCard";
import {
  canCopyImage,
  canvasToPng,
  copyImage,
  downloadImage,
  shareImage,
} from "../../../shared/share/shareImage";
import {
  STAGE_WIDTH,
  STORY_HEIGHT,
  loadStageFonts,
} from "../../../shared/share/stage";

type Backdrop = "story" | "sticker";

interface ShareCardDialogProps {
  open: boolean;
  onClose: () => void;
  userId: string;
  avatarFilename: string | null;
  card: Omit<CardData, "photo">;
}

const SIZES: Record<Backdrop, { width: number; height: number }> = {
  story: { width: STAGE_WIDTH, height: STORY_HEIGHT },
  sticker: { width: CARD_WIDTH, height: CARD_HEIGHT },
};

/** The card of the profile as a picture: a whole story, or only the card. */
export default function ShareCardDialog({
  open,
  onClose,
  userId,
  avatarFilename,
  card,
}: ShareCardDialogProps) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [backdrop, setBackdrop] = useState<Backdrop>("story");
  // `undefined` until the photo and the fonts are in.
  const [photo, setPhoto] = useState<ImageBitmap | null>();
  const [toast, setToast] = useState<{
    message: string;
    severity: "success" | "error";
  } | null>(null);
  const size = SIZES[backdrop];
  const ready = photo !== undefined;
  const filename = `minha-pelada-${backdrop === "story" ? "story" : "figurinha"}.png`;

  useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.all([loadAvatar(userId, avatarFilename), loadStageFonts()]).then(
      ([image]) => {
        if (active) setPhoto(image);
      },
    );
    return () => {
      active = false;
    };
  }, [open, userId, avatarFilename]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!open || !ctx || photo === undefined) return;
    ctx.clearRect(0, 0, size.width, size.height);
    if (backdrop === "story")
      drawCardStory(ctx, STORY_HEIGHT, { ...card, photo });
    else drawPlayerCard(ctx, { ...card, photo });
  }, [open, photo, backdrop, card, size]);

  const run = async (
    action: (image: Promise<Blob>) => Promise<string | null>,
  ) => {
    if (!canvasRef.current) return;
    try {
      const message = await action(canvasToPng(canvasRef.current));
      if (message) setToast({ message, severity: "success" });
    } catch {
      setToast({ message: t("share.failed"), severity: "error" });
    }
  };
  const share = () =>
    run(async (image) =>
      (await shareImage(await image, filename)) === "downloaded"
        ? t("share.downloaded")
        : null,
    );
  const copy = () =>
    run(async (image) => {
      await copyImage(image);
      return t("share.copied");
    });
  const download = () =>
    run(async (image) => {
      downloadImage(await image, filename);
      return t("share.downloaded");
    });

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="xs"
        aria-labelledby="share-card-title"
        data-testid="share-card-dialog"
      >
        <DialogTitle
          id="share-card-title"
          sx={{ display: "flex", alignItems: "center", pr: 1 }}
        >
          <Box component="span" sx={{ flex: 1 }}>
            {t("share.card.title")}
          </Box>
          <IconButton onClick={onClose} aria-label={t("common.close")}>
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <ChoiceBar<Backdrop>
            label={t("share.card.format")}
            value={backdrop}
            onChange={setBackdrop}
            options={[
              {
                key: "story",
                label: t("share.card.story"),
                testId: "share-format-story",
              },
              {
                key: "sticker",
                label: t("share.card.sticker"),
                testId: "share-format-sticker",
              },
            ]}
          />
          <Box
            sx={{
              my: 2,
              height: "min(46dvh, 420px)",
              display: "grid",
              placeItems: "center",
              borderRadius: "20px",
              overflow: "hidden",
              // The chequered ground every photo editor uses for "nothing here".
              backgroundColor: "action.hover",
              backgroundImage:
                backdrop === "sticker"
                  ? (theme) =>
                      `conic-gradient(${theme.palette.divider} 25%, transparent 0 50%, ${theme.palette.divider} 0 75%, transparent 0)`
                  : "none",
              backgroundSize: "22px 22px",
            }}
          >
            <Box
              component="canvas"
              key={backdrop}
              ref={canvasRef}
              width={size.width}
              height={size.height}
              role="img"
              aria-label={t("share.card.preview", { name: card.name })}
              sx={{
                display: "block",
                height: "min(42dvh, 388px)",
                borderRadius: backdrop === "story" ? "14px" : 0,
                opacity: ready ? 1 : 0,
                transition: "opacity .2s ease",
              }}
            />
          </Box>
          <Stack spacing={1}>
            {backdrop === "sticker" && canCopyImage() && (
              <Button
                variant="contained"
                size="large"
                disabled={!ready}
                startIcon={<ContentCopyRoundedIcon />}
                onClick={copy}
                data-testid="share-card-copy"
              >
                {t("share.copy")}
              </Button>
            )}
            <Button
              variant={
                backdrop === "sticker" && canCopyImage()
                  ? "outlined"
                  : "contained"
              }
              size="large"
              disabled={!ready}
              startIcon={<IosShareRoundedIcon />}
              onClick={share}
              data-testid="share-card-share"
            >
              {t("share.share")}
            </Button>
            <Button
              size="large"
              disabled={!ready}
              startIcon={<FileDownloadOutlinedIcon />}
              onClick={download}
              data-testid="share-card-download"
            >
              {t("share.download")}
            </Button>
          </Stack>
          {backdrop === "sticker" && (
            <Typography
              variant="body2"
              sx={{ mt: 1.5, color: "text.secondary" }}
            >
              {t("share.card.hint")}
            </Typography>
          )}
        </DialogContent>
      </Dialog>
      <Toast
        message={toast?.message ?? null}
        severity={toast?.severity}
        onClose={() => setToast(null)}
      />
    </>
  );
}
