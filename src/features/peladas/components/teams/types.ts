import type { Player, User } from "../../../../shared/api/endpoints";

export type PlayerWithUser = Player & { user: User; is_goalkeeper?: boolean };
