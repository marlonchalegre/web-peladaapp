export type MainSection = "home" | "groups" | "profile" | null;

/** Which of the three main destinations a route belongs to. */
export function getMainSection(pathname: string): MainSection {
  if (pathname === "/home") return "home";
  if (pathname === "/groups" || pathname.startsWith("/organizations")) {
    return "groups";
  }
  if (pathname.startsWith("/profile")) return "profile";
  return null;
}
