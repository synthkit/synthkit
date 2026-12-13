/* The contact address, put together when the page draws it, so it is never written out whole: not in this source, not
   in the built files. That keeps it from tools that search text for addresses. A person sees and clicks it as usual. */
import * as React from "react"

const NAME = "hello", HOST = ["synthkit", "dev"]
/** The address, built from its parts. */
export const contact = () => [NAME, HOST.join(".")].join(String.fromCharCode(64))

/** A mail link showing the address. */
export function Contact({ className }: { className?: string }) {
  const to = contact()
  return <a href={`mailto:${to}`} className={className}>{to}</a>
}
