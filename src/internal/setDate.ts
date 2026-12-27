import type { DataFactory, Term } from "@rdfjs/types"
import { LiteralFrom, OptionalAs, type TermWrapper } from "@rdfjs/wrapper"
import { XSD } from "@rdf-link/vocabulary"

const DATE = /^(\d{4}-\d{2}-\d{2})(T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?)?(Z|[+-](0\d|1[0-3]):[0-5]\d|[+-]14:00)?$/

/**
 * Sets a date. A `Date` is written as an `xsd:dateTime`, and text as the `xsd:date` or `xsd:dateTime` it is, unchanged.
 *
 * A `Date` always has a time, so only text can say that there is none.
 */
export function setDate(subject: TermWrapper, predicate: string, value: Date | string | undefined): void {
    // Converted first, as setting a value deletes the one before it, which text that is not a date must not do
    const date = value === undefined ? undefined : dateFrom(value, subject.factory)

    OptionalAs.object(subject, predicate, date, term => term)
}

function dateFrom(value: Date | string, factory: DataFactory): Term {
    if (typeof value !== "string") {
        return LiteralFrom.dateTime(value, factory)
    }

    const [, day, time] = DATE.exec(value) ?? []

    // A day that does not exist, such as 30 February, is either invalid or moved to the next month
    const midnight = new Date(`${day}T00:00:00Z`)

    if (day === undefined || Number.isNaN(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== day) {
        throw new RangeError(`"${value}" is not a date, such as 2026-01-02, or a date and time, such as 2026-01-02T10:30:00Z`)
    }

    return factory.literal(value, factory.namedNode(time === undefined ? XSD.date : XSD.dateTime))
}
