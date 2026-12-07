import FiltersMonths from "@/components/Filters/FiltersMonths";
import {
  FiltersReducerActionType,
  initialState,
} from "@/components/Filters/FiltersReducer";
import { FiltersMonths$key } from "@/components/Filters/__generated__/FiltersMonths.graphql";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import React from "react";
import { asFragment } from "../../utils/fragment";

type MockProps = Record<string, unknown>;

const mockDispatch = jest.fn();

jest.mock("react-relay", () => ({
  graphql: jest.fn(),
  useFragment: jest.fn((_, key) => key),
}));

jest.mock("@/components/AmountValue", () => {
  const React = jest.requireActual("react") as typeof import("react");
  const actual = jest.requireActual("@/components/AmountValue") as Record<
    string,
    unknown
  >;
  const MockAmountValue = (props: MockProps) => {
    const { amount } = props as { amount?: unknown };
    return React.createElement(
      "span",
      { "data-testid": "amount-value", "data-amount": amount as string },
      amount as React.ReactNode,
    );
  };
  return {
    __esModule: true,
    default: MockAmountValue,
    Size: actual.Size,
    AmountValueFormat: actual.AmountValueFormat,
  };
});

import { useFragment } from "react-relay";

describe("FiltersMonths", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  function renderMonths(monthsData: unknown[], filters = initialState) {
    (useFragment as jest.Mock).mockReturnValue({
      transactionsStatisticPerMonths: monthsData,
    });
    return render(
      <FiltersMonths
        dispatch={mockDispatch}
        filters={filters}
        statistic={asFragment<FiltersMonths$key>({})}
      />,
    );
  }

  it("renders 0 months empty accordion and asserts count 0", () => {
    renderMonths([]);
    const items = screen.queryAllByTestId("accordion-item");
    expect(items).toHaveLength(0);
  });

  it("renders X months flat list single year aggregates and asserts count 1 year accordion item", () => {
    const months = [
      { id: "2024-01", year: 2024, month: 1, income: 10000, outcome: -5000 },
      { id: "2024-02", year: 2024, month: 2, income: 20000, outcome: -8000 },
      { id: "2024-03", year: 2024, month: 3, income: 15000, outcome: -6000 },
    ];
    renderMonths(months);
    const items = screen.getAllByTestId("accordion-item");
    expect(items).toHaveLength(1);
    const checkboxes = screen.getAllByTestId("checkbox");
    // All months checkbox + 3 month checkboxes = at least 4
    expect(checkboxes.length).toBeGreaterThanOrEqual(4);
  });

  it("YearMode CALENDAR vs TAX shifts month>4 to next year and asserts 2 year items", () => {
    const months = [
      { id: "2024-03", year: 2024, month: 3, income: 0, outcome: 0 },
      { id: "2024-06", year: 2024, month: 6, income: 0, outcome: 0 },
    ];
    renderMonths(months);
    const items = screen.getAllByTestId("accordion-item");
    expect(items).toHaveLength(1); // calendar mode both in 2024
    fireEvent.click(screen.getByRole("radio", { name: "Tax year" }));
    expect(screen.getByRole("radio", { name: "Tax year" })).toBeChecked();
    // Tax year: March 2024 stays in 2023-2024, June 2024 moves to 2024-2025.
    expect(screen.getAllByTestId("accordion-item")).toHaveLength(2);
    expect(screen.getByText("2024 to 2025")).toBeInTheDocument();
    expect(screen.getByText("2023 to 2024")).toBeInTheDocument();
  });

  it("Accordion single selection default first year", () => {
    const months = [
      { id: "2023-01", year: 2023, month: 1, income: 0, outcome: 0 },
      { id: "2024-01", year: 2024, month: 1, income: 0, outcome: 0 },
    ];
    renderMonths(months);
    const items = screen.getAllByTestId("accordion-item");
    expect(items).toHaveLength(2);
  });

  it("ChipsComponent shows selected months and dispatches SetMonths on remove and asserts chip count", () => {
    const months = [
      { id: "2024-01", year: 2024, month: 1, income: 100, outcome: -50 },
    ];
    const filters = { ...initialState, months: ["2024-01"] };
    renderMonths(months, filters);
    const closeButtons = screen.getAllByTestId("close-button");
    expect(closeButtons.length).toBeGreaterThanOrEqual(1);
    // A fully-selected year is shown as a single year chip.
    fireEvent.click(screen.getByRole("button", { name: "Remove 2024" }));
    expect(mockDispatch).toHaveBeenCalledWith({
      payload: null,
      type: FiltersReducerActionType.SetMonths,
    });
  });

  it("YearComponent checkbox All months indeterminate state NONE ALL INDETERMINATE", () => {
    const months = [
      { id: "2024-01", year: 2024, month: 1, income: 0, outcome: 0 },
      { id: "2024-02", year: 2024, month: 2, income: 0, outcome: 0 },
    ];
    const filtersNone = { ...initialState, months: null };
    const { rerender } = renderMonths(months, filtersNone);
    let checkboxes = screen.getAllByTestId("checkbox");
    // first checkbox is "All months" with data-selected false
    expect(checkboxes[0].getAttribute("data-selected")).toBe("false");

    // rerender with all selected
    (useFragment as jest.Mock).mockReturnValue({
      transactionsStatisticPerMonths: months,
    });
    rerender(
      <FiltersMonths
        dispatch={mockDispatch}
        filters={{ ...initialState, months: ["2024-01", "2024-02"] }}
        statistic={asFragment<FiltersMonths$key>({})}
      />,
    );
    checkboxes = screen.getAllByTestId("checkbox");
    expect(checkboxes[0].getAttribute("data-selected")).toBe("true");

    // rerender with indeterminate
    rerender(
      <FiltersMonths
        dispatch={mockDispatch}
        filters={{ ...initialState, months: ["2024-01"] }}
        statistic={asFragment<FiltersMonths$key>({})}
      />,
    );
    checkboxes = screen.getAllByTestId("checkbox");
    expect(checkboxes[0].getAttribute("data-indeterminate")).toBe("true");
  });

  it("CheckboxGroup per month dispatches SetMonths and AmountValue shows balance", () => {
    const months = [
      { id: "2024-01", year: 2024, month: 1, income: 10000, outcome: -5000 },
      { id: "2024-02", year: 2024, month: 2, income: 0, outcome: 0 },
    ];
    const filters = { ...initialState, months: ["2024-01"] };
    renderMonths(months, filters);
    const checkboxes = screen.getAllByTestId("checkbox");
    // [All months, January, February]
    expect(checkboxes).toHaveLength(3);
    fireEvent.click(within(checkboxes[2]).getByRole("checkbox"));
    expect(mockDispatch).toHaveBeenLastCalledWith({
      payload: ["2024-01", "2024-02"],
      type: FiltersReducerActionType.SetMonths,
    });
    fireEvent.click(within(checkboxes[1]).getByRole("checkbox"));
    expect(mockDispatch).toHaveBeenLastCalledWith({
      payload: null,
      type: FiltersReducerActionType.SetMonths,
    });
    const amounts = screen.getAllByTestId("amount-value");
    expect(amounts.length).toBeGreaterThan(0);
  });

  it("All months checkbox selects every month of the year", () => {
    const months = [
      { id: "2024-01", year: 2024, month: 1, income: 0, outcome: 0 },
      { id: "2024-02", year: 2024, month: 2, income: 0, outcome: 0 },
    ];
    renderMonths(months);
    const allMonths = screen.getAllByTestId("checkbox")[0];
    expect(allMonths).toHaveTextContent("All months");
    fireEvent.click(within(allMonths).getByRole("checkbox"));
    expect(mockDispatch).toHaveBeenLastCalledWith({
      payload: ["2024-01", "2024-02"],
      type: FiltersReducerActionType.SetMonths,
    });
  });

  it("year accordion: first year expanded, toggled by its trigger", () => {
    const months = [
      { id: "2023-01", year: 2023, month: 1, income: 0, outcome: 0 },
      { id: "2024-01", year: 2024, month: 1, income: 0, outcome: 0 },
    ];
    renderMonths(months);
    const trigger2023 = screen.getByRole("button", { name: "2023" });
    const trigger2024 = screen.getByRole("button", { name: "2024" });
    expect(trigger2023).toHaveAttribute("aria-expanded", "true");
    expect(trigger2024).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger2024);
    expect(trigger2024).toHaveAttribute("aria-expanded", "true");
    expect(trigger2023).toHaveAttribute("aria-expanded", "false");
  });

  it("year badge shows selected month count", () => {
    const months = [
      { id: "2024-01", year: 2024, month: 1, income: 0, outcome: 0 },
      { id: "2024-02", year: 2024, month: 2, income: 0, outcome: 0 },
    ];
    renderMonths(months, { ...initialState, months: ["2024-01"] });
    const badge = screen.getByTestId("badge");
    expect(badge).toHaveTextContent("1");
    expect(badge).toHaveAttribute("data-color", "default");
  });
});
