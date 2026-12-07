import {
  Button,
  CloseButton,
  Dropdown,
  InputGroup,
  Label,
  Selection,
  TextField,
} from "@heroui/react";
import { Dispatch, useCallback, useEffect, useMemo, useState } from "react";
import { useDebounceValue } from "usehooks-ts";

import { FaEquals, FaGreaterThan, FaLessThan } from "react-icons/fa";

import { AmountRelation, enumFromStringValue } from "@/lib/types";
import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "../FiltersReducer";

export default function AmountFilter({
  dispatch,
  filters,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
}) {
  const [amountValue, setAmountValue] = useState<string>(filters.amount ?? "");
  const [debouncedAmount] = useDebounceValue<string>(amountValue, 500);

  const onSearch = useCallback((amount: string) => setAmountValue(amount), []);

  useEffect(() => {
    dispatch({
      payload:
        debouncedAmount.trim().length > 0 ? debouncedAmount.trim() : null,
      type: FiltersReducerActionType.SetAmount,
    });
  }, [debouncedAmount, dispatch]);

  const icons = useMemo(
    () => ({
      [AmountRelation.EQUAL]: <FaEquals />,
      [AmountRelation.GREATER]: <FaGreaterThan />,
      [AmountRelation.LESS]: <FaLessThan />,
    }),
    [],
  );

  const relations = Object.entries(AmountRelation).map(([id, label]) => (
    <Dropdown.Item id={id} key={id} textValue={label}>
      <div className="flex items-center gap-6">
        {icons[label]} <Label>{label}</Label>
      </div>
      <Dropdown.ItemIndicator />
    </Dropdown.Item>
  ));

  const onAmountRelationChange = useCallback(
    (relation: Selection) => {
      let value = AmountRelation.EQUAL;

      if (relation instanceof Set) {
        value = enumFromStringValue<AmountRelation>(
          AmountRelation,
          [...relation.values()][0]?.toString() ?? AmountRelation.EQUAL,
        );
      }

      dispatch({
        payload: value,
        type: FiltersReducerActionType.SetAmountRelation,
      });
    },
    [dispatch],
  );

  return (
    <TextField
      className="w-auto"
      onChange={onSearch}
      type="number"
      value={amountValue}
    >
      <Label>Search by amount</Label>
      <InputGroup>
        <InputGroup.Prefix>
          <Dropdown>
            <Button
              aria-label="Amount relation"
              isIconOnly
              size="sm"
              variant="ghost"
            >
              {icons[filters.amountRelation ?? AmountRelation.EQUAL]}
            </Button>
            <Dropdown.Popover>
              <Dropdown.Menu
                aria-label="Amount relation"
                onSelectionChange={onAmountRelationChange}
                selectedKeys={[filters.amountRelation ?? AmountRelation.EQUAL]}
                selectionMode="single"
              >
                {relations}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </InputGroup.Prefix>
        <InputGroup.Input data-testid="amount-input-field" />
        {amountValue.length > 0 && (
          <InputGroup.Suffix>
            <CloseButton
              aria-label="Clear amount"
              onPress={() => onSearch("")}
            />
          </InputGroup.Suffix>
        )}
      </InputGroup>
    </TextField>
  );
}
