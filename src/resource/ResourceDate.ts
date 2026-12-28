import type { DataFactory, Term } from "@rdfjs/types"
import { LiteralAs, LiteralFrom, type TermWrapper } from "@rdfjs/wrapper"
import { XSD } from "@rdf-link/vocabulary"

const DATE = /^(\d{4}-\d{2}-\d{2})(T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?)?(Z|[+-](0\d|1[0-3]):[0-5]\d|[+-]14:00)?$/

/**
 * A date that keeps its text, so that one without a time stays without one.
 *
 * It is a `Date` like any other, at midnight UTC without a time. `ResourceDate.as` and `ResourceDate.from` map it from and to a
 * literal, for the classes of others too.
 */
export class ResourceDate extends Date {
    /** As written in the data, such as `2026-01-02` or `2026-01-02T10:30:00+01:00` */
    readonly text: string

    constructor(text: string, date: Date = new Date(text)) {
        super(date)
        this.text = text
    }

    get hasTime(): boolean {
        return this.text.includes("T")
    }

    static as(this: void, term: TermWrapper): ResourceDate {
        return new ResourceDate(term.value, LiteralAs.date(term))
    }

    /** Text is written as an `xsd:date` or an `xsd:dateTime`, as it is, and any other `Date` as an `xsd:dateTime`. */
    static from(this: void, value: Date | string, factory: DataFactory): Term {
        if (typeof value !== "string" && !(value instanceof ResourceDate)) {
            return LiteralFrom.dateTime(value, factory)
        }

        const text = typeof value === "string" ? value : value.text
        const [, day, time] = DATE.exec(text) ?? []

        // A day that does not exist, such as 30 February, is either invalid or moved to the next month
        const midnight = new Date(`${day}T00:00:00Z`)

        if (day === undefined || Number.isNaN(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== day) {
            throw new RangeError(`"${text}" is not a date, such as 2026-01-02, or a date and time, such as 2026-01-02T10:30:00Z`)
        }

        return factory.literal(text, factory.namedNode(time === undefined ? XSD.date : XSD.dateTime))
    }
}
