import {
    LiteralAs,
    LiteralFrom,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    RequiredAs,
    RequiredFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { DCT, EARL } from "../vocabulary/mod.js"

/**
 * An EARL test result (`earl:TestResult`).
 *
 * @see https://www.w3.org/TR/EARL10-Schema/#TestResult
 */
export class TestResult extends TermWrapper {
    /**
     * The IRI of the outcome (`earl:outcome`), such as `earl:passed` or `earl:failed`.
     *
     * The SHACL test suite reports partial compliance, where only `sh:conforms` matches the expected report, as `sht:partial`.
     */
    get outcome(): string {
        return RequiredFrom.subjectPredicate(this, EARL.outcome, NamedNodeAs.string)
    }

    set outcome(value: string) {
        RequiredAs.object(this, EARL.outcome, value, NamedNodeFrom.string)
    }

    /**
     * The IRI of the mode in which the test was run (`earl:mode`), such as `earl:automatic`.
     */
    get mode(): string | undefined {
        return OptionalFrom.subjectPredicate(this, EARL.mode, NamedNodeAs.string)
    }

    set mode(value: string | undefined) {
        OptionalAs.object(this, EARL.mode, value, NamedNodeFrom.string)
    }

    /**
     * When the test was run (`dct:date`).
     */
    get date(): Date | undefined {
        return OptionalFrom.subjectPredicate(this, DCT.date, LiteralAs.date)
    }

    set date(value: Date | undefined) {
        OptionalAs.object(this, DCT.date, value, LiteralFrom.dateTime)
    }

    /**
     * Additional information about the result (`earl:info`), such as an error message.
     */
    get info(): string | undefined {
        return OptionalFrom.subjectPredicate(this, EARL.info, LiteralAs.string)
    }

    set info(value: string | undefined) {
        OptionalAs.object(this, EARL.info, value, LiteralFrom.string)
    }
}
