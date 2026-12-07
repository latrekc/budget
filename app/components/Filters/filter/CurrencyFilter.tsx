import { Dispatch, useCallback } from "react";

import CurrencyIcon from "@/components/CurrencyIcon";
import { Currency } from "@/lib/types";
import { Button, ButtonGroup } from "@heroui/react";
import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "../FiltersReducer";

export default function CurrencyFilter({
  dispatch,
  filters,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
}) {
  const onToggleCurrency = useCallback(
    (currency: Currency) =>
      dispatch({
        payload: currency,
        type: FiltersReducerActionType.ToggleCurrency,
      }),
    [dispatch],
  );

  return (
    <ButtonGroup size="sm" variant="primary">
      {Object.entries(Currency).map(([id, label]) => (
        <Button
          data-testid="currency-button"
          isIconOnly
          key={id}
          onPress={() => onToggleCurrency(label)}
          aria-label={label}
          variant={
            filters.currencies === null || filters.currencies.includes(label)
              ? "primary"
              : "tertiary"
          }
        >
          <CurrencyIcon currency={label} />
        </Button>
      ))}
    </ButtonGroup>
  );
}
