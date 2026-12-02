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
          <AccordionTrigger className="min-h-12 items-center gap-4 py-5 text-left text-[0.95rem] font-normal text-charcoal transition-colors hover:text-brand-blue hover:no-underline sm:gap-6 sm:py-6 sm:text-[0.98rem] [&_svg]:size-4 [&_svg]:text-brand-navy">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="pr-2 pb-5 text-[0.9rem] leading-[1.75] text-muted-ink sm:pr-10 sm:pb-6 sm:text-[0.93rem]">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
