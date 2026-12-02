import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-28 w-full rounded-[2px] border border-input bg-paper px-4 py-3 text-[1rem] transition-colors outline-none placeholder:text-muted-ink/60 focus-visible:border-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue/15 disabled:cursor-not-allowed disabled:bg-mist disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/10 sm:text-[0.9rem]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
