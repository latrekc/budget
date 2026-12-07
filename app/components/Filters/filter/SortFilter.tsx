import { Label, Switch } from "@heroui/react";
import { Dispatch, useCallback } from "react";

import { SortBy } from "@/lib/types";
import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "../FiltersReducer";

export default function SortFilter({
  dispatch,
  filters,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
}) {
  const onSortByToggle = useCallback(
    () => dispatch({ type: FiltersReducerActionType.ToggleSortBy }),
    [dispatch],
  );

  return (
    <Switch
      isSelected={filters.sortBy === SortBy.Amount}
      onChange={onSortByToggle}
      size="sm"
    >
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label>Sort by amount</Label>
      </Switch.Content>
    </Switch>
  );
}
