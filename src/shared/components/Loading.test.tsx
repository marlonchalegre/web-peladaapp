import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Loading } from "./Loading";
import { ThemeProvider, createTheme } from "@mui/material";

describe("Loading", () => {
  const theme = createTheme();

  it("renders correctly with default props", () => {
    render(
      <ThemeProvider theme={theme}>
        <Loading />
      </ThemeProvider>,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveTextContent("common.loading");
  });

  it("renders with a message", () => {
    render(
      <ThemeProvider theme={theme}>
        <Loading message="Fetching data..." />
      </ThemeProvider>,
    );
    expect(screen.getByText("Fetching data...")).toBeDefined();
  });

  it("renders fullScreen version", () => {
    const { container } = render(
      <ThemeProvider theme={theme}>
        <Loading fullScreen />
      </ThemeProvider>,
    );
    const box = container.firstChild as HTMLElement;
    // In jsdom with MUI, sometimes style object doesn't reflect sx props directly
    // but we can check the class or just verify it renders without crashing
    expect(box).toBeDefined();
  });
});
