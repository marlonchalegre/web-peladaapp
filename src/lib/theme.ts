import { createTheme, alpha } from "@mui/material";
import { enUS, ptBR } from "@mui/material/locale";
import type { PaletteMode } from "@mui/material";

declare module "@mui/material/Button" {
  interface ButtonPropsColorOverrides {
    home: true;
    away: true;
  }
}

declare module "@mui/material/styles" {
  interface Theme {
    customShadows: {
      subtle: string;
      card: string;
      cardHover: string;
      dropdown: string;
      dialog: string;
      /** Bars that hover over the content: navigation and main action. */
      float: string;
    };
  }
  interface ThemeOptions {
    customShadows?: {
      subtle?: string;
      card?: string;
      cardHover?: string;
      dropdown?: string;
      dialog?: string;
      float?: string;
    };
  }
  interface TypeBackground {
    /** Translucent paper for bars that let the content through. */
    glass: string;
  }
  interface Palette {
    decline: string;
    home: Palette["primary"] & { subtleBg: string; subtleText: string };
    away: Palette["primary"] & { subtleBg: string; subtleText: string };
    pitch: Palette["primary"] & { subtle: string };
    gold: Palette["primary"] & {
      subtleBg: string;
      subtleText: string;
      /** Metal of the player card. */
      foil: string;
    };
    /** Hero surface: deep pitch green in both modes, with chalk-white text. */
    hero: {
      bg: string;
      line: string;
      text: string;
      textMuted: string;
      control: string;
      controlHover: string;
      /** Mown stripes, painted on a plane that lies in perspective. */
      stripes: string;
      /** Floodlight falling from the top corner. */
      glow: string;
      /** Backing for controls that sit on a moving picture. */
      scrim: string;
    };
    /** The night match of the public pages; the same in both modes. */
    scene: { home: string; away: string; ball: string; grass: string };
    brutalist: {
      border: string;
      borderThick: string;
      shadow: string;
      shadowSmall: string;
      cardHeaderBg: string;
      cardHeaderText: string;
    };
    status: {
      paid: {
        bg: string;
        text: string;
        color?: string;
        border: string;
      };
      unpaid: {
        bg: string;
        text: string;
        color?: string;
        border: string;
      };
    };
    matchEvents: {
      goal: string;
      own_goal: string;
      assist: string;
      drible: string;
      chute: string;
      falta: string;
      furada: string;
      defesa: string;
      vish: string;
      [key: string]: string;
    };
    matchEventBg: {
      goal: string;
      own_goal: string;
      assist: string;
      drible: string;
      chute: string;
      falta: string;
      furada: string;
      defesa: string;
      vish: string;
      [key: string]: string;
    };
    attendance: {
      button: {
        confirmed: {
          bg: string;
          text: string;
          border: string;
          boxShadow: string;
          icon: string;
          hoverBg: string;
        };
        declined: {
          bg: string;
          text: string;
          border: string;
          boxShadow: string;
          icon: string;
          hoverBg: string;
        };
        dimmed: {
          bg: string;
          text: string;
          border: string;
          boxShadow: string;
          icon: string;
          hoverBg: string;
        };
        pending: {
          bg: string;
          text: string;
          border: string;
          boxShadow: string;
          icon: string;
          hoverBg: string;
        };
      };
    };
  }
  interface PaletteOptions {
    decline?: string;
    home?: PaletteOptions["primary"] & {
      subtleBg?: string;
      subtleText?: string;
    };
    away?: PaletteOptions["primary"] & {
      subtleBg?: string;
      subtleText?: string;
    };
    pitch?: PaletteOptions["primary"] & { subtle?: string };
    gold?: PaletteOptions["primary"] & {
      subtleBg?: string;
      subtleText?: string;
      foil?: string;
    };
    hero?: {
      bg?: string;
      line?: string;
      text?: string;
      textMuted?: string;
      control?: string;
      controlHover?: string;
      stripes?: string;
      glow?: string;
      scrim?: string;
    };
    scene?: { home: string; away: string; ball: string; grass: string };
    brutalist?: {
      border?: string;
      borderThick?: string;
      shadow?: string;
      shadowSmall?: string;
      cardHeaderBg?: string;
      cardHeaderText?: string;
    };
    status?: {
      paid?: {
        bg?: string;
        text?: string;
        color?: string;
        border?: string;
      };
      unpaid?: {
        bg?: string;
        text?: string;
        color?: string;
        border?: string;
      };
    };
    matchEvents?: Record<string, string>;
    matchEventBg?: Record<string, string>;
    attendance?: {
      button?: {
        confirmed?: {
          bg?: string;
          text?: string;
          border?: string;
          boxShadow?: string;
          icon?: string;
          hoverBg?: string;
        };
        declined?: {
          bg?: string;
          text?: string;
          border?: string;
          boxShadow?: string;
          icon?: string;
          hoverBg?: string;
        };
        dimmed?: {
          bg?: string;
          text?: string;
          border?: string;
          boxShadow?: string;
          icon?: string;
          hoverBg?: string;
        };
        pending?: {
          bg?: string;
          text?: string;
          border?: string;
          boxShadow?: string;
          icon?: string;
          hoverBg?: string;
        };
      };
    };
  }
}

/** The night match of the public pages looks the same in both modes. */
export const SCENE = {
  home: "#ee6f1f",
  away: "#2c7fd6",
  ball: "#ffb31a",
  grass: "#196c3f",
};

const INK = "#17181a";
const CHALK = "#f6f4ee";

/**
 * Every mode-dependent value lives in these two objects. Components read the
 * resulting theme tokens and never branch on `palette.mode`.
 */
const light = {
  decline: "#b42332",
  green: { main: "#146b3a", dark: "#0f5c33", light: "#dcefe3", on: "#ffffff" },
  greenText: "#0f5c33",
  terracotta: {
    main: "#a8452a",
    dark: "#8a351f",
    light: "#f8e9e3",
    on: "#ffffff",
  },
  home: {
    main: "#c9591c",
    dark: "#8f3d12",
    light: "#f3c19c",
    subtleBg: "#fdead7",
    subtleText: "#8f3d12",
    on: "#ffffff",
  },
  away: {
    main: "#1f5f9c",
    dark: "#164674",
    light: "#a9caea",
    subtleBg: "#dbe8f6",
    subtleText: "#164674",
    on: "#ffffff",
  },
  gold: {
    main: "#f2a100",
    dark: "#8a5800",
    light: "#fef3d6",
    subtleBg: "#fef3d6",
    subtleText: "#7a4e00",
  },
  furada: "#6b675c",
  text: INK,
  textMuted: "#5f5b51",
  bg: CHALK,
  paper: "#ffffff",
  line: "#e3dece",
  lineStrong: "#c9c4b6",
  fill: "#eeeadf",
  selected: "#eef6f0",
  tableHead: "#fbfaf7",
  glass: "rgba(255,255,255,0.86)",
  shadowSubtle: "0 1px 2px rgba(58,48,24,0.06)",
  shadowCard: "0 1px 2px rgba(58,48,24,0.05), 0 10px 28px rgba(58,48,24,0.06)",
  shadowHover: "0 2px 4px rgba(58,48,24,0.06), 0 18px 40px rgba(58,48,24,0.12)",
  shadowFloat: "0 1px 2px rgba(23,24,26,0.1), 0 14px 36px rgba(23,24,26,0.2)",
  shadowDropdown: "0 12px 32px rgba(23,24,26,0.14)",
  shadowDialog: "0 24px 64px rgba(23,24,26,0.22)",
  hero: "#123c26",
  heroDark: "#0d2e1d",
};

const dark: typeof light = {
  decline: "#ff929c",
  green: { main: "#7fcb9d", dark: "#5fb382", light: "#1e3b2b", on: "#0d2e1d" },
  greenText: "#9ed9b5",
  terracotta: {
    main: "#ef9a83",
    dark: "#d97a60",
    light: "#40251d",
    on: "#2b120b",
  },
  home: {
    main: "#f6a45c",
    dark: "#d9803a",
    light: "#ffcaa6",
    subtleBg: "#40291a",
    subtleText: "#ffc08f",
    on: "#2e1506",
  },
  away: {
    main: "#8fbde8",
    dark: "#5f98cc",
    light: "#c2ddf8",
    subtleBg: "#1c3147",
    subtleText: "#a9caea",
    on: "#0c2036",
  },
  gold: {
    main: "#f5b63a",
    dark: "#f7c765",
    light: "#3d3018",
    subtleBg: "#3d3018",
    subtleText: "#f9d78c",
  },
  furada: "#aaa598",
  text: CHALK,
  textMuted: "#b0ab9e",
  bg: INK,
  paper: "#212327",
  line: "#34373c",
  lineStrong: "#4a4e55",
  fill: "#2b2e33",
  selected: "#1f3329",
  tableHead: "#26292d",
  glass: "rgba(38,41,45,0.86)",
  shadowSubtle: "none",
  shadowCard: "inset 0 1px 0 rgba(255,255,255,0.05)",
  shadowHover: "0 18px 40px rgba(0,0,0,0.4)",
  shadowFloat:
    "inset 0 1px 0 rgba(255,255,255,0.08), 0 14px 36px rgba(0,0,0,0.5)",
  shadowDropdown: "0 12px 32px rgba(0,0,0,0.5)",
  shadowDialog: "0 24px 64px rgba(0,0,0,0.6)",
  hero: "#14382a",
  heroDark: "#0f2a1f",
};

/**
 * Radius scale. Things you press are pills, fields are 14, cards 20, the pitch
 * and the sheets 28. `sx` numbers multiply 4px.
 */
export const RADIUS = { unit: 4, control: 14, card: 20, sheet: 28, pill: 999 };

export const getTheme = (mode: PaletteMode, language = "pt-BR") => {
  const c = mode === "dark" ? dark : light;

  const customShadows = {
    subtle: c.shadowSubtle,
    card: c.shadowCard,
    cardHover: c.shadowHover,
    dropdown: c.shadowDropdown,
    dialog: c.shadowDialog,
    float: c.shadowFloat,
  };

  const matchEvents = {
    goal: c.green.main,
    own_goal: c.terracotta.main,
    assist: c.away.main,
    drible: c.home.main,
    chute: c.away.main,
    falta: c.terracotta.main,
    furada: c.furada,
    defesa: c.green.main,
    vish: c.gold.dark,
  };

  const matchEventBg = {
    goal: c.green.light,
    own_goal: c.terracotta.light,
    assist: c.away.subtleBg,
    drible: c.home.subtleBg,
    chute: c.away.subtleBg,
    falta: c.terracotta.light,
    furada: c.fill,
    defesa: c.green.light,
    vish: c.gold.subtleBg,
  };

  const solid = (bg: string, text: string, hoverBg: string) => ({
    bg,
    text,
    border: `1px solid ${bg}`,
    boxShadow: "none",
    icon: text,
    hoverBg,
  });

  const outline = (text: string) => ({
    bg: c.paper,
    text,
    border: `1px solid ${c.lineStrong}`,
    boxShadow: "none",
    icon: text,
    hoverBg: c.fill,
  });

  /** Tonal chip: quiet fill with a readable label of the same hue. */
  const tonal = (bg: string, color: string) => ({
    backgroundColor: bg,
    color,
    borderColor: "transparent",
    "& .MuiChip-icon": { color: "inherit" },
  });

  return createTheme(
    {
      palette: {
        mode,
        decline: c.decline,
        primary: {
          main: c.green.main,
          dark: c.green.dark,
          light: c.green.light,
          contrastText: c.green.on,
        },
        secondary: {
          main: c.terracotta.main,
          dark: c.terracotta.dark,
          light: c.terracotta.light,
          contrastText: c.terracotta.on,
        },
        error: {
          main: c.terracotta.main,
          dark: c.terracotta.dark,
          light: c.terracotta.light,
          contrastText: c.terracotta.on,
        },
        info: {
          main: c.away.main,
          dark: c.away.dark,
          light: c.away.light,
          contrastText: c.away.on,
        },
        success: {
          main: c.green.main,
          dark: c.green.dark,
          light: c.green.light,
          contrastText: c.green.on,
        },
        warning: {
          main: c.gold.main,
          dark: c.gold.dark,
          light: c.gold.light,
          contrastText: INK,
        },
        home: {
          main: c.home.main,
          dark: c.home.dark,
          light: c.home.light,
          subtleBg: c.home.subtleBg,
          subtleText: c.home.subtleText,
          contrastText: c.home.on,
        },
        away: {
          main: c.away.main,
          dark: c.away.dark,
          light: c.away.light,
          subtleBg: c.away.subtleBg,
          subtleText: c.away.subtleText,
          contrastText: c.away.on,
        },
        pitch: {
          main: c.hero,
          dark: c.heroDark,
          light: "#8fbfa3",
          subtle: "#b9dcc7",
          contrastText: "#ffffff",
        },
        hero: {
          bg: c.hero,
          line: "rgba(255,255,255,0.14)",
          text: "#ffffff",
          textMuted: "#b9dcc7",
          control: "rgba(255,255,255,0.12)",
          controlHover: "rgba(255,255,255,0.2)",
          stripes:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.055) 0 9%, transparent 9% 18%)",
          glow: "radial-gradient(90% 120% at 88% -20%, rgba(190,255,205,0.34), rgba(120,220,160,0.08) 45%, transparent 70%)",
          scrim: "rgba(7,19,13,0.6)",
        },
        scene: SCENE,
        gold: {
          main: c.gold.main,
          dark: c.gold.dark,
          light: c.gold.light,
          subtleBg: c.gold.subtleBg,
          subtleText: c.gold.subtleText,
          foil: "radial-gradient(120% 70% at 72% 18%, #fff3c9 0%, #ffd363 34%, #f2a100 68%, #d98a00 100%)",
          contrastText: INK,
        },
        brutalist: {
          border: `1px solid ${c.line}`,
          borderThick: `1px solid ${c.lineStrong}`,
          shadow: "none",
          shadowSmall: "none",
          cardHeaderBg: c.hero,
          cardHeaderText: "#ffffff",
        },
        status: {
          paid: {
            bg: c.green.light,
            text: c.greenText,
            border: "1px solid transparent",
          },
          unpaid: {
            bg: c.terracotta.light,
            text: c.terracotta.main,
            border: "1px solid transparent",
          },
        },
        matchEvents,
        matchEventBg,
        attendance: {
          button: {
            confirmed: solid(c.green.main, c.green.on, c.green.dark),
            declined: solid(
              c.terracotta.main,
              c.terracotta.on,
              c.terracotta.dark,
            ),
            dimmed: outline(c.textMuted),
            pending: outline(c.text),
          },
        },
        text: { primary: c.text, secondary: c.textMuted },
        background: { default: c.bg, paper: c.paper, glass: c.glass },
        action: { selected: c.selected },
        grey: {
          50: "#fbfaf7",
          100: CHALK,
          200: "#eae6db",
          300: "#ddd8cc",
          400: "#c9c4b6",
          500: "#9a958a",
          600: "#6b675c",
          700: "#4a4740",
          800: "#2d2c29",
          900: INK,
        },
        divider: c.line,
      },
      typography: {
        fontFamily:
          "Archivo, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        // Archivo is a variable font: wide for page titles, condensed for
        // figures (`fontStretch: "75%"`), normal for everything else.
        h1: {
          fontSize: "2.125rem",
          lineHeight: 1.05,
          fontWeight: 850,
          fontStretch: "118%",
          letterSpacing: "-0.035em",
          "@media (min-width:900px)": { fontSize: "3rem" },
        },
        h2: {
          fontSize: "1.5rem",
          lineHeight: 1.15,
          fontWeight: 800,
          fontStretch: "112%",
          letterSpacing: "-0.025em",
        },
        h3: {
          fontSize: "1.25rem",
          lineHeight: 1.25,
          fontWeight: 800,
          fontStretch: "108%",
          letterSpacing: "-0.02em",
        },
        h4: { fontSize: "1.375rem", lineHeight: 1.2, fontWeight: 750 },
        h5: { fontSize: "1.125rem", lineHeight: 1.3, fontWeight: 700 },
        h6: { fontSize: "1rem", lineHeight: 1.35, fontWeight: 700 },
        subtitle1: { fontWeight: 600 },
        subtitle2: { fontSize: "0.875rem", fontWeight: 600 },
        body1: { fontSize: "1rem", lineHeight: 1.5 },
        body2: { fontSize: "0.875rem", lineHeight: 1.45 },
        caption: { fontSize: "0.8125rem", lineHeight: 1.4 },
        overline: {
          fontSize: "0.8125rem",
          lineHeight: 1.4,
          fontWeight: 500,
          letterSpacing: 0,
          textTransform: "none",
        },
        button: {
          fontWeight: 700,
          textTransform: "none",
          letterSpacing: 0,
        },
      },
      shape: { borderRadius: RADIUS.unit },
      customShadows,
      components: {
        MuiCssBaseline: {
          styleOverrides: (theme) => ({
            // Tokens for plain CSS values, which `sx` cannot look up by name.
            ":root": {
              "--shadow-subtle": c.shadowSubtle,
              "--shadow-card": c.shadowCard,
              "--shadow-float": c.shadowFloat,
              "--pitch-stripes": theme.palette.hero.stripes,
              "--pitch-glow": theme.palette.hero.glow,
              "--gold-foil": theme.palette.gold.foil,
            },
            html: { height: "100%", margin: 0, padding: 0, colorScheme: mode },
            body: {
              height: "100%",
              backgroundColor: theme.palette.background.default,
              color: theme.palette.text.primary,
              overflowY: "auto",
              overflowX: "hidden",
              WebkitOverflowScrolling: "touch",
              WebkitTapHighlightColor: "transparent",
            },
            "button, input, select, textarea": { fontFamily: "inherit" },
            "a, button, [role='button']": { touchAction: "manipulation" },
            ":focus-visible": {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
            // The green ring disappears on the pitch, so it turns to chalk.
            '[data-surface="pitch"] :focus-visible, [data-surface="pitch"] .Mui-focusVisible.Mui-focusVisible':
              { outlineColor: theme.palette.hero.text },
            "#root": {
              minHeight: "100%",
              display: "flex",
              flexDirection: "column",
            },
            ".droppable": {
              border: "2px dashed transparent",
              transition:
                "border-color 120ms ease-in-out, background-color 120ms ease-in-out",
            },
            ".droppable--over": {
              borderColor: alpha(theme.palette.primary.main, 0.5),
              backgroundColor: alpha(theme.palette.primary.main, 0.08),
            },
            ".panel": {
              backgroundColor: c.fill,
              border: `1px solid ${c.line}`,
              borderRadius: RADIUS.control,
              padding: "12px 14px",
              textAlign: "left",
            },
            "@media (prefers-reduced-motion: reduce)": {
              "*, *::before, *::after": {
                animationDuration: "0.01ms !important",
                animationIterationCount: "1 !important",
                transitionDuration: "0.01ms !important",
                scrollBehavior: "auto !important",
              },
            },
          }),
        },
        MuiContainer: {
          styleOverrides: {
            root: ({ theme }) => ({
              width: "100%",
              maxWidth: "1184px !important",
              paddingLeft: theme.spacing(2),
              paddingRight: theme.spacing(2),
              [theme.breakpoints.up("md")]: {
                paddingLeft: theme.spacing(4),
                paddingRight: theme.spacing(4),
              },
            }),
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: { backgroundImage: "none" },
            rounded: { borderRadius: RADIUS.card },
            outlined: { borderColor: c.line },
            elevation1: { boxShadow: c.shadowCard },
            elevation2: { boxShadow: c.shadowCard },
            elevation3: { boxShadow: c.shadowCard },
          },
        },
        MuiCard: { styleOverrides: { root: { borderRadius: RADIUS.card } } },
        MuiDialog: {
          styleOverrides: {
            container: ({ theme }) => ({
              [theme.breakpoints.down("sm")]: { alignItems: "flex-end" },
            }),
            paper: ({ theme }) => ({
              borderRadius: RADIUS.sheet,
              boxShadow: c.shadowDialog,
              border: 0,
              // On phones every dialog is a bottom sheet, within thumb reach.
              [theme.breakpoints.down("sm")]: {
                "&:not(.MuiDialog-paperFullScreen)": {
                  margin: 0,
                  width: "100%",
                  maxWidth: "100%",
                  maxHeight: "92dvh",
                  borderBottomLeftRadius: 0,
                  borderBottomRightRadius: 0,
                  paddingBottom: "env(safe-area-inset-bottom)",
                },
              },
            }),
            paperFullScreen: { borderRadius: 0 },
          },
        },
        MuiDialogTitle: {
          styleOverrides: {
            root: {
              fontSize: "1.25rem",
              fontWeight: 750,
              lineHeight: 1.25,
              padding: "20px 20px 12px",
            },
          },
        },
        MuiDialogContent: {
          styleOverrides: { root: { padding: "12px 20px 20px" } },
        },
        MuiDialogActions: {
          styleOverrides: {
            root: ({ theme }) => ({
              padding: "12px 20px 20px",
              gap: 8,
              "& > :not(style) ~ :not(style)": { marginLeft: 0 },
              [theme.breakpoints.down("sm")]: {
                "& > .MuiButton-root": { flex: 1, minHeight: 48 },
              },
            }),
          },
        },
        MuiMenu: {
          styleOverrides: {
            paper: {
              borderRadius: RADIUS.card,
              boxShadow: c.shadowDropdown,
            },
          },
        },
        MuiMenuItem: { styleOverrides: { root: { minHeight: 44 } } },
        MuiPopover: {
          styleOverrides: {
            paper: {
              borderRadius: RADIUS.card,
              boxShadow: c.shadowDropdown,
            },
          },
        },
        MuiTooltip: {
          styleOverrides: {
            tooltip: {
              fontSize: "0.8125rem",
              fontWeight: 500,
              backgroundColor: INK,
              color: CHALK,
              borderRadius: RADIUS.control,
              padding: "6px 10px",
            },
          },
        },
        MuiAlert: {
          styleOverrides: {
            root: {
              borderRadius: RADIUS.control,
              fontSize: "0.9375rem",
              alignItems: "center",
              color: c.text,
            },
            standard: {
              "&.MuiAlert-colorInfo": { backgroundColor: c.away.subtleBg },
              "&.MuiAlert-colorWarning": { backgroundColor: c.gold.subtleBg },
              "&.MuiAlert-colorError": { backgroundColor: c.terracotta.light },
              "&.MuiAlert-colorSuccess": { backgroundColor: c.green.light },
            },
            filled: {
              "&.MuiAlert-colorInfo": { color: c.away.on },
              "&.MuiAlert-colorWarning": { color: INK },
              "&.MuiAlert-colorError": { color: c.terracotta.on },
              "&.MuiAlert-colorSuccess": { color: c.green.on },
            },
          },
        },
        MuiTableHead: {
          styleOverrides: { root: { backgroundColor: c.tableHead } },
        },
        MuiTableCell: {
          styleOverrides: {
            root: ({ theme }) => ({
              borderColor: c.line,
              padding: theme.spacing(1.5, 2),
              fontSize: "0.9375rem",
              [theme.breakpoints.down("sm")]: {
                padding: theme.spacing(1.25, 1),
              },
            }),
            head: {
              fontWeight: 600,
              color: c.textMuted,
              fontSize: "0.8125rem",
              borderBottom: `1px solid ${c.line}`,
              backgroundColor: "inherit",
            },
            body: { color: c.text, borderBottom: `1px solid ${c.line}` },
          },
        },
        MuiTableRow: {
          styleOverrides: {
            root: {
              transition: "background-color 0.15s ease-in-out",
              "&:last-child td, &:last-child th": { border: 0 },
              "&.MuiTableRow-hover:hover": { backgroundColor: c.tableHead },
            },
          },
        },
        MuiButton: {
          defaultProps: { disableElevation: true },
          styleOverrides: {
            root: {
              minHeight: 44,
              borderRadius: RADIUS.pill,
              padding: "8px 20px",
              fontSize: "0.9375rem",
              lineHeight: 1.2,
              boxShadow: "none",
              transition:
                "background-color .15s ease, border-color .15s ease, color .15s ease, transform .25s cubic-bezier(0.34, 1.56, 0.64, 1)",
              "&:active": { transform: "scale(0.96)" },
              "&.Mui-focusVisible": {
                outline: `2px solid ${c.green.main}`,
                outlineOffset: 2,
              },
            },
            sizeSmall: {
              minHeight: 36,
              padding: "6px 12px",
              fontSize: "0.875rem",
              "@media (pointer: coarse)": { minHeight: 44 },
            },
            sizeLarge: {
              minHeight: 52,
              padding: "12px 24px",
              fontSize: "1rem",
            },
            outlined: {
              borderColor: c.lineStrong,
              backgroundColor: c.paper,
              "&:hover": { borderColor: c.textMuted, backgroundColor: c.fill },
            },
            text: { "&:hover": { backgroundColor: c.fill } },
          },
        },
        MuiIconButton: {
          styleOverrides: {
            root: {
              minWidth: 44,
              minHeight: 44,
              borderRadius: RADIUS.pill,
              transition:
                "background-color .15s ease, color .15s ease, transform .25s cubic-bezier(0.34, 1.56, 0.64, 1)",
              "&:active": { transform: "scale(0.9)" },
              "&:hover": { backgroundColor: c.fill },
              "&.Mui-focusVisible": {
                outline: `2px solid ${c.green.main}`,
                outlineOffset: 1,
              },
            },
            sizeSmall: {
              minWidth: 36,
              minHeight: 36,
              "@media (pointer: coarse)": { minWidth: 44, minHeight: 44 },
            },
          },
        },
        MuiChip: {
          styleOverrides: {
            root: {
              borderRadius: RADIUS.pill,
              fontWeight: 600,
              fontSize: "0.8125rem",
              height: 28,
            },
            sizeSmall: { height: 24, fontSize: "0.75rem" },
            filled: {
              ...tonal(c.fill, c.text),
              "&.MuiChip-colorPrimary": tonal(c.green.light, c.greenText),
              "&.MuiChip-colorSuccess": tonal(c.green.light, c.greenText),
              "&.MuiChip-colorSecondary": tonal(
                c.terracotta.light,
                c.terracotta.main,
              ),
              "&.MuiChip-colorError": tonal(
                c.terracotta.light,
                c.terracotta.main,
              ),
              "&.MuiChip-colorInfo": tonal(c.away.subtleBg, c.away.subtleText),
              "&.MuiChip-colorWarning": tonal(
                c.gold.subtleBg,
                c.gold.subtleText,
              ),
            },
            outlined: {
              borderColor: c.lineStrong,
              "&.MuiChip-colorWarning": { color: c.gold.dark },
            },
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: {
              borderRadius: RADIUS.control,
              backgroundColor: c.paper,
              fontSize: "1rem",
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: c.textMuted,
              },
            },
            notchedOutline: { borderColor: c.lineStrong },
          },
        },
        MuiTabs: {
          styleOverrides: {
            root: { minHeight: 48 },
            // A pill that slides behind the current label.
            indicator: {
              height: 36,
              bottom: 6,
              borderRadius: RADIUS.pill,
              backgroundColor: c.text,
              transition: "all .45s cubic-bezier(0.16, 1, 0.3, 1)",
            },
          },
        },
        MuiTab: {
          styleOverrides: {
            root: {
              minHeight: 48,
              minWidth: 0,
              padding: "10px 14px",
              fontSize: "0.9375rem",
              fontWeight: 600,
              textTransform: "none",
              zIndex: 1,
              transition: "color .25s ease",
              "&.Mui-selected": { color: c.paper },
            },
          },
        },
        MuiAvatar: {
          styleOverrides: {
            root: { fontWeight: 700 },
            colorDefault: {
              backgroundColor: c.green.light,
              color: c.greenText,
            },
          },
        },
        MuiTablePagination: {
          styleOverrides: {
            root: { borderTop: `1px solid ${c.line}`, border: 0 },
            toolbar: ({ theme }) => ({
              minHeight: 56,
              [theme.breakpoints.down("sm")]: {
                padding: theme.spacing(0, 1, 0, 2),
              },
            }),
            spacer: ({ theme }) => ({
              [theme.breakpoints.down("sm")]: { display: "none" },
            }),
            selectLabel: ({ theme }) => ({
              [theme.breakpoints.down("sm")]: { display: "none" },
            }),
            input: ({ theme }) => ({
              [theme.breakpoints.down("sm")]: { display: "none" },
            }),
            displayedRows: ({ theme }) => ({
              [theme.breakpoints.down("sm")]: { flex: 1 },
            }),
          },
        },
        MuiPaginationItem: {
          styleOverrides: {
            root: { minWidth: 40, height: 40, borderRadius: RADIUS.pill },
          },
        },
        MuiLink: { defaultProps: { underline: "hover" } },
        MuiSwitch: {
          styleOverrides: {
            track: { backgroundColor: c.textMuted },
          },
        },
      },
    },
    language.startsWith("en") ? enUS : ptBR,
  );
};

export default getTheme("light");
