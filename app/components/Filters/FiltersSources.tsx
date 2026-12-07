import { Checkbox, CheckboxGroup, Chip, CloseButton } from "@heroui/react";
import { Dispatch, useCallback, useMemo } from "react";

import { DEFAULT_CURRENCY } from "@/lib/types";
import { graphql, useFragment } from "react-relay";
import AmountValue from "../AmountValue";
import SourceImage from "../SourceImage";
import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "./FiltersReducer";
import { FiltersSources$key } from "./__generated__/FiltersSources.graphql";

export default function FiltersSources({
  dispatch,
  filters,
  statistic: statistic$key,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
  statistic: FiltersSources$key;
}) {
  const data = useFragment(
    graphql`
      fragment FiltersSources on Query {
        transactionsStatisticPerSource {
          income @required(action: THROW)
          outcome @required(action: THROW)
          source @required(action: THROW)
        }
      }
    `,
    statistic$key,
  );

  const sources = useMemo(
    () => data.transactionsStatisticPerSource ?? [],
    [data.transactionsStatisticPerSource],
  );

  const setSelected = useCallback(
    (value: string[]) => {
      dispatch({
        payload:
          value.length > 0 && value.length < sources.length ? value : null,
        type: FiltersReducerActionType.SetSources,
      });
    },
    [dispatch, sources.length],
  );

  const value = useMemo(
    () => (filters.sources != null ? [...filters.sources] : []),
    [filters.sources],
  );

  const onRemove = useCallback(
    (toRemove: string) => {
      const newValue = filters.sources!.filter((item) => item !== toRemove);

      dispatch({
        payload: newValue.length ? newValue : null,
        type: FiltersReducerActionType.SetSources,
      });
    },
    [dispatch, filters.sources],
  );

  return (
    <>
      {filters.sources && (
        <div className="inline-flex flex-wrap items-center justify-start gap-2 pb-3">
          {filters.sources?.map((source) => (
            <Chip key={source} variant="tertiary">
              {source}
              <CloseButton
                aria-label={`Remove ${source}`}
                onPress={() => onRemove(source)}
              />
            </Chip>
          ))}
        </div>
      )}

      <CheckboxGroup
        aria-label="Filter by source"
        className="gap-1"
        data-testid="checkbox-group"
        onChange={setSelected}
        value={value}
      >
        {sources.map(({ income, outcome, source }) => (
          <Checkbox
            className="m-0 min-w-[100%] flex-none cursor-pointer gap-2 rounded-lg border-2 border-white p-4 hover:bg-default data-[selected=true]:border-accent"
            data-testid="source-item"
            key={source}
            value={source}
          >
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <div className="flex flex-row items-center gap-4 text-xl">
                <SourceImage source={source} />
                <span>{source}</span>
                {income !== 0 && (
                  <AmountValue
                    amount={income}
                    currency={DEFAULT_CURRENCY}
                    round
                  />
                )}
                {income !== 0 && outcome !== 0 && " / "}
                {outcome !== 0 && (
                  <AmountValue
                    amount={outcome}
                    currency={DEFAULT_CURRENCY}
                    round
                  />
                )}
              </div>
            </Checkbox.Content>
          </Checkbox>
        ))}
      </CheckboxGroup>
    </>
  );
}
