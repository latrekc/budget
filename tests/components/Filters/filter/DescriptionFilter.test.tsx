import DescriptionFilter from "@/components/Filters/filter/DescriptionFilter";
import { initialState } from "@/components/Filters/FiltersReducer";
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";

jest.mock("usehooks-ts", () => ({
  useDebounceValue: (v: Record<string, unknown>) => [v],
}));

describe("DescriptionFilter", () => {
  it("renders Input clearable debounced and asserts 1 input", () => {
    const dispatch = jest.fn();
    render(<DescriptionFilter dispatch={dispatch} filters={initialState} />);
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(
      screen.getByRole("textbox", { name: "Search by description" }),
    ).toBeInTheDocument();
    // Clear button only shows once there is something to clear.
    expect(
      screen.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();
  });

  it("dispatches SetSearch on value change", () => {
    const dispatch = jest.fn();
    render(<DescriptionFilter dispatch={dispatch} filters={initialState} />);
    fireEvent.change(
      screen.getByRole("textbox", { name: "Search by description" }),
      {
        target: { value: "coffee" },
      },
    );
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ payload: "coffee" }),
    );
  });

  it("dispatches null on empty", () => {
    const dispatch = jest.fn();
    render(
      <DescriptionFilter
        dispatch={dispatch}
        filters={{ ...initialState, search: "x" }}
      />,
    );
    fireEvent.change(
      screen.getByRole("textbox", { name: "Search by description" }),
      {
        target: { value: "" },
      },
    );
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ payload: null }),
    );
  });

  it("clears the search with the clear button", () => {
    const dispatch = jest.fn();
    render(
      <DescriptionFilter
        dispatch={dispatch}
        filters={{ ...initialState, search: "coffee" }}
      />,
    );
    const input = screen.getByRole("textbox", {
      name: "Search by description",
    });
    expect(input).toHaveValue("coffee");
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(dispatch).toHaveBeenLastCalledWith(
      expect.objectContaining({ payload: null }),
    );
  });
});
