import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import FinanceConfigForm from "./FinanceConfigForm";

describe("FinanceConfigForm", () => {
  it("updates all price/cutoff inputs and submits", () => {
    const props = {
      mensalistaPriceStr: "100",
      setMensalistaPriceStr: vi.fn(),
      diaristaPriceStr: "25",
      setDiaristaPriceStr: vi.fn(),
      monthlyFineAmountStr: "10",
      setMonthlyFineAmountStr: vi.fn(),
      monthlyCutOffDay: 5,
      setMonthlyCutOffDay: vi.fn(),
      currency: "BRL",
      setCurrency: vi.fn(),
      onUpdateFinance: vi.fn(),
    };

    render(<FinanceConfigForm {...props} />);

    fireEvent.change(screen.getByTestId("mensalista-price-input"), {
      target: { value: "120" },
    });
    expect(props.setMensalistaPriceStr).toHaveBeenCalledWith("120");

    fireEvent.change(screen.getByTestId("diarista-price-input"), {
      target: { value: "30" },
    });
    expect(props.setDiaristaPriceStr).toHaveBeenCalledWith("30");

    fireEvent.change(screen.getByTestId("monthly-fine-amount-input"), {
      target: { value: "15" },
    });
    expect(props.setMonthlyFineAmountStr).toHaveBeenCalledWith("15");

    fireEvent.change(screen.getByTestId("monthly-cut-off-day-input"), {
      target: { value: "10" },
    });
    expect(props.setMonthlyCutOffDay).toHaveBeenCalledWith(10);

    fireEvent.click(screen.getByTestId("save-finance-config-button"));
    expect(props.onUpdateFinance).toHaveBeenCalledTimes(1);
  });
});
