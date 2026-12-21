import { LiteralAs, LiteralFrom, OptionalAs, OptionalFrom, TermWrapper } from "@rdfjs/wrapper"
import { DOAP } from "@rdf-link/vocabulary"

/**
 * A release of a test subject (`doap:Version`).
 */
export class Version extends TermWrapper {
    get name(): string | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP.name, LiteralAs.string)
    }

    set name(value: string | undefined) {
        OptionalAs.object(this, DOAP.name, value, LiteralFrom.string)
    }

    get revision(): string | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP.revision, LiteralAs.string)
    }

    set revision(value: string | undefined) {
        OptionalAs.object(this, DOAP.revision, value, LiteralFrom.string)
    }

    /**
     * When the release was made (`doap:created`).
     */
    get created(): Date | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP.created, LiteralAs.date)
    }

    set created(value: Date | undefined) {
        OptionalAs.object(this, DOAP.created, value, LiteralFrom.date)
    }
}
