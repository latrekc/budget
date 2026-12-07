"use client";

import { Currency, DEFAULT_CURRENCY, PubSubChannels } from "@/lib/types";
import { usePubSub } from "@/lib/usePubSub";
import { Spinner, Table } from "@heroui/react";
import { useCallback, useEffect, useMemo } from "react";
import { graphql, useFragment, usePaginationFragment } from "react-relay";
import { RatesTable$key } from "./__generated__/RatesTable.graphql";
import { RatesTable_RenderCell$key } from "./__generated__/RatesTable_RenderCell.graphql";
import RateDateCell from "./cell/RateDateCell";
import RateDeleteCell from "./cell/RateDeleteCell";
import RateValueCell from "./cell/RateValueCell";

export const PER_PAGE = 20;

enum Colunms {
  "Date" = "Date",
  "Value" = "Value",
  "Delete" = "",
}

export default function RatesTable({
  currency,
  rates: rates$key,
}: {
  currency: Currency;
  rates: RatesTable$key;
}) {
  const {
    data: { rates },
    hasNext,
    isLoadingNext,
    loadNext,
    refetch,
  } = usePaginationFragment(
    graphql`
      fragment RatesTable on Query
      @refetchable(queryName: "RatesPaginationQuery") {
        rates(first: $first, after: $after, base: $base, target: $target)
          @connection(key: "RatesTable_rates") {
          pageInfo {
            endCursor
            hasNextPage
          }
          edges {
            node {
              id
              ...RatesTable_RenderCell
            }
          }
        }
      }
    `,
    rates$key,
  );

  const loadMore = useCallback(() => {
    if (hasNext && !isLoadingNext) {
      loadNext(PER_PAGE);
    }
  }, [hasNext, isLoadingNext, loadNext]);

  const { subscribe } = usePubSub();

  useEffect(() => {
    return subscribe(PubSubChannels.CurrencyExchangeRates, () => {
      refetch(
        { base: DEFAULT_CURRENCY, target: currency },
        { fetchPolicy: "network-only" },
      );
    });
  }, [currency, refetch, subscribe]);

  const columns = useMemo(
    () =>
      Object.entries(Colunms).map(([id, column]) => ({
        id,
        key: column,
        label: column,
      })),
    [],
  );

  const cellAlign = useCallback((columnKey: Colunms) => {
    switch (columnKey) {
      case Colunms.Date:
        return "text-left";

      case Colunms.Value:
        return "text-right";
    }
  }, []);

  // Skip null edges and nodes without an id, so every row has a unique key.
  const items = useMemo(
    () =>
      (rates?.edges ?? []).flatMap((edge) =>
        edge?.node?.id == null ? [] : [{ id: edge.node.id, node: edge.node }],
      ),
    [rates?.edges],
  );

  return (
    <Table variant="primary">
      <h2>
        Currency rates for {currency} to {DEFAULT_CURRENCY}
      </h2>
      <Table.ScrollContainer className="max-h-[720px] overflow-y-auto">
        <Table.Content aria-label="Rates">
          <Table.Header className="sticky top-0 z-10">
            <Table.Collection items={columns}>
              {(column) => (
                <Table.Column
                  className={cellAlign(column.key)}
                  id={column.id}
                  isRowHeader={column.key === Colunms.Date}
                >
                  {column.label}
                </Table.Column>
              )}
            </Table.Collection>
          </Table.Header>

          <Table.Body renderEmptyState={() => "No records"}>
            <Table.Collection items={items}>
              {(item) => (
                <Table.Row
                  className={"bg-white hover:bg-stone-100"}
                  id={item.id}
                >
                  <Table.Collection items={columns}>
                    {(column) => (
                      <Table.Cell className={cellAlign(column.key)}>
                        <RenderCell columnKey={column.key} rate={item.node} />
                      </Table.Cell>
                    )}
                  </Table.Collection>
                </Table.Row>
              )}
            </Table.Collection>
            {hasNext || isLoadingNext ? (
              <Table.LoadMore
                data-is-loading={isLoadingNext ? "true" : "false"}
                data-testid="table-load-more"
                isLoading={isLoadingNext}
                onLoadMore={loadMore}
              >
                <Table.LoadMoreContent className="flex w-full justify-center">
                  <Spinner color="current" />
                </Table.LoadMoreContent>
              </Table.LoadMore>
            ) : null}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

function RenderCell({
  columnKey,
  rate: rate$key,
}: {
  columnKey: Colunms;
  rate: RatesTable_RenderCell$key;
}) {
  const rate = useFragment(
    graphql`
      fragment RatesTable_RenderCell on CurrencyExchangeRate {
        ...RateDateCell
        ...RateValueCell
        ...RateDeleteCell
      }
    `,
    rate$key,
  );

  switch (columnKey) {
    case Colunms.Date:
      return <RateDateCell rate={rate} />;
    case Colunms.Value:
      return <RateValueCell rate={rate} />;
    case Colunms.Delete:
      return <RateDeleteCell rate={rate} />;
  }
}
