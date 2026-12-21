import {
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    RequiredAs,
    RequiredFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { EARL } from "../vocabulary/mod.js"
import { Assertor } from "./Assertor.js"
import { TestResult } from "./TestResult.js"
import { TestSubject } from "./TestSubject.js"

/**
 * An EARL assertion (`earl:Assertion`): the result of running one test on one test subject, such as a SHACL implementation.
 *
 * @see https://www.w3.org/TR/EARL10-Schema/#Assertion
 */
export class Assertion extends TermWrapper {
    /**
     * The IRI of the test (`earl:test`), such as the IRI of a manifest entry.
     */
    get test(): string {
        return RequiredFrom.subjectPredicate(this, EARL.test, NamedNodeAs.string)
    }

    set test(value: string) {
        RequiredAs.object(this, EARL.test, value, NamedNodeFrom.string)
    }

    /**
     * The thing tested (`earl:subject`), such as a SHACL implementation.
     *
     * @remarks
     * Named `testSubject` because `subject` is part of the RDF/JS term that this wrapper is.
     */
    get testSubject(): TestSubject {
        return RequiredFrom.subjectPredicate(this, EARL.subject, TermAs.instance(TestSubject))
    }

    set testSubject(value: TestSubject) {
        RequiredAs.object(this, EARL.subject, value, TermFrom.instance)
    }

    get assertedBy(): Assertor {
        return RequiredFrom.subjectPredicate(this, EARL.assertedBy, TermAs.instance(Assertor))
    }

    set assertedBy(value: Assertor) {
        RequiredAs.object(this, EARL.assertedBy, value, TermFrom.instance)
    }

    get result(): TestResult {
        return RequiredFrom.subjectPredicate(this, EARL.result, TermAs.instance(TestResult))
    }

    set result(value: TestResult) {
        RequiredAs.object(this, EARL.result, value, TermFrom.instance)
    }

    /**
     * The IRI of the mode in which the test was run (`earl:mode`), such as `earl:automatic`.
     *
     * Some reports give the mode on the result instead: see {@link TestResult.mode}.
     */
    get mode(): string | undefined {
        return OptionalFrom.subjectPredicate(this, EARL.mode, NamedNodeAs.string)
    }

    set mode(value: string | undefined) {
        OptionalAs.object(this, EARL.mode, value, NamedNodeFrom.string)
    }
}
