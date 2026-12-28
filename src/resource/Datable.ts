import { OptionalFrom, TermWrapper } from "@rdfjs/wrapper"
import { RESOURCE } from "@rdf-link/vocabulary"
import { setDate } from "../internal/setDate.js"
import type { IDatable } from "./IDatable.js"
import { ResourceDate } from "./ResourceDate.js"

/**
 * Something with dates (`resource:Datable`).
 *
 * A class with another base, such as `Page`, implements {@link IDatable} instead.
 *
 * @see https://ns.rdf.link/resource/Datable
 */
export class Datable extends TermWrapper implements IDatable {
    /**
     * When it was created (`resource:dateCreated`), which can be before it was first published. Read from an `xsd:date` or `xsd:dateTime`, and written as an `xsd:dateTime` from a `Date`, or as either from text, such as `"2026-01-02"`.
     */
    get dateCreated(): ResourceDate | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.dateCreated, ResourceDate.as)
    }

    set dateCreated(value: Date | string | undefined) {
        setDate(this, RESOURCE.dateCreated, value)
    }

    /**
     * When it was first published (`resource:dateIssued`). Read from an `xsd:date` or `xsd:dateTime`, and written as an `xsd:dateTime` from a `Date`, or as either from text, such as `"2026-01-02"`.
     */
    get dateIssued(): ResourceDate | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.dateIssued, ResourceDate.as)
    }

    set dateIssued(value: Date | string | undefined) {
        setDate(this, RESOURCE.dateIssued, value)
    }

    /**
     * When it was last changed (`resource:dateModified`). Read from an `xsd:date` or `xsd:dateTime`, and written as an `xsd:dateTime` from a `Date`, or as either from text, such as `"2026-01-02"`.
     */
    get dateModified(): ResourceDate | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.dateModified, ResourceDate.as)
    }

    set dateModified(value: Date | string | undefined) {
        setDate(this, RESOURCE.dateModified, value)
    }
}
