import type { Player, Team, User } from "../../../shared/api/endpoints";
import { sortPlayersByPosition, getPlayerPositionCode } from "./playerUtils";
import { formatDecimal } from "./formatNumber";

export type PlayerWithUser = Player & { user: User; is_goalkeeper?: boolean };

export function generateAvailablePlayersText(
  players: PlayerWithUser[],
  scores: Record<string, number>,
): string {
  if (players.length === 0) return "";

  const sortedPlayers = sortPlayersByPosition(players);

  const grouped: Record<string, PlayerWithUser[]> = {
    Goalkeeper: [],
    Defender: [],
    Midfielder: [],
    Striker: [],
    Unknown: [],
  };

  sortedPlayers.forEach((p) => {
    const pos = p.user?.position || "Unknown";
    const normalizedPos =
      pos.charAt(0).toUpperCase() + pos.slice(1).toLowerCase();
    if (grouped[normalizedPos]) {
      grouped[normalizedPos].push(p);
    } else {
      grouped.Unknown.push(p);
    }
  });

  let text = "";
  const positions = [
    "Goalkeeper",
    "Defender",
    "Midfielder",
    "Striker",
    "Unknown",
  ];

  positions.forEach((pos) => {
    const posPlayers = grouped[pos];
    if (posPlayers.length > 0) {
      text += `${pos}\n`;
      posPlayers.forEach((p) => {
        const score = scores[p.id] ?? p.grade;
        const scoreStr = formatDecimal(score, 1);
        text += `${p.user.name.padEnd(25)} ${scoreStr}\n`;
      });
      text += "\n";
    }
  });

  return "```\n" + text.trim() + "\n```";
}

export function generateExportText(
  teams: Team[],
  teamPlayers: Record<string, PlayerWithUser[]>,
  scores: Record<string, number>,
): string {
  let text = "";

  // Calculate max name length for alignment
  let maxNameLength = 0;
  Object.values(teamPlayers).forEach((players) => {
    players.forEach((p) => {
      const name = p.user?.name || "Unknown";
      if (name.length > maxNameLength) maxNameLength = name.length;
    });
  });

  // Cap max name length for sanity and add a small buffer
  const nameWidth = Math.min(Math.max(maxNameLength, 15), 30) + 2;

  teams.forEach((team, index) => {
    const players = teamPlayers[team.id] || [];

    const sortedPlayers = sortPlayersByPosition(players);

    const vals = players
      .map((p) => (typeof scores[p.id] === "number" ? scores[p.id] : p.grade))
      .filter((g): g is number => typeof g === "number");

    const avg =
      vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;

    const teamName = team.name.toUpperCase();
    const avgStr = formatDecimal(avg);

    // Header: TEAM NAME (padded) MÉDIA AVG
    text += `${teamName.padEnd(nameWidth + 3)} MÉDIA  ${avgStr}\n`;

    sortedPlayers.forEach((p, i) => {
      const score = scores[p.id] ?? p.grade;
      const scoreStr = formatDecimal(score);
      const pos = getPlayerPositionCode(p);

      const indexStr = `${i + 1}`.padEnd(3);
      const nameStr = (p.user?.name || "Unknown").padEnd(nameWidth);

      text += `${indexStr}${nameStr}${pos.padEnd(3)}${scoreStr}\n`;
    });

    if (index < teams.length - 1) {
      text += "\n\n";
    }
  });

  return "```\n" + text.trim() + "\n```";
}

export function generateAnnouncementText(
  teams: Team[],
  teamPlayers: Record<string, PlayerWithUser[]>,
): string {
  let text = "*ESCALAÇÃO DA PELADA*\n\n";

  // Calculate max name length for alignment
  let maxNameLength = 0;
  Object.values(teamPlayers).forEach((players) => {
    players.forEach((p) => {
      const name = p.user?.name || "Unknown";
      if (name.length > maxNameLength) maxNameLength = name.length;
    });
  });

  const nameWidth = Math.min(Math.max(maxNameLength, 15), 30) + 2;

  teams.forEach((team, index) => {
    const players = teamPlayers[team.id] || [];

    const sortedPlayers = sortPlayersByPosition(players);

    text += `*${team.name.toUpperCase()}*\n`;

    sortedPlayers.forEach((p) => {
      const pos = getPlayerPositionCode(p);
      const nameStr = (p.user?.name || "Unknown").padEnd(nameWidth);

      text += `• ${nameStr}${pos}\n`;
    });

    if (index < teams.length - 1) {
      text += "\n";
    }
  });

  return "```\n" + text.trim() + "\n```";
}

export function generateExportCsv(
  teams: Team[],
  teamPlayers: Record<string, PlayerWithUser[]>,
  scores: Record<string, number>,
): string {
  // BOM for Excel to recognize UTF-8
  let csv = "\uFEFF";
  csv += "Time;Nome;Posição;Nota\n";

  teams.forEach((team) => {
    const players = teamPlayers[team.id] || [];

    const sortedPlayers = sortPlayersByPosition(players);

    sortedPlayers.forEach((p) => {
      const score = scores[p.id] ?? p.grade;
      const scoreStr = formatDecimal(score);

      const pos = getPlayerPositionCode(p);

      csv += `${team.name};${p.user?.name || "Unknown"};${pos};${scoreStr}\n`;
    });
  });

  return csv;
}

export function downloadFile(
  filename: string,
  content: string,
  type = "text/plain",
) {
  const element = document.createElement("a");
  const file = new Blob([content], { type });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("Failed to copy text: ", err);
    return false;
  }
}

/**
 * Opens WhatsApp share dialog with a pre-filled message.
 */
export function openWhatsAppShare(message: string): void {
  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

/**
 * Formats the WhatsApp fallback share message for pending attendance reminders.
 */
export function buildPendingReminderWhatsAppMessage(
  playerNames: string[],
  pendingCount: number,
  weekday: string,
  dayNumber: number | string,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  if (playerNames.length > 0) {
    const playersList = playerNames.map((name) => `• ${name}`).join("\n");
    return t("peladas.attendance.desktop.whatsapp_pending_msg_with_players", {
      count: pendingCount,
      weekday,
      day: dayNumber,
      players: playersList,
      defaultValue: `Lembrete: ${pendingCount} jogadores ainda não confirmaram presença na pelada de ${weekday} ${dayNumber}:\n\n${playersList}\n\nConfirme sua presença pelo app!`,
    });
  }

  return t("peladas.attendance.desktop.whatsapp_pending_msg", {
    count: pendingCount,
    weekday,
    day: dayNumber,
    defaultValue: `Lembrete: ${pendingCount} jogadores ainda não confirmaram presença na pelada de ${weekday} ${dayNumber}. Confirme sua presença pelo app!`,
  });
}
