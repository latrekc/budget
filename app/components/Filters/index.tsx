import { Accordion, Badge } from "@heroui/react";
import { ReactNode } from "react";
import { graphql, useFragment } from "react-relay";
import FiltersCategories from "./FiltersCategories";
import FiltersMonths from "./FiltersMonths";
import { useFilters } from "./FiltersProvider";
import FiltersSources from "./FiltersSources";
import { Filters$key } from "./__generated__/Filters.graphql";

export default function Filters({
  categories = false,
  data: data$key,
  months = false,
  sources = false,
}: {
  categories?: boolean;
  data: Filters$key;
  months?: boolean;
  sources?: boolean;
}) {
  const data = useFragment(
    graphql`
      fragment Filters on Query {
        ...FiltersCategories
        ...FiltersCategories_Categories
        ...FiltersMonths
        ...FiltersSources
      }
    `,
    data$key,
  );

  const { dispatch, filtersState } = useFilters();

  return (
    <Accordion defaultExpandedKeys={["categories"]} variant="surface">
      {categories && (
        <FiltersAccordionItem
          id="categories"
          title={
            <AccordionItemTitle
              list={[
                ...(filtersState.categories ?? []),
                ...(filtersState.ignoreCategories ?? []),
              ]}
              name="Categories"
            />
          }
        >
          <FiltersCategories
            categories={data}
            dispatch={dispatch}
            filterCategories={data}
            filters={filtersState}
          />
        </FiltersAccordionItem>
      )}

      {months && (
        <FiltersAccordionItem
          id="months"
          title={
            <AccordionItemTitle list={filtersState.months} name="Months" />
          }
        >
          <FiltersMonths
            dispatch={dispatch}
            filters={filtersState}
            statistic={data}
          />
        </FiltersAccordionItem>
      )}

      {sources && (
        <FiltersAccordionItem
          id="sources"
          title={
            <AccordionItemTitle list={filtersState.sources} name="Sources" />
          }
        >
          <FiltersSources
            dispatch={dispatch}
            filters={filtersState}
            statistic={data}
          />
        </FiltersAccordionItem>
      )}
    </Accordion>
  );
}

function FiltersAccordionItem({
  children,
  id,
  title,
}: {
  children: ReactNode;
  id: string;
  title: ReactNode;
}) {
  return (
    <Accordion.Item id={id}>
      <Accordion.Heading>
        <Accordion.Trigger>
          {title}
          <Accordion.Indicator />
        </Accordion.Trigger>
      </Accordion.Heading>
      <Accordion.Panel>
        <Accordion.Body>{children}</Accordion.Body>
      </Accordion.Panel>
    </Accordion.Item>
  );
}

function AccordionItemTitle({
  list,
  name,
}: {
  list: null | readonly string[];
  name: string;
}) {
  const count = (list ?? []).length;

  return (
    <Badge.Anchor>
      <div className="pr-2">{name}</div>
      {count > 0 && (
        <Badge
          className="rounded-sm"
          color="accent"
          placement="top-right"
          size="sm"
          variant="primary"
        >
          {count}
        </Badge>
      )}
    </Badge.Anchor>
  );
}
