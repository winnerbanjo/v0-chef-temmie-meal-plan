import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export type FaqItem = { q: string; a: string }

export function FaqList({ items, idPrefix }: { items: FaqItem[]; idPrefix: string }) {
  return (
    <Accordion className="border-t border-line">
      {items.map((item, i) => (
        <AccordionItem
          key={item.q}
          value={`${idPrefix}-${i}`}
          className="border-b border-line"
        >
          <AccordionTrigger className="items-center gap-6 py-6 text-left text-[0.98rem] font-normal text-charcoal transition-colors hover:text-brand-blue hover:no-underline [&_svg]:size-4 [&_svg]:text-brand-navy">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="pr-10 pb-6 text-[0.93rem] leading-[1.75] text-muted-ink">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
