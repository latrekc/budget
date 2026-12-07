"use client";

import { PubSubChannels } from "@/lib/types";
import { usePubSub } from "@/lib/usePubSub";
import { Checkbox, Spinner, Table, type Selection } from "@heroui/react";
import { useCallback, useEffect, useMemo } from "react";
import { graphql, useFragment, usePaginationFragment } from "react-relay";

import { FiltersState } from "../Filters/FiltersReducer";
import { TransactionsTable$key } from "./__generated__/TransactionsTable.graphql";
import { TransactionsTable_Categories$key } from "./__generated__/TransactionsTable_Categories.graphql";
import { TransactionsTable_RenderCell$key } from "./__generated__/TransactionsTable_RenderCell.graphql";
import { TransactionsTable_RenderCell_Categories$key } from "./__generated__/TransactionsTable_RenderCell_Categories.graphql";
import TransactionAmountCell from "./cell/TransactionAmountCell";
import TransactionCategoriesButtonCell from "./cell/TransactionCategoriesButtonCell";
import TransactionCategoriesCell from "./cell/TransactionCategoriesCell";
import TransactionDescriptionCell from "./cell/TransactionDescriptionCell";
import TransactionSourceCell from "./cell/TransactionSourceCell";

enum Colunms {
  "Source" = "Source",
  "Description" = "Description",
  "Amount" = "Amount",
  "Categories" = "Categories",
  "CategoriesButton" = "",
}

export const PER_PAGE = 20;

export type TransactionsSelection =
  | "all"
  | Set<{
      amount: number;
      amount_converted: number;
      transaction: string;
    }>;

export default function TransactionsTable({
  categories: categories$key,
  filters,
  selectedTransactions,
  setSelectedTransactions,
  transactions: transactions$key,
}: {
  categories: TransactionsTable_Categories$key;
  filters: FiltersState;
  selectedTransactions: TransactionsSelection;
  setSelectedTransactions: (selected: TransactionsSelection) => void;
  transactions: TransactionsTable$key;
}) {
  const {
    data: { transactions },
    hasNext,
    isLoadingNext,
    loadNext,
    refetch,
  } = usePaginationFragment(
    graphql`
      fragment TransactionsTable on Query
      @refetchable(queryName: "TransactionsPaginationQuery") {
        transactions(first: $first, after: $after, filters: $filters)
          @connection(key: "TransactionsTable_transactions") {
          pageInfo {
            endCursor
            hasNextPage
          }
          edges {
            node {
              id
              completed
              amount
              amount_converted
              ...TransactionsTable_RenderCell
            }
          }
        }
      }
    `,
    transactions$key,
  );

  const categories = useFragment(
    graphql`
      fragment TransactionsTable_Categories on Query {
        ...TransactionsTable_RenderCell_Categories
      }
    `,
    categories$key,
  );

  const { subscribe } = usePubSub();

  useEffect(() => {
    return subscribe(PubSubChannels.Transactions, () => {
      refetch({ filters }, { fetchPolicy: "network-only" });
    });
  }, [filters, refetch, subscribe]);

  const selectedIds = useMemo<"all" | Set<string>>(() => {
    if (selectedTransactions === "all") {
      return "all";
    }

    let ids: string[] = [];

    if (selectedTransactions instanceof Set) {
      ids = [...selectedTransactions.values()].map(
        (select) => select.transaction,
      );
    }

    return new Set(ids);
  }, [selectedTransactions]);

  const transactionAmounts: Map<string, [number, number]> = useMemo(
    () =>
      (transactions?.edges || []).reduce((amounts, edge) => {
        amounts.set(edge?.node?.id, [
          edge?.node?.amount,
          edge?.node?.amount_converted,
        ]);

        return amounts;
      }, new Map()),
    [transactions],
  );

  const onSelectionChange = useCallback(
    (selected: Selection) => {
      if (selected === "all") {
        setSelectedTransactions("all");
      }

      if (selected instanceof Set) {
        setSelectedTransactions(
          new Set(
            [...selected.values()].map((select) => {
              const selectedAmount = transactionAmounts.get(
                select.toString(),
              ) ?? [0, 0];
              return {
                amount: selectedAmount[0],
                amount_converted: selectedAmount[1],
                transaction: select.toString(),
              };
            }),
          ),
        );
      }
    },
    [setSelectedTransactions, transactionAmounts],
  );

  const loadMore = useCallback(() => {
    if (hasNext && !isLoadingNext) {
      loadNext(PER_PAGE);
    }
  }, [hasNext, isLoadingNext, loadNext]);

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
      case Colunms.Description:
        return "text-left";

      case Colunms.Amount:
        return "text-right";

      case Colunms.Source:
        return "justify-center items-center align-middle";

      case Colunms.Categories:
        return "text-left";

      case Colunms.CategoriesButton:
        return "text-center";
    }
  }, []);

  // Skip null edges and nodes without an id, so every row has a unique key.
  const items = useMemo(
    () =>
      (transactions?.edges ?? []).flatMap((edge) =>
        edge?.node?.id == null ? [] : [{ id: edge.node.id, node: edge.node }],
      ),
    [transactions?.edges],
  );

  return (
    <Table variant="primary">
      <Table.ScrollContainer className="max-h-[720px] overflow-y-auto">
        <Table.Content
          aria-label="Transaction"
          onSelectionChange={onSelectionChange}
          selectedKeys={selectedIds}
          selectionMode="multiple"
        >
          <Table.Header className="sticky top-0 z-10">
            <Table.Column className="pe-0">
              <Checkbox aria-label="Select all" slot="selection">
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                </Checkbox.Content>
              </Checkbox>
            </Table.Column>
            <Table.Collection items={columns}>
              {(column) => (
                <Table.Column
                  className={cellAlign(column.key)}
                  id={column.id}
                  isRowHeader={column.key === Colunms.Description}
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
                  className={`${
                    item.node.completed
                      ? "bg-white hover:bg-stone-100"
                      : "bg-lime-50 hover:bg-lime-100"
                  } `}
                  id={item.id}
                >
                  <Table.Cell className="pe-0">
                    <Checkbox aria-label="Select row" slot="selection">
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                  </Table.Cell>
                  <Table.Collection items={columns}>
                    {(column) => (
                      <Table.Cell className={cellAlign(column.key)}>
                        <RenderCell
                          categories={categories}
                          columnKey={column.key}
                          transaction={item.node}
                        />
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
  categories: categories$key,
  columnKey,
  transaction: transaction$key,
}: {
  categories: TransactionsTable_RenderCell_Categories$key;
  columnKey: Colunms;
  transaction: TransactionsTable_RenderCell$key;
}) {
  const transaction = useFragment(
    graphql`
      fragment TransactionsTable_RenderCell on Transaction {
        ...TransactionDescriptionCell
        ...TransactionAmountCell
        ...TransactionSourceCell
        ...TransactionCategoriesCell
        ...TransactionCategoriesButtonCell
      }
    `,
    transaction$key,
  );

  const categories = useFragment(
    graphql`
      fragment TransactionsTable_RenderCell_Categories on Query {
        ...TransactionCategoriesButtonCell_Categories
      }
    `,
    categories$key,
  );

  switch (columnKey) {
    case Colunms.Description:
      return <TransactionDescriptionCell transaction={transaction} />;

    case Colunms.Amount:
      return <TransactionAmountCell transaction={transaction} />;

    case Colunms.Source:
      return <TransactionSourceCell transaction={transaction} />;

    case Colunms.Categories:
      return <TransactionCategoriesCell transaction={transaction} />;

    case Colunms.CategoriesButton:
      return (
        <TransactionCategoriesButtonCell
          categories={categories}
          transaction={transaction}
        />
      );
  }
}
