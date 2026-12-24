import { StrictMode } from "react";
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import FinanceSection from "./FinanceSection";
import * as endpoints from "../../../shared/api/endpoints";

// Mock translations
const mockT = (key: string, options?: { returnObjects?: boolean }) => {
  if (
    key === "organizations.management.finance.categories" &&
    options?.returnObjects
  ) {
    return {
      monthly_fee: "Monthly Fee",
      diarista_fee: "Game Fee",
      field_rent: "Field Rent",
      equipment: "Equipment",
      other: "Other",
    };
  }
  return key;
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: mockT }),
}));

// Mock API client
vi.mock("../../../shared/api/client", () => ({
  api: {},
}));

const mockSummary = {
  total_balance: 1000,
  total_income: 1500,
  total_expense: 500,
};

const mockFinance = {
  id: "1",
  organization_id: "10",
  mensalista_price: 100,
  diarista_price: 20,
  currency: "BRL",
};

const mockTransactions = {
  data: [
    {
      id: "1",
      organization_id: "10",
      amount: 100,
      type: "income",
      category: "monthly_fee",
      description: "Test income",
      payment_date: "2026-03-27",
      player_name: "Alice",
      creator_name: "Admin",
      status: "paid",
    },
  ],
  total: 1,
};

const mockMonthlyPayments = [
  {
    player_id: "101",
    player_name: "Alice",
    member_type: "mensalista",
    year: 2026,
    month: 3,
    paid: true,
  },
  {
    player_id: "102",
    player_name: "Bob",
    member_type: "mensalista",
    year: 2026,
    month: 3,
    paid: false,
  },
];

describe("FinanceSection", () => {
  const mockApi = {
    getFinanceSummary: vi.fn().mockResolvedValue(mockSummary),
    getOrganizationFinance: vi.fn().mockResolvedValue(mockFinance),
    listTransactions: vi.fn().mockResolvedValue(mockTransactions),
    getMonthlyPayments: vi.fn().mockResolvedValue(mockMonthlyPayments),
    updateOrganizationFinance: vi
      .fn()
      .mockResolvedValue({ message: "Success" }),
    addTransaction: vi.fn().mockResolvedValue({}),
    markMonthlyPayment: vi.fn().mockResolvedValue({}),
    reverseTransaction: vi.fn().mockResolvedValue({ message: "Reversed" }),
  };

  beforeEach(() => {
    vi.spyOn(endpoints, "createApi").mockReturnValue(
      mockApi as unknown as ReturnType<typeof endpoints.createApi>,
    );
  });

  it("keeps typed prices when a superseded load answers late", async () => {
    const answers: ((value: unknown) => void)[] = [];
    const answerLater = () =>
      new Promise((resolve) => {
        answers.push(resolve);
      });
    mockApi.getOrganizationFinance
      .mockImplementationOnce(answerLater)
      .mockImplementationOnce(answerLater);

    render(
      <StrictMode>
        <FinanceSection orgId={"10"} isAdmin={true} />
      </StrictMode>,
    );
    await waitFor(() => expect(answers).toHaveLength(2));

    await act(async () => answers[1](mockFinance));
    fireEvent.click(await screen.findByTestId("finance-tab-config"));
    const input = screen.getByTestId("mensalista-price-input");
    fireEvent.change(input, { target: { value: "180" } });
    await act(async () => answers[0](mockFinance));

    expect(screen.getByTestId("mensalista-price-input")).toHaveValue("180");
  });

  it("renders summary cards with correct values", async () => {
    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      expect(screen.queryByTestId("finance-loading")).toBeNull();
    });

    expect(
      screen.getByText("organizations.management.finance.summary.balance"),
    ).toBeDefined();

    const balanceValue = screen.getByTestId("summary-balance-value");
    expect(balanceValue.getAttribute("data-amount")).toBe("1000");
  });

  it("switches between tabs and shows pagination", async () => {
    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      expect(screen.getByText("Alice")).toBeDefined();
    });

    // Switch to Transactions tab
    const transactionsTab = screen.getByTestId("finance-tab-transactions");
    fireEvent.click(transactionsTab);

    await waitFor(() => {
      expect(screen.getByText("Test income")).toBeDefined();
      expect(screen.getByText(/Admin/)).toBeDefined();
      expect(screen.getByRole("button", { name: /next page/i })).toBeDefined();
    });

    // Switch to Config tab
    const configTab = screen.getByTestId("finance-tab-config");
    fireEvent.click(configTab);

    await waitFor(() => {
      expect(screen.getByTestId("mensalista-price-input")).toBeDefined();
    });
  });

  it("marks monthly payment as paid", async () => {
    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      expect(screen.getByText("Bob")).toBeDefined();
    });

    const bobRow = screen.getByTestId("monthly-payment-row-102");
    const markPaidBtn = bobRow.querySelector("button");

    if (markPaidBtn) fireEvent.click(markPaidBtn);

    await waitFor(() => {
      expect(mockApi.markMonthlyPayment).toHaveBeenCalledWith(
        "10",
        expect.objectContaining({
          player_id: "102",
          paid: true,
        }),
      );
    });
  });

  it("reverses monthly payment after confirmation", async () => {
    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      expect(screen.getByText("Alice")).toBeDefined();
    });

    const aliceRow = screen.getByTestId("monthly-payment-row-101");
    const reverseBtn = aliceRow.querySelector("button");

    if (reverseBtn) {
      fireEvent.click(reverseBtn);
    }

    // Should show confirmation dialog
    await waitFor(() => {
      expect(
        screen.getAllByText(
          "organizations.management.finance.monthly_fees.reverse",
        ).length,
      ).toBeGreaterThan(0);
    });

    // The confirm button in PrettyConfirmDialog has color warning
    const confirmBtn = screen.getByRole("button", {
      name: "organizations.management.finance.monthly_fees.reverse",
      pressed: undefined,
    });

    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(mockApi.markMonthlyPayment).toHaveBeenCalledWith(
        "10",
        expect.objectContaining({
          player_id: "101",
          paid: false,
        }),
      );
    });
  });

  it("updates finance configuration with float values", async () => {
    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      const configTab = screen.getByTestId("finance-tab-config");
      fireEvent.click(configTab);
    });

    const mensalistaInput = screen.getByTestId("mensalista-price-input");
    const input = mensalistaInput.querySelector("input") || mensalistaInput;

    fireEvent.change(input, { target: { value: "150.50" } });

    const saveButton = screen.getByTestId("save-finance-config-button");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockApi.updateOrganizationFinance).toHaveBeenCalledWith(
        "10",
        expect.objectContaining({
          mensalista_price: 150.5,
        }),
      );
    });
  });

  it("handles API errors on dynamic load and config save", async () => {
    mockApi.getFinanceSummary.mockRejectedValueOnce(new Error("boom"));
    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      expect(
        screen.getByText("organizations.management.finance.error.load_failed"),
      ).toBeDefined();
    });

    mockApi.updateOrganizationFinance.mockRejectedValueOnce(
      new Error("save-fail"),
    );
    fireEvent.click(screen.getByTestId("finance-tab-config"));
    await waitFor(() => {
      expect(screen.getByTestId("save-finance-config-button")).toBeDefined();
    });
    fireEvent.click(screen.getByTestId("save-finance-config-button"));
    await waitFor(() => {
      expect(
        screen.getByText(
          "organizations.management.finance.config.error.save_failed",
        ),
      ).toBeDefined();
    });
  });

  it("opens add transaction dialog, submits transaction, and reverses transaction", async () => {
    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      expect(screen.getByText("Alice")).toBeDefined();
    });

    fireEvent.click(screen.getByTestId("finance-tab-transactions"));
    await waitFor(() => {
      expect(screen.getByText("Test income")).toBeDefined();
    });

    // Open Add Transaction dialog
    const addBtn = screen.getByTestId("add-transaction-button");
    fireEvent.click(addBtn);

    const amountInput = screen.getByTestId("tx-amount-input");
    fireEvent.change(amountInput, { target: { value: "50" } });
    const descInput = screen.getByTestId("tx-description-input");
    fireEvent.change(descInput, { target: { value: "New ball" } });

    fireEvent.click(screen.getByTestId("confirm-add-transaction-button"));
    await waitFor(() => {
      expect(mockApi.addTransaction).toHaveBeenCalled();
    });

    // Reverse transaction
    const reverseTxBtn = screen.getByTestId("reverse-transaction-1");
    fireEvent.click(reverseTxBtn);

    const confirmReverseBtn = await screen.findByRole("button", {
      name: "common.confirm",
    });
    fireEvent.click(confirmReverseBtn);

    await waitFor(() => {
      expect(mockApi.reverseTransaction).toHaveBeenCalledWith("10", "1");
    });
  });

  it("opens MarkPaymentDialog when monthly fine applies and confirms payment with fine", async () => {
    mockApi.getOrganizationFinance.mockResolvedValueOnce({
      ...mockFinance,
      monthly_fine_amount: 15,
      monthly_cut_off_day: 1,
    });
    const now = new Date();
    const pastYear = now.getFullYear() - 1;
    mockApi.getMonthlyPayments.mockResolvedValue([
      {
        player_id: "102",
        player_name: "Bob",
        member_type: "mensalista",
        year: pastYear,
        month: 1,
        paid: false,
      },
    ]);

    render(<FinanceSection orgId={"10"} isAdmin={true} />);

    await waitFor(() => {
      expect(screen.getByText("Bob")).toBeDefined();
    });

    // Switch year to pastYear so calculateMonthlyFine > 0
    const yearSelect = screen.getByTestId("year-select");
    fireEvent.mouseDown(yearSelect);
    const yearOption = await screen.findByRole("option", {
      name: String(pastYear),
    });
    fireEvent.click(yearOption);

    await waitFor(() => {
      expect(screen.getByTestId("monthly-payment-row-102")).toBeDefined();
    });

    const bobBtn = screen
      .getByTestId("monthly-payment-row-102")
      .querySelector("button")!;
    fireEvent.click(bobBtn);

    const confirmWithFine = await screen.findByTestId(
      "confirm-mark-payment-button",
    );
    fireEvent.click(confirmWithFine);

    await waitFor(() => {
      expect(mockApi.markMonthlyPayment).toHaveBeenCalledWith(
        "10",
        expect.objectContaining({
          player_id: "102",
          paid: true,
          fine_amount: 15,
        }),
      );
    });
  });
});
