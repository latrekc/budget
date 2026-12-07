import { PubSubChannels } from "@/lib/types";
import { usePubSub } from "@/lib/usePubSub";
import { Button, ButtonGroup, Popover } from "@heroui/react";
import { format } from "date-format-parse";
import { useCallback } from "react";
import { TiDelete } from "react-icons/ti";
import { graphql, useFragment, useMutation } from "react-relay";
import { RateDeleteCell$key } from "./__generated__/RateDeleteCell.graphql";
import { RateDeleteCellMutation } from "./__generated__/RateDeleteCellMutation.graphql";

export default function RateDeleteCell({
  rate: rate$key,
}: {
  rate: RateDeleteCell$key;
}) {
  const { base, date, id, target } = useFragment(
    graphql`
      fragment RateDeleteCell on CurrencyExchangeRate {
        id @required(action: THROW)
        base @required(action: THROW)
        target @required(action: THROW)
        date @required(action: THROW)
      }
    `,
    rate$key,
  );

  const { publish } = usePubSub();

  const [commitDeleteMutation, isDeleteMutationInFlight] =
    useMutation<RateDeleteCellMutation>(graphql`
      mutation RateDeleteCellMutation($id: ID!) {
        deleteCurrencyExhangeRate(id: $id) {
          ... on Error {
            error: message
          }
        }
      }
    `);

  const onDelete = useCallback(() => {
    commitDeleteMutation({
      onCompleted(result) {
        if (result?.deleteCurrencyExhangeRate?.error) {
          alert(result.deleteCurrencyExhangeRate.error);
        } else {
          publish(PubSubChannels.CurrencyExchangeRates);
        }
      },
      variables: {
        id,
      },
    });
  }, [commitDeleteMutation, id, publish]);

  return (
    <Popover>
      <Button aria-label="Remove rate" isIconOnly size="sm" variant="danger">
        <TiDelete color="white" size="2em" />
      </Button>
      <Popover.Content className="w-[320px]">
        <Popover.Arrow />
        <Popover.Dialog aria-label="Remove rate">
          <div className="w-full p-4">
            <p className="text-sm text-foreground">
              Are sure you want to remove exchange rate between {base} and{" "}
              {target} on {format(date, "D MMMM YYYY, dddd")}?
            </p>

            <ButtonGroup className="mt-1">
              <Button
                isDisabled={isDeleteMutationInFlight}
                onPress={onDelete}
                variant="danger"
              >
                Yes, remove
              </Button>
            </ButtonGroup>
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
