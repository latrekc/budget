"use client";

import { Button, Popover } from "@heroui/react";
import { useCallback, useMemo, useState } from "react";

import { graphql, useFragment } from "react-relay";
import TransactionSetCategoryButton from "../../Transactions/TransactionSetCategoryButton";
import { TransactionsSelection } from "../../Transactions/TransactionsTable";
import { FiltersState } from "../FiltersReducer";
import { CategoriesFilter_Categories$key } from "./__generated__/CategoriesFilter_Categories.graphql";

export default function CategoriesFilter({
  categories: categories$key,
  filters,
  selectedTransactions,
  setSelectedTransactions,
}: {
  categories: CategoriesFilter_Categories$key;
  filters: FiltersState;
  selectedTransactions: TransactionsSelection;
  setSelectedTransactions: (selected: TransactionsSelection) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const categories = useFragment(
    graphql`
      fragment CategoriesFilter_Categories on Query {
        ...TransactionSetCategoryButton_Categories
      }
    `,
    categories$key,
  );

  const transactions = useMemo(() => {
    if (selectedTransactions === "all") {
      return "all";
    }

    if (selectedTransactions instanceof Set) {
      return [...selectedTransactions.values()];
    }
    return [];
  }, [selectedTransactions]);

  const onSetCategories = useCallback(() => {
    setSelectedTransactions(new Set());
    setIsOpen(false);
  }, [setSelectedTransactions]);

  const isDisabled = transactions.length == 0;

  return (
    <div className="inline-flex items-center justify-start gap-x-3">
      <Popover
        isOpen={isOpen}
        onOpenChange={(open) => setIsOpen(open && !isDisabled)}
      >
        <Popover.Trigger>
          <Button
            data-testid="categories-button"
            isDisabled={isDisabled}
            size="sm"
            variant="tertiary"
          >
            Set category
          </Button>
        </Popover.Trigger>

        <Popover.Content className="w-[320px]">
          <Popover.Dialog aria-label="Set category">
            <Popover.Arrow />
            <div className="w-full p-4">
              <TransactionSetCategoryButton
                categories={categories}
                filters={filters}
                onCompleted={onSetCategories}
                transactions={transactions}
              />
            </div>
          </Popover.Dialog>
        </Popover.Content>
      </Popover>
    </div>
  );
}
