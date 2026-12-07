import { CloseButton, InputGroup, Label, TextField } from "@heroui/react";
import { Dispatch, useCallback, useEffect, useState } from "react";
import { useDebounceValue } from "usehooks-ts";

import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "../FiltersReducer";

export default function DescriptionFilter({
  dispatch,
  filters,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
}) {
  const [searchValue, setSearchValue] = useState<string>(filters.search ?? "");
  const [debouncedSearch] = useDebounceValue<string>(searchValue, 500);

  const onSearch = useCallback((search: string) => setSearchValue(search), []);

  useEffect(() => {
    dispatch({
      payload: debouncedSearch.length > 0 ? debouncedSearch : null,
      type: FiltersReducerActionType.SetSearch,
    });
  }, [debouncedSearch, dispatch]);

  return (
    <TextField
      className="mr-6 w-auto grow"
      onChange={onSearch}
      value={searchValue}
    >
      <Label>Search by description</Label>
      <InputGroup>
        <InputGroup.Input />
        {searchValue.length > 0 && (
          <InputGroup.Suffix>
            <CloseButton
              aria-label="Clear search"
              onPress={() => onSearch("")}
            />
          </InputGroup.Suffix>
        )}
      </InputGroup>
    </TextField>
  );
}
