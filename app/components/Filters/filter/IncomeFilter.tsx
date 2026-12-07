import { Label, Switch } from "@heroui/react";
import { Dispatch, useCallback } from "react";

import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "../FiltersReducer";

export default function IncomeFilter({
  dispatch,
  filters,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
}) {
  const onOnlyIncomeToggle = useCallback(
    () => dispatch({ type: FiltersReducerActionType.ToggleOnlyIncome }),
    [dispatch],
  );

  return (
    <Switch
      isSelected={filters.onlyIncome}
      onChange={onOnlyIncomeToggle}
      size="sm"
    >
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label>Only income</Label>
      </Switch.Content>
    </Switch>
  );
}
