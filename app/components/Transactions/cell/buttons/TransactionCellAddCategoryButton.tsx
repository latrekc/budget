import { Button, Popover } from "@heroui/react";
import { useState } from "react";
import { TiPlus } from "react-icons/ti";
import { graphql, useFragment } from "react-relay";

import TransactionSetCategoryButton from "../../TransactionSetCategoryButton";
import { TransactionCellAddCategoryButton$key } from "./__generated__/TransactionCellAddCategoryButton.graphql";
import { TransactionCellAddCategoryButton_Categories$key } from "./__generated__/TransactionCellAddCategoryButton_Categories.graphql";

export default function TransactionCellAddCategoryButton({
  categories: categories$key,
  transaction: transaction$key,
}: {
  categories: TransactionCellAddCategoryButton_Categories$key;
  transaction: TransactionCellAddCategoryButton$key;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const { amount, id } = useFragment(
    graphql`
      fragment TransactionCellAddCategoryButton on Transaction {
        id @required(action: THROW)
        amount @required(action: THROW)
      }
    `,
    transaction$key,
  );

  const categories = useFragment(
    graphql`
      fragment TransactionCellAddCategoryButton_Categories on Query {
        ...TransactionSetCategoryButton_Categories
      }
    `,
    categories$key,
  );

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button
        aria-label="Set category"
        className="p-0"
        data-testid="add-button-trigger"
        isIconOnly
        render={(props) => <button {...props} title="Set category" />}
        size="sm"
        variant="tertiary"
      >
        <TiPlus size="1em" />
      </Button>

      <Popover.Content className="w-[320px]">
        <Popover.Arrow />
        <Popover.Dialog aria-label="Set category">
          <div className="w-full p-4">
            <TransactionSetCategoryButton
              categories={categories}
              onCompleted={() => setIsOpen(false)}
              transactions={[{ amount, transaction: id }]}
            />
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
