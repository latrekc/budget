import { PubSubChannels } from "@/lib/types";
import { usePubSub } from "@/lib/usePubSub";
import {
  Button,
  FieldError,
  Input,
  Label,
  Popover,
  TextField,
} from "@heroui/react";
import { FormEvent, useCallback, useMemo, useState } from "react";
import { LuTextCursorInput } from "react-icons/lu";
import { graphql, useFragment, useMutation } from "react-relay";

import { CategoryEditButton$key } from "./__generated__/CategoryEditButton.graphql";
import { CategoryEditButtonMutation } from "./__generated__/CategoryEditButtonMutation.graphql";

export default function CategoryEditButton({
  category: category$key,
}: {
  category: CategoryEditButton$key;
}) {
  const { publish } = usePubSub();

  const category = useFragment(
    graphql`
      fragment CategoryEditButton on Category {
        id @required(action: THROW)
        name @required(action: THROW)
        parentCategory {
          id @required(action: THROW)
        }
      }
    `,
    category$key,
  );

  const [commitEditMutation, isEditMutationInFlight] =
    useMutation<CategoryEditButtonMutation>(graphql`
      mutation CategoryEditButtonMutation(
        $id: ID!
        $name: String!
        $parent: ID
      ) {
        updateCategory(id: $id, name: $name, parent: $parent) {
          ... on Error {
            error: message
          }
        }
      }
    `);

  const [value, setValue] = useState(category.name);
  const [error, setError] = useState<Error | null>(null);

  // Highlight the input while it holds an unsaved change.
  const variant = useMemo(() => {
    return value.length > 0 && value.trim() != category.name
      ? "primary"
      : "secondary";
  }, [category.name, value]);

  const [isOpen, setIsOpen] = useState(false);

  const onOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      setValue(category.name);
      setError(null);
    },
    [category.name],
  );

  const onEdit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      if (value.trim().length > 0 && value.trim() != category.name) {
        commitEditMutation({
          onCompleted(result) {
            if (result?.updateCategory?.error) {
              setError(new Error(result.updateCategory.error));
            } else {
              setValue(value);
              setError(null);
              setIsOpen(false);
              publish(PubSubChannels.Categories);
            }
          },
          onError(serverError) {
            setError(serverError);
          },
          variables: {
            id: category.id,
            name: value,
            parent: category?.parentCategory?.id,
          },
        });
      }
    },
    [category, commitEditMutation, publish, value],
  );

  const label =
    category.parentCategory != null ? "Edit subcategory" : "Edit category";

  return (
    <Popover isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button
        aria-label="Edit category"
        isIconOnly
        render={(props) => <button {...props} title="Edit category" />}
        size="sm"
        variant="tertiary"
      >
        <LuTextCursorInput size="2em" />
      </Button>
      <Popover.Content className="w-[320px]">
        <Popover.Arrow />
        <Popover.Dialog aria-label={label}>
          <div className="w-full p-4">
            <form onSubmit={onEdit}>
              <TextField
                className="p-4"
                isDisabled={isEditMutationInFlight}
                isInvalid={error != null}
                onChange={setValue}
                value={value}
              >
                <Label>{label}</Label>
                <Input autoFocus data-testid="input" variant={variant} />
                <FieldError>{error?.message}</FieldError>
              </TextField>
            </form>
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
