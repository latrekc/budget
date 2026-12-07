import { monthNames } from "@/lib/dates";
import { DEFAULT_CURRENCY } from "@/lib/types";
import { ScrollShadow, Table } from "@heroui/react";
import { useMemo } from "react";
import AmountValue, { Size } from "../AmountValue";
import CategoryChip2 from "../Categories/CategoryChip2";

export function DashboardTooltip({
  category,
  current,
  data,
  grandParentCategory,
  parentCategory,
}: {
  category: { color: string; name: string };
  current?: string;
  data: [string, null | number][];
  grandParentCategory?: { color: string; name: string } | undefined;
  parentCategory?: { color: string; name: string } | undefined;
}) {
  const rows = useMemo(
    () => [
      ...data
        .reduce<
          Map<string, { income: number; month: string; outcome: number }>
        >((all, [month, amount]) => {
          if (!all.has(month)) {
            all.set(month, { income: 0, month, outcome: 0 });
          }
          const row = all.get(month)!;

          if (amount != null) {
            if (amount > 0) {
              row.income = amount;
            }
            if (amount < 0) {
              row.outcome = amount;
            }
          }

          return all;
        }, new Map())
        .values(),
    ],
    [data],
  );

  const total = useMemo(
    () => data.reduce<number>((all, [_, amount]) => all + (amount ?? 0), 0),
    [data],
  );

  return (
    <>
      <div className="mb-4 flex shrink flex-row flex-wrap">
        <CategoryChip2
          amount={total}
          categories={[category, parentCategory, grandParentCategory]}
          currency={DEFAULT_CURRENCY}
        />
      </div>
      <ScrollShadow className="max-h-[400px]">
        <Table variant="secondary">
          <Table.Content
            aria-label="Months"
            selectedKeys={current ? [current] : []}
            selectionMode="single"
          >
            <Table.Header>
              <Table.Column isRowHeader>Name</Table.Column>
              <Table.Column className="text-right">Income</Table.Column>
              <Table.Column className="text-right">Outcome</Table.Column>
              <Table.Column className="text-right">Saldo</Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map(({ income, month, outcome }) => (
                <Table.Row
                  className="data-[selected=true]:bg-default"
                  id={month}
                  key={month}
                >
                  <Table.Cell>{formatMonth(month)}</Table.Cell>
                  <Table.Cell className="text-right">
                    {income > 0 ? (
                      <AmountValue
                        amount={income}
                        currency={DEFAULT_CURRENCY}
                        size={Size.Small}
                      />
                    ) : (
                      "—"
                    )}
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    {outcome < 0 ? (
                      <AmountValue
                        amount={outcome}
                        currency={DEFAULT_CURRENCY}
                        size={Size.Small}
                      />
                    ) : (
                      "—"
                    )}
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    {income + outcome != 0 ? (
                      <AmountValue
                        amount={income + outcome}
                        currency={DEFAULT_CURRENCY}
                      />
                    ) : (
                      "—"
                    )}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table>
      </ScrollShadow>
    </>
  );
}

function formatMonth(month: string) {
  const [yearNumber, monthNumber] = month.split("-");
  return `${monthNames.get(parseInt(monthNumber))} ${yearNumber}`;
}
