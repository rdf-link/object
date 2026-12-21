import { LiteralAs, LiteralFrom, NamedNodeAs, NamedNodeFrom, OptionalAs, OptionalFrom, TermWrapper } from "@rdfjs/wrapper"
import { FOAF } from "@rdf-link/vocabulary"

/**
 * The person or organisation that made an assertion (`earl:Assertor`), or that develops a test subject (`doap:developer`).
 *
 * @see https://www.w3.org/TR/EARL10-Schema/#Assertor
 */
export class Assertor extends TermWrapper {
    get name(): string | undefined {
        return OptionalFrom.subjectPredicate(this, FOAF.name, LiteralAs.string)
    }

    set name(value: string | undefined) {
        OptionalAs.object(this, FOAF.name, value, LiteralFrom.string)
    }

    get homepage(): string | undefined {
        return OptionalFrom.subjectPredicate(this, FOAF.homepage, NamedNodeAs.string)
    }

    set homepage(value: string | undefined) {
        OptionalAs.object(this, FOAF.homepage, value, NamedNodeFrom.string)
    }
}
