"use client";

import { Currency, DEFAULT_CURRENCY, PubSubChannels } from "@/lib/types";
import { usePubSub } from "@/lib/usePubSub";
import { Spinner, Table } from "@heroui/react";
import { useCallback, useEffect, useMemo } from "react";
import { graphql, useFragment, usePaginationFragment } from "react-relay";
import { RateClaimsTable$key } from "./__generated__/RateClaimsTable.graphql";
import { RateClaimsTable_RenderCell$key } from "./__generated__/RateClaimsTable_RenderCell.graphql";
import RateClaimDateCell from "./cell/RateClaimDateCell";
import RateClaimValueCell from "./cell/RateClaimValueCell";

export const PER_PAGE = 20;

enum Colunms {
  "Date" = "Date",
  "Value" = "Value",
}

export default function RateClaimsTable({
  claims: claims$key,
  currency,
}: {
  claims: RateClaimsTable$key;
  currency: Currency;
}) {
  const {
    data: { rate_claims: claims },
    hasNext,
    isLoadingNext,
    loadNext,
    refetch,
  } = usePaginationFragment(
    graphql`
      fragment RateClaimsTable on Query
      @refetchable(queryName: "RateClaimsPaginationQuery") {
        rate_claims(first: $first, after: $after, currency: $currency)
          @connection(key: "RateClaimsTable_rate_claims") {
          pageInfo {
            endCursor
            hasNextPage
          }
          edges {
            node {
              id
              ...RateClaimsTable_RenderCell
            }
          }
        }
      }
    `,
    claims$key,
  );

  const loadMore = useCallback(() => {
    if (hasNext && !isLoadingNext) {
      loadNext(PER_PAGE);
    }
  }, [hasNext, isLoadingNext, loadNext]);

  const { subscribe } = usePubSub();

  useEffect(() => {
    return subscribe(PubSubChannels.CurrencyExchangeRates, () => {
      refetch({ currency }, { fetchPolicy: "network-only" });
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
      (claims?.edges ?? []).flatMap((edge) =>
        edge?.node?.id == null ? [] : [{ id: edge.node.id, node: edge.node }],
      ),
    [claims?.edges],
  );

  return (
    <Table variant="primary">
      <h2>
        Claims for currency rates for {currency} to {DEFAULT_CURRENCY}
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
                        <RenderCell claim={item.node} columnKey={column.key} />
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
  claim: claim$key,
  columnKey,
}: {
  claim: RateClaimsTable_RenderCell$key;
  columnKey: Colunms;
}) {
  const claim = useFragment(
    graphql`
      fragment RateClaimsTable_RenderCell on CurrencyExchangeRateClaim {
        ...RateClaimDateCell
        ...RateClaimValueCell
      }
    `,
    claim$key,
  );

  switch (columnKey) {
    case Colunms.Date:
      return <RateClaimDateCell claim={claim} />;

    case Colunms.Value:
      return <RateClaimValueCell claim={claim} />;
  }
}
