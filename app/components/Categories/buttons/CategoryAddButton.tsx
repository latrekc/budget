import { PubSubChannels } from "@/lib/types";
import { usePubSub } from "@/lib/usePubSub";
import {
  Button,
  CloseButton,
  FieldError,
  InputGroup,
  Label,
  Popover,
  TextField,
} from "@heroui/react";
import { FormEvent, useCallback, useMemo, useState } from "react";
import { TiPlus } from "react-icons/ti";
import { graphql, useMutation } from "react-relay";

import { CategoryAddButtonMutation } from "./__generated__/CategoryAddButtonMutation.graphql";

export default function CategoryAddButton({
  parent,
  withLabel,
}: {
  parent?: string;
  withLabel?: boolean;
}) {
  const { publish } = usePubSub();

  const [value, setValue] = useState("");
  const [error, setError] = useState<Error | null>(null);

  const onClear = useCallback(() => {
    setValue("");
    setError(null);
  }, []);

  const variant = useMemo(() => {
    return value.length > 0 ? "primary" : "secondary";
  }, [value]);

  const [commitMutation, isMutationInFlight] =
    useMutation<CategoryAddButtonMutation>(graphql`
      mutation CategoryAddButtonMutation($name: String!, $parent: ID) {
        createCategory(name: $name, parent: $parent) {
          ... on MutationCreateCategorySuccess {
            data {
              ...Category
            }
          }
          ... on Error {
            error: message
          }
        }
      }
    `);

  const [isOpen, setIsOpen] = useState(false);

  const onSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (value.trim().length > 0) {
        commitMutation({
          onCompleted(result) {
            if (result?.createCategory?.error) {
              setError(new Error(result.createCategory.error));
            } else {
              setValue("");
              setError(null);
              setIsOpen(false);
              publish(PubSubChannels.Categories);
            }
          },
          onError(serverError) {
            setError(serverError);
          },
          variables: {
            name: value.trim(),
            parent,
          },
        });
      }
    },
    [commitMutation, parent, publish, value],
  );

  const onOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      setValue("");
      setError(null);
    },
    [setIsOpen, setValue, setError],
  );

  const label = parent != null ? "Add subcategory" : "Add category";

  return (
    <Popover isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button
        aria-label={label}
        isIconOnly={!withLabel}
        size="sm"
        render={(props) => <button {...props} title={label} />}
        variant="tertiary"
      >
        <TiPlus size="2em" />
        {withLabel ? label : null}
      </Button>
      <Popover.Content className="w-[320px]">
        <Popover.Arrow />
        <Popover.Dialog aria-label={label}>
          <div className="w-full p-4">
            <form onSubmit={onSubmit}>
              <TextField
                className="p-4"
                isDisabled={isMutationInFlight}
                isInvalid={error != null}
                onChange={setValue}
                value={value}
              >
                <Label>{label}</Label>
                <InputGroup variant={variant}>
                  <InputGroup.Input autoFocus data-testid="input" />
                  {value.length > 0 ? (
                    <InputGroup.Suffix>
                      <CloseButton
                        aria-label="Clear"
                        data-testid="clear-button"
                        onPress={onClear}
                      />
                    </InputGroup.Suffix>
                  ) : null}
                </InputGroup>
                <FieldError>{error?.message}</FieldError>
              </TextField>
            </form>
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
