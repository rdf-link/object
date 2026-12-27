import { OptionalAs, type TermWrapper } from "@rdfjs/wrapper"
import { PageDate } from "../page/PageDate.js"

export function setDate(subject: TermWrapper, predicate: string, value: Date | string | undefined): void {
    // Converted first, as setting a value deletes the one before it, which text that is not a date must not do
    const date = value === undefined ? undefined : PageDate.from(value, subject.factory)

    OptionalAs.object(subject, predicate, date, term => term)
}
