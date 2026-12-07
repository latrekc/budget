"use client";

import {
  Accordion,
  Badge,
  Checkbox,
  CheckboxGroup,
  Chip,
  CloseButton,
  Key,
  Radio,
  RadioGroup,
  Separator,
} from "@heroui/react";
import { Dispatch, useCallback, useMemo, useState } from "react";
import { graphql, useFragment } from "react-relay";

import { monthNames } from "@/lib/dates";
import { DEFAULT_CURRENCY } from "@/lib/types";
import AmountValue, { Size } from "../AmountValue";
import {
  FiltersReducerAction,
  FiltersReducerActionType,
  FiltersState,
} from "./FiltersReducer";
import { FiltersMonths$key } from "./__generated__/FiltersMonths.graphql";

type Year = {
  income: number;
  months: {
    id: string;
    income: number;
    month: number;
    outcome: number;
    year: number;
  }[];
  outcome: number;
};
type Result = Map<number, Year>;

enum YearSelectedMonthsState {
  ALL = "ALL",
  INDETERMINATE = "Indeterminate",
  NONE = "NONE",
}

enum YearMode {
  CALENDAR = "CALENDAR",
  TAX = "TAX",
}

export default function FiltersMonths({
  dispatch,
  filters,
  statistic: statistic$key,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filters: FiltersState;
  statistic: FiltersMonths$key;
}) {
  const data = useFragment(
    graphql`
      fragment FiltersMonths on Query {
        transactionsStatisticPerMonths {
          id @required(action: THROW)
          year @required(action: THROW)
          month @required(action: THROW)
          income @required(action: THROW)
          outcome @required(action: THROW)
        }
      }
    `,
    statistic$key,
  );

  const [yearMode, setYearMode] = useState<YearMode>(YearMode.CALENDAR);

  const months = useMemo(
    () => data.transactionsStatisticPerMonths ?? [],
    [data.transactionsStatisticPerMonths],
  );

  const filterMonthsState = useMemo(
    () => (filters.months != null ? [...filters.months] : []),
    [filters.months],
  );

  const years: Result = useMemo(
    () =>
      months.reduce((accumulator: Result, currentValue) => {
        const currentYear = (() => {
          switch (yearMode) {
            case YearMode.CALENDAR:
              return currentValue.year;
            case YearMode.TAX:
              return currentValue.month > 4
                ? currentValue.year + 1
                : currentValue.year;
          }
        })();

        let year = accumulator.get(currentYear);

        if (year == undefined) {
          year = {
            income: 0,
            months: [],
            outcome: 0,
          };
          accumulator.set(currentYear, year);
        }

        year.months.push(currentValue);
        year.income += currentValue.income;
        year.outcome += currentValue.outcome;
        return accumulator;
      }, new Map()),
    [months, yearMode],
  );

  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(() => {
    const firstYear = [...years.keys()][0];
    return new Set(firstYear == undefined ? [] : [firstYear.toString()]);
  });
  const onExpandedChange = useCallback(
    (keys: Set<Key>) => setExpandedKeys(keys),
    [],
  );

  const onSetYearMode = useCallback(
    (value: string) => setYearMode(value as YearMode),
    [],
  );

  return (
    <div className="max-h-[720px] min-h-[720px] overflow-scroll">
      <ChipsComponent
        dispatch={dispatch}
        filterMonthsState={filterMonthsState}
        yearMode={yearMode}
        years={years}
      />
      <RadioGroup
        aria-label="Year mode"
        className="py-6"
        onChange={onSetYearMode}
        orientation="horizontal"
        value={yearMode}
      >
        <ModeRadio value={YearMode.CALENDAR}>Calendar year</ModeRadio>
        <ModeRadio value={YearMode.TAX}>Tax year</ModeRadio>
      </RadioGroup>
      <Accordion
        expandedKeys={expandedKeys}
        onExpandedChange={onExpandedChange}
      >
        {[...years.entries()]
          .sort()
          .reverse()
          .map(([yearNumber, year]) => {
            const [selectedState, selectedCount] = getYearSelectedState(
              year,
              filterMonthsState,
            );

            return (
              <Accordion.Item
                id={yearNumber.toString()}
                key={yearNumber.toString()}
              >
                <Accordion.Heading>
                  <Accordion.Trigger aria-label={yearNumber.toString()}>
                    <div className="flex w-full flex-col">
                      <div className="flex w-full justify-between">
                        <Badge.Anchor>
                          <span className="text-2xl">
                            {getYearName(yearNumber, yearMode)}
                          </span>
                          {selectedState !== YearSelectedMonthsState.NONE && (
                            <Badge
                              color={
                                selectedState === YearSelectedMonthsState.ALL
                                  ? "accent"
                                  : "default"
                              }
                              size="sm"
                              variant="soft"
                            >
                              {selectedCount}
                            </Badge>
                          )}
                        </Badge.Anchor>
                        <AmountValue
                          amount={
                            (year.income * 100 + year.outcome * 100) / 100
                          }
                          currency={DEFAULT_CURRENCY}
                          round
                          size={Size.Big}
                        />
                      </div>
                      {year.income !== 0 && year.outcome !== 0 ? (
                        <div className="text-right">
                          <Balance
                            income={year.income}
                            outcome={year.outcome}
                          />
                        </div>
                      ) : null}
                    </div>
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body>
                    <YearComponent
                      dispatch={dispatch}
                      filterMonthsState={filterMonthsState}
                      key={yearNumber}
                      year={year}
                      yearMode={yearMode}
                      yearNumber={yearNumber}
                    />
                  </Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            );
          })}
      </Accordion>
    </div>
  );
}

function getYearName(yearNumber: number, yearMode: YearMode) {
  return yearMode === YearMode.CALENDAR
    ? yearNumber
    : `${yearNumber - 1} to ${yearNumber}`;
}

function ChipsComponent({
  dispatch,
  filterMonthsState,
  yearMode,
  years,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filterMonthsState: string[];
  yearMode: YearMode;
  years: Result;
}) {
  const onRemoveMonth = useCallback(
    (toRemove: string) => {
      const newValue = filterMonthsState.filter((item) => item !== toRemove);

      dispatch({
        payload: newValue.length ? newValue : null,
        type: FiltersReducerActionType.SetMonths,
      });
    },
    [dispatch, filterMonthsState],
  );

  const onRemoveYear = useCallback(
    (year: Year) => {
      const newValue = filterMonthsState.filter(
        (item) => !year.months.some(({ id }) => id === item),
      );

      dispatch({
        payload: newValue.length ? newValue : null,
        type: FiltersReducerActionType.SetMonths,
      });
    },
    [dispatch, filterMonthsState],
  );

  return filterMonthsState.length > 0 ? (
    <div className="inline-flex flex-wrap items-center justify-start gap-2">
      {[...years.entries()].map(([yearNumber, year]) => {
        switch (getYearSelectedState(year, filterMonthsState)[0]) {
          case YearSelectedMonthsState.NONE:
            return null;
          case YearSelectedMonthsState.ALL:
            return (
              <Chip color="accent" key={yearNumber} variant="tertiary">
                {getYearName(yearNumber, yearMode)}
                <CloseButton
                  aria-label={`Remove ${getYearName(yearNumber, yearMode)}`}
                  onPress={() => onRemoveYear(year)}
                />
              </Chip>
            );
          case YearSelectedMonthsState.INDETERMINATE:
            return year.months.map(({ id, month }) =>
              filterMonthsState.includes(id) ? (
                <Chip key={id} variant="tertiary">
                  {monthNames.get(month)} {yearNumber}
                  <CloseButton
                    aria-label={`Remove ${monthNames.get(month)} ${yearNumber}`}
                    onPress={() => onRemoveMonth(id)}
                  />
                </Chip>
              ) : null,
            );
        }
      })}
    </div>
  ) : null;
}

function getYearSelectedState(year: Year, filterMonthsState: string[]) {
  const selected = year.months.filter(({ id }) =>
    filterMonthsState.includes(id),
  ).length;

  switch (selected) {
    case 0:
      return [YearSelectedMonthsState.NONE, 0];
    case year.months.length:
      return [YearSelectedMonthsState.ALL, selected];
    default:
      return [YearSelectedMonthsState.INDETERMINATE, selected];
  }
}

function YearComponent({
  dispatch,
  filterMonthsState,
  year,
  yearMode,
  yearNumber,
}: {
  dispatch: Dispatch<FiltersReducerAction>;
  filterMonthsState: string[];
  year: Year;
  yearMode: YearMode;
  yearNumber: number;
}) {
  const yearSelection = useMemo(
    () => getYearSelectedState(year, filterMonthsState)[0],
    [filterMonthsState, year],
  );

  const toggleSelectedYear = useCallback(
    (selected: boolean) => {
      let newValue = [...filterMonthsState];

      year.months.forEach(({ id }) => {
        if (selected) {
          if (!filterMonthsState.includes(id)) {
            newValue.push(id);
          }
        } else {
          newValue = newValue.filter((newId) => newId !== id);
        }
      });

      dispatch({
        payload: newValue,
        type: FiltersReducerActionType.SetMonths,
      });
    },
    [dispatch, filterMonthsState, year.months],
  );

  const setSelected = useCallback(
    (value: string[]) => {
      dispatch({
        payload: value.length > 0 ? value : null,
        type: FiltersReducerActionType.SetMonths,
      });
    },
    [dispatch],
  );

  return (
    <>
      {year.months.length > 1 ? (
        <>
          <Checkbox
            className="m-0 mt-1 min-w-[100%] flex-none cursor-pointer gap-4 p-4 hover:bg-default"
            isIndeterminate={
              yearSelection === YearSelectedMonthsState.INDETERMINATE
            }
            isSelected={yearSelection === YearSelectedMonthsState.ALL}
            key={yearNumber}
            onChange={toggleSelectedYear}
            value={yearNumber.toString()}
          >
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              All months
            </Checkbox.Content>
          </Checkbox>
          <Separator />
        </>
      ) : null}

      <CheckboxGroup
        aria-label="Filter by month"
        onChange={setSelected}
        value={filterMonthsState}
      >
        {year.months.map(({ id, income, month, outcome, year: monthYear }) => (
          <Checkbox
            className="m-0 mt-1 min-w-[100%] flex-none cursor-pointer gap-4 rounded-lg border-2 border-white p-4 hover:bg-default data-[selected=true]:border-accent"
            key={id}
            value={id}
          >
            <Checkbox.Content className="w-full">
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <div className="w-full">
                <div className="flex justify-between text-xl">
                  {monthNames.get(month)}
                  <AmountValue
                    amount={(income * 100 + outcome * 100) / 100}
                    currency={DEFAULT_CURRENCY}
                    round
                    size={Size.Big}
                  />
                </div>

                <div className="flex flex-row-reverse justify-between text-xl">
                  <div>
                    <Balance income={income} outcome={outcome} />
                  </div>
                  {yearMode === YearMode.TAX ? (
                    <div
                      className={`text-base ${
                        monthYear === yearNumber
                          ? "text-muted"
                          : "text-muted/50"
                      }`}
                    >
                      {monthYear}
                    </div>
                  ) : null}
                </div>
              </div>
            </Checkbox.Content>
          </Checkbox>
        ))}
      </CheckboxGroup>
    </>
  );
}

function Balance({ income, outcome }: { income: number; outcome: number }) {
  return (
    <>
      <AmountValue
        amount={income}
        currency={DEFAULT_CURRENCY}
        round
        size={Size.Small}
      />
      {" - "}
      <AmountValue
        abs
        amount={outcome}
        currency={DEFAULT_CURRENCY}
        round
        size={Size.Small}
      />
    </>
  );
}

function ModeRadio({ children, value }: { children: string; value: string }) {
  return (
    <Radio value={value}>
      <Radio.Content>
        <Radio.Control>
          <Radio.Indicator />
        </Radio.Control>
        {children}
      </Radio.Content>
    </Radio>
  );
}
