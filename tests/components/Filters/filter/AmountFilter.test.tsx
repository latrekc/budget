import AmountFilter from "@/components/Filters/filter/AmountFilter";
import { initialState } from "@/components/Filters/FiltersReducer";
import { AmountRelation } from "@/lib/types";
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";

type MockProps = Record<string, unknown>;

jest.mock("usehooks-ts", () => ({
  useDebounceValue: (v: MockProps) => [v],
}));

jest.mock("react-icons/fa", () => ({
  FaEquals: () =>
    jest
      .requireActual("react")
      .createElement("span", { "data-testid": "icon-equals" }),
  FaGreaterThan: () =>
    jest
      .requireActual("react")
      .createElement("span", { "data-testid": "icon-greater" }),
  FaLessThan: () =>
    jest
      .requireActual("react")
      .createElement("span", { "data-testid": "icon-less" }),
}));

describe("AmountFilter", () => {
  it("renders input number clearable with label and asserts 1 input", () => {
    const dispatch = jest.fn();
    render(<AmountFilter dispatch={dispatch} filters={initialState} />);
    const inputs = screen.getAllByTestId("amount-input-field");
    expect(inputs.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Search by amount")).toBeInTheDocument();
  });

  it("debounced dispatch SetAmount on value change", () => {
    const dispatch = jest.fn();
    render(<AmountFilter dispatch={dispatch} filters={initialState} />);
    const input = screen.getByTestId("amount-input-field");
    fireEvent.change(input, { target: { value: "123" } });
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: expect.any(Number), payload: "123" }),
    );
  });

  it("clear button empties the amount", () => {
    const dispatch = jest.fn();
    render(
      <AmountFilter
        dispatch={dispatch}
        filters={{ ...initialState, amount: "10" }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear amount" }));
    expect(screen.getByTestId("amount-input-field")).toHaveValue(null);
    expect(dispatch).toHaveBeenLastCalledWith(
      expect.objectContaining({ payload: null }),
    );
  });

  it("dispatches null when empty string", () => {
    const dispatch = jest.fn();
    render(
      <AmountFilter
        dispatch={dispatch}
        filters={{ ...initialState, amount: "10" }}
      />,
    );
    const input = screen.getByTestId("amount-input-field");
    fireEvent.change(input, { target: { value: "" } });
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ payload: null }),
    );
  });

  it("dropdown AmountRelation EQUAL GREATER LESS icons rendered and asserts 3 options", () => {
    const dispatch = jest.fn();
    render(<AmountFilter dispatch={dispatch} filters={initialState} />);
    expect(screen.getAllByTestId("icon-equals").length).toBeGreaterThanOrEqual(
      1,
    );
    expect(screen.getAllByTestId("icon-greater").length).toBeGreaterThanOrEqual(
      1,
    );
    expect(screen.getAllByTestId("icon-less").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole("menuitemradio")).toHaveLength(3);
  });

  it("dispatches SetAmountRelation when a relation is picked", () => {
    const dispatch = jest.fn();
    render(<AmountFilter dispatch={dispatch} filters={initialState} />);
    const greater = screen
      .getAllByRole("menuitemradio")
      .find((item) => item.getAttribute("data-key") === "GREATER")!;
    fireEvent.click(greater);
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ payload: AmountRelation.GREATER }),
    );
  });

  it("does not crash and defaults to EQUAL when the relation selection is cleared", () => {
    // Regression for the `undefined.toString()` crash: react-aria fires
    // onSelectionChange with an empty Set when the selected item is pressed
    // again. The mock's Dropdown.Menu models that deselect.
    const dispatch = jest.fn();
    render(<AmountFilter dispatch={dispatch} filters={initialState} />);
    const equal = screen
      .getAllByRole("menuitemradio")
      .find((item) => item.getAttribute("data-key") === "EQUAL")!;
    expect(equal).toHaveAttribute("aria-checked", "true");
    expect(() => fireEvent.click(equal)).not.toThrow();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ payload: AmountRelation.EQUAL }),
    );
  });
});
