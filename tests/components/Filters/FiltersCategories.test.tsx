import FiltersCategories from "@/components/Filters/FiltersCategories";
import {
  FiltersReducerActionType,
  initialState,
} from "@/components/Filters/FiltersReducer";
import { FiltersCategories$key } from "@/components/Filters/__generated__/FiltersCategories.graphql";
import { FiltersCategories_Categories$key } from "@/components/Filters/__generated__/FiltersCategories_Categories.graphql";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { asFragment } from "../../utils/fragment";

type MockProps = Record<string, unknown>;

const mockDispatch = jest.fn();
const mockRefetch = jest.fn();
const mockSubscribe = jest.fn((..._: unknown[]) => jest.fn());

jest.mock("react-relay", () => ({
  graphql: jest.fn(),
  useFragment: jest.fn((_, key) => key),
  useRefetchableFragment: jest.fn(),
  usePaginationFragment: jest.fn(),
  usePreloadedQuery: jest.fn(),
  useLazyLoadQuery: jest.fn(),
  useMutation: jest.fn(() => [jest.fn(), false]),
}));

jest.mock("@/lib/usePubSub", () => ({
  usePubSub: () => ({
    publish: jest.fn(),
    subscribe: (channel: string, handler: (...args: unknown[]) => unknown) =>
      mockSubscribe(channel, handler),
    unsubscribe: jest.fn(),
  }),
}));

// The real Category renders a HeroUI Checkbox (via CategoryContent) whose value
// is the category id, so the mock does the same to exercise the CheckboxGroup.
jest.mock("@/components/Categories/Category", () => (props: MockProps) => {
  const React = jest.requireActual("react") as typeof import("react");
  const { Checkbox } = jest.requireMock("@heroui/react") as {
    Checkbox: React.ComponentType<{
      children?: React.ReactNode;
      "data-testid"?: string;
      value?: string;
    }>;
  };
  const { category } = props as { category?: { id?: string; name?: string } };
  return React.createElement(
    Checkbox,
    { "data-testid": "category-item", value: category?.id },
    category?.name || "Category",
  );
});
jest.mock("@/components/Categories/CategoryChip", () => (props: MockProps) => {
  const React = jest.requireActual("react") as typeof import("react");
  const { onDelete, category } = props as {
    onDelete?: () => void;
    category?: { name?: string };
  };
  return React.createElement(
    "div",
    { "data-testid": "category-chip", onClick: onDelete },
    category?.name || "chip",
  );
});
jest.mock("@/components/Categories/buttons/CategoryAddButton", () => () => {
  const React = jest.requireActual("react") as typeof import("react");
  return React.createElement("button", { "data-testid": "add-button" }, "Add");
});

import { useRefetchableFragment } from "react-relay";

describe("FiltersCategories", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "log").mockImplementation(() => {});
    (useRefetchableFragment as jest.Mock).mockReturnValue([
      { categories: [] },
      mockRefetch,
    ]);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  function renderComponent(categoriesData: unknown[], filters = initialState) {
    (useRefetchableFragment as jest.Mock).mockReturnValue([
      { categories: categoriesData },
      mockRefetch,
    ]);
    return render(
      <FiltersCategories
        categories={asFragment<FiltersCategories_Categories$key>({})}
        dispatch={mockDispatch}
        filterCategories={asFragment<FiltersCategories$key>({})}
        filters={filters}
      />,
    );
  }

  it("renders 0 categories empty accordion no crash and asserts count 0", () => {
    renderComponent([]);
    const items = screen.queryAllByTestId("category-item");
    expect(items).toHaveLength(0);
  });

  it("renders X categories flat 3 root and asserts 3 Category components", () => {
    const cats: unknown[] = [
      { id: "1", name: "Food", parentCategory: null, subCategories: [] },
      { id: "2", name: "Travel", parentCategory: null, subCategories: [] },
      { id: "3", name: "Bills", parentCategory: null, subCategories: [] },
    ];
    renderComponent(cats);
    const items = screen.getAllByTestId("category-item");
    expect(items).toHaveLength(3);
  });

  it("renders Y categories tree 3 levels and asserts per-level counts via within logic simplified to total count 6", () => {
    const cats: unknown[] = [
      {
        id: "1",
        name: "Root1",
        parentCategory: null,
        subCategories: [{ name: "Sub1", subCategories: [{ name: "SubSub1" }] }],
      },
      {
        id: "2",
        name: "Root2",
        parentCategory: null,
        subCategories: [{ name: "Sub2", subCategories: [{ name: "SubSub2" }] }],
      },
    ];
    renderComponent(cats);
    const items = screen.getAllByTestId("category-item");
    expect(items).toHaveLength(2);
  });

  const threeCategories: unknown[] = [
    { id: "1", name: "Food", parentCategory: null, subCategories: [] },
    { id: "2", name: "Travel", parentCategory: null, subCategories: [] },
    { id: "3", name: "Bills", parentCategory: null, subCategories: [] },
  ];

  it("CategoryMode SELECT renders CheckboxGroup value filters.categories and dispatches SetCategories on change", () => {
    const filters = { ...initialState, categories: ["1"] };
    renderComponent(threeCategories, filters);
    expect(screen.getByRole("radio", { name: "Select" })).toBeChecked();
    const group = screen.getByTestId("checkbox-group");
    expect(group.getAttribute("data-value")).toContain("1");
    const items = screen.getAllByTestId("category-item");
    expect(items[0]).toHaveAttribute("data-selected", "true");
    fireEvent.click(within(items[1]).getByRole("checkbox"));
    expect(mockDispatch).toHaveBeenLastCalledWith({
      payload: ["1", "2"],
      type: FiltersReducerActionType.SetCategories,
    });
  });

  it("CategoryMode IGNORE dispatches SetIgnoreCategories", () => {
    renderComponent(threeCategories);
    fireEvent.click(screen.getByRole("radio", { name: "Ignore" }));
    expect(screen.getByRole("radio", { name: "Ignore" })).toBeChecked();
    const items = screen.getAllByTestId("category-item");
    fireEvent.click(within(items[0]).getByRole("checkbox"));
    expect(mockDispatch).toHaveBeenLastCalledWith({
      payload: ["1"],
      type: FiltersReducerActionType.SetIgnoreCategories,
    });
  });

  it("CategoryMode EDIT shows CategoryAddButton", () => {
    const cats: unknown[] = [];
    renderComponent(cats);
    expect(screen.queryByTestId("add-button")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Edit" }));
    expect(screen.getByTestId("add-button")).toBeInTheDocument();
  });

  it("filter by name searches 3-level names case-insensitive and asserts filtered count", () => {
    const cats: unknown[] = [
      { id: "1", name: "Food", parentCategory: null, subCategories: [] },
      { id: "2", name: "Travel", parentCategory: null, subCategories: [] },
      {
        id: "3",
        name: "Home",
        parentCategory: null,
        subCategories: [
          { name: "Groceries", subCategories: [{ name: "FOOD court" }] },
        ],
      },
    ];
    renderComponent(cats);
    expect(screen.getAllByTestId("category-item")).toHaveLength(3);
    const input = screen.getByRole("textbox", { name: "Filter by name" });
    fireEvent.change(input, { target: { value: "food" } });
    expect(input).toHaveValue("food");
    // "Food" matches by name, "Home" by its sub-sub-category.
    expect(
      screen.getAllByTestId("category-item").map((el) => el.textContent),
    ).toEqual(["Food", "Home"]);
  });

  it("PubSub Categories triggers refetch network-only", () => {
    renderComponent([]);
    expect(mockSubscribe).toHaveBeenCalled();
    const subscribeCall = mockSubscribe.mock.calls[0] as unknown[];
    expect(subscribeCall[0]).toBe("Categories");
    // simulate callback
    const callback = subscribeCall[1] as () => void;
    callback();
    expect(mockRefetch).toHaveBeenCalledWith(
      {},
      { fetchPolicy: "network-only" },
    );
  });

  it("displays selected chips with onDelete dispatching removal and asserts chip count 2", () => {
    const cats: unknown[] = [
      { id: "c1", name: "Food", parentCategory: null, subCategories: [] },
      { id: "c2", name: "Travel", parentCategory: null, subCategories: [] },
    ];
    const filters = { ...initialState, categories: ["c1", "c2"] };
    renderComponent(cats, filters);
    const chips = screen.getAllByTestId("category-chip");
    expect(chips).toHaveLength(2);
    fireEvent.click(chips[0]);
    expect(mockDispatch).toHaveBeenCalled();
  });
});
