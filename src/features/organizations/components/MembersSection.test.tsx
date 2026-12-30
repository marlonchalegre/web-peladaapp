import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import MembersSection from "./MembersSection";
import { type User, type Player } from "../../../shared/api/endpoints";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { count?: number }) =>
      opts?.count !== undefined ? `${key}:${opts.count}` : key,
  }),
}));

const mockUsers: User[] = [
  {
    id: "1",
    name: "Alice",
    username: "alice",
    email: "alice@example.com",
    position: "STRIKER",
    phone: "+5581991695823",
  },
  {
    id: "2",
    name: "Bob",
    username: "bob",
    email: "bob@example.com",
    position: "GOALKEEPER",
  },
  {
    id: "3",
    name: "Charlie",
    username: "charlie",
    email: "charlie@example.com",
    position: "DEFENDER",
  },
];

const mockPlayers: Player[] = [
  { id: "101", user_id: "1", organization_id: "10", grade: 5 },
  { id: "102", user_id: "2", organization_id: "10", grade: 5 },
  { id: "103", user_id: "3", organization_id: "10", grade: 5 },
];

const usersMap = new Map<string, User>(mockUsers.map((u) => [u.id, u]));

describe("MembersSection", () => {
  const defaultProps = {
    players: mockPlayers,
    usersMap,
    onAddClick: vi.fn(),
    onInviteClick: vi.fn(),
    onRemovePlayer: vi.fn(),
    onUpdatePlayer: vi.fn(),
    actionLoading: false,
    page: 0,
    rowsPerPage: 10,
    onPageChange: vi.fn(),
    onRowsPerPageChange: vi.fn(),
  };

  it("renders the members list with positions and usernames", () => {
    render(<MembersSection {...defaultProps} />);
    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.getByText(/@alice/)).toBeDefined();
    expect(screen.queryByText("+5581991695823")).toBeNull();
    expect(screen.getByText(/common\.positions\.striker/)).toBeDefined();

    expect(screen.getByText("Bob")).toBeDefined();
    expect(screen.getByText(/@bob/)).toBeDefined();
    expect(screen.getByText(/common\.positions\.goalkeeper/)).toBeDefined();

    expect(screen.getByText("Charlie")).toBeDefined();
    expect(screen.getByText(/@charlie/)).toBeDefined();
    expect(screen.getByText(/common\.positions\.defender/)).toBeDefined();

    // Verify email is NOT rendered
    expect(screen.queryByText("alice@example.com")).toBeNull();
    expect(screen.queryByText("bob@example.com")).toBeNull();
    expect(screen.queryByText("charlie@example.com")).toBeNull();
  });

  it("filters members by name", () => {
    render(<MembersSection {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText(
      "common.fields.player_name",
    );

    fireEvent.change(searchInput, { target: { value: "ali" } });

    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.queryByText("Bob")).toBeNull();
    expect(screen.queryByText("Charlie")).toBeNull();
  });

  it("does not filter members by email anymore", () => {
    render(<MembersSection {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText(
      "common.fields.player_name",
    );

    fireEvent.change(searchInput, { target: { value: "bob@example" } });

    expect(screen.queryByText("Bob")).toBeNull();
  });
  it("calls onPageChange when pagination is used", () => {
    // Create many players for pagination
    const manyPlayers = Array.from({ length: 15 }, (_, i) => ({
      id: String(i + 1),
      user_id: String(i + 1),
      organization_id: "10",
    }));

    const manyUsersMap = new Map<string, User>(
      manyPlayers.map((p) => [
        p.user_id,
        { id: p.user_id, name: `User ${p.id}`, username: `u${p.id}` } as User,
      ]),
    );

    render(
      <MembersSection
        {...defaultProps}
        players={manyPlayers as Player[]}
        usersMap={manyUsersMap}
      />,
    );

    // Go to next page
    const nextButton = screen.getByLabelText(/go to next page/i);
    fireEvent.click(nextButton);

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(1);
  });

  it("calls onRemovePlayer when delete button is clicked", () => {
    render(<MembersSection {...defaultProps} />);
    const deleteButtons = screen.getAllByLabelText(
      "organizations.management.members.remove",
    );

    fireEvent.click(deleteButtons[0]);
    expect(defaultProps.onRemovePlayer).toHaveBeenCalledWith(mockPlayers[0].id);
  });

  it("does not show temporary member type options for regular players", () => {
    render(<MembersSection {...defaultProps} />);
    const selectContainer = screen.getByTestId("member-type-select-101");
    const selectButton = selectContainer.querySelector("[role='combobox']");
    expect(selectButton).not.toBeNull();
    fireEvent.mouseDown(selectButton!);

    const listbox = screen.getByRole("listbox");
    expect(
      within(listbox).queryByText(
        "organizations.management.member_type.convidado",
      ),
    ).not.toBeNull();
    expect(
      within(listbox).queryByText(
        "organizations.management.member_type.diarista",
      ),
    ).not.toBeNull();
    expect(
      within(listbox).queryByText(
        "organizations.management.member_type.mensalista",
      ),
    ).not.toBeNull();

    expect(
      within(listbox).queryByText(
        "organizations.management.member_type.mensalista_temporario",
      ),
    ).toBeNull();
    expect(
      within(listbox).queryByText(
        "organizations.management.member_type.diarista_temporario",
      ),
    ).toBeNull();
  });

  it("disables the dropdown when player has a temporary member type", () => {
    const tempPlayers: Player[] = [
      {
        id: "101",
        user_id: "1",
        organization_id: "10",
        grade: 5,
        member_type: "mensalista_temporario",
      },
      {
        id: "102",
        user_id: "2",
        organization_id: "10",
        grade: 5,
        member_type: "diarista_temporario",
      },
    ];
    render(<MembersSection {...defaultProps} players={tempPlayers} />);

    const select101 = screen
      .getByTestId("member-type-select-101")
      .querySelector("input");
    expect(select101).toBeDisabled();

    const select102 = screen
      .getByTestId("member-type-select-102")
      .querySelector("input");
    expect(select102).toBeDisabled();

    expect(
      screen.getByText(
        "organizations.management.member_type.mensalista_temporario",
      ),
    ).toBeDefined();
    expect(
      screen.getByText(
        "organizations.management.member_type.diarista_temporario",
      ),
    ).toBeDefined();
  });

  it("shows the member type as text to members", () => {
    render(<MembersSection {...defaultProps} isAdmin={false} />);
    expect(screen.queryByTestId("member-type-select-101")).toBeNull();
    expect(
      screen.getAllByText(/member_type\.convidado/).length,
    ).toBeGreaterThan(0);
  });

  it("filters members by member type including temporary types and resets page", () => {
    const typedPlayers: Player[] = [
      {
        id: "101",
        user_id: "1",
        organization_id: "10",
        grade: 5,
        member_type: "mensalista",
      },
      {
        id: "102",
        user_id: "2",
        organization_id: "10",
        grade: 5,
        member_type: "mensalista_temporario",
      },
      {
        id: "103",
        user_id: "3",
        organization_id: "10",
        grade: 5,
        member_type: "diarista",
      },
      {
        id: "104",
        user_id: "4",
        organization_id: "10",
        grade: 5,
        member_type: "diarista_temporario",
      },
      {
        id: "105",
        user_id: "5",
        organization_id: "10",
        grade: 5,
        member_type: "convidado",
      },
    ];
    const extendedUsersMap = new Map<string, User>([
      ...usersMap,
      [
        "4",
        {
          id: "4",
          name: "Diana",
          username: "diana",
          email: "diana@example.com",
        } as User,
      ],
      [
        "5",
        {
          id: "5",
          name: "Eduardo",
          username: "eduardo",
          email: "eduardo@example.com",
        } as User,
      ],
    ]);

    const onPageChange = vi.fn();
    const { rerender } = render(
      <MembersSection
        {...defaultProps}
        players={typedPlayers}
        usersMap={extendedUsersMap}
        page={1}
        onPageChange={onPageChange}
      />,
    );

    const allFilter = screen.getByTestId("members-filter-all");
    const mensalistaFilter = screen.getByTestId("members-filter-mensalista");
    const diaristaFilter = screen.getByTestId("members-filter-diarista");
    const convidadoFilter = screen.getByTestId("members-filter-convidado");

    expect(allFilter.textContent).toBe(
      "organizations.management.members.filters.all:5",
    );
    expect(mensalistaFilter.textContent).toBe(
      "organizations.management.members.filters.mensalista:2",
    );
    expect(diaristaFilter.textContent).toBe(
      "organizations.management.members.filters.diarista:2",
    );
    expect(convidadoFilter.textContent).toBe(
      "organizations.management.members.filters.convidado:1",
    );

    // Clicking the already-active filter is a no-op
    fireEvent.click(allFilter);
    expect(onPageChange).not.toHaveBeenCalled();

    fireEvent.click(mensalistaFilter);
    expect(onPageChange).toHaveBeenCalledWith(0);

    rerender(
      <MembersSection
        {...defaultProps}
        players={typedPlayers}
        usersMap={extendedUsersMap}
        page={0}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.getByText("Bob")).toBeDefined();
    expect(screen.queryByText("Charlie")).toBeNull();
    expect(screen.queryByText("Diana")).toBeNull();
    expect(screen.queryByText("Eduardo")).toBeNull();

    // Combine with search term
    const searchInput = screen.getByPlaceholderText(
      "common.fields.player_name",
    );
    fireEvent.change(searchInput, { target: { value: "bob" } });
    expect(screen.queryByText("Alice")).toBeNull();
    expect(screen.getByText("Bob")).toBeDefined();

    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(diaristaFilter);
    expect(screen.getByText("Charlie")).toBeDefined();
    expect(screen.getByText("Diana")).toBeDefined();
    expect(screen.queryByText("Alice")).toBeNull();

    fireEvent.click(convidadoFilter);
    expect(screen.getByText("Eduardo")).toBeDefined();
    expect(screen.queryByText("Charlie")).toBeNull();

    fireEvent.click(allFilter);
    expect(screen.getByText("Alice")).toBeDefined();
    expect(screen.getByText("Charlie")).toBeDefined();
    expect(screen.getByText("Eduardo")).toBeDefined();
  });
});
