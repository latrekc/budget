import { Label, Switch } from "@heroui/react";
import { Dispatch, useCallback } from "react";

import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "../FiltersReducer";

export default function ComplitedFilter({
  dispatch,
  filters,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
}) {
  const onOnlyUncomplitedToggle = useCallback(
    () => dispatch({ type: FiltersReducerActionType.ToggleOnlyUncomplited }),
    [dispatch],
  );

  return (
    <Switch
      isSelected={filters.onlyUncomplited}
      onChange={onOnlyUncomplitedToggle}
      size="sm"
    >
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label>Only uncategorised</Label>
      </Switch.Content>
    </Switch>
  );
}
