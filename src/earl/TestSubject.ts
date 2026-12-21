import {
    LiteralAs,
    LiteralFrom,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    SetFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { DOAP } from "@rdf-link/vocabulary"
import { Assertor } from "./Assertor.js"
import { Version } from "./Version.js"

/**
 * The thing tested (`earl:TestSubject`), such as a SHACL implementation, described as a DOAP project (`doap:Project`).
 *
 * @see https://www.w3.org/TR/EARL10-Schema/#TestSubject
 * @see https://github.com/ewilderj/doap/wiki
 */
export class TestSubject extends TermWrapper {
    get name(): string | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP.name, LiteralAs.string)
    }

    set name(value: string | undefined) {
        OptionalAs.object(this, DOAP.name, value, LiteralFrom.string)
    }

    get description(): string | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP.description, LiteralAs.string)
    }

    set description(value: string | undefined) {
        OptionalAs.object(this, DOAP.description, value, LiteralFrom.string)
    }

    get homepage(): string | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP.homepage, NamedNodeAs.string)
    }

    set homepage(value: string | undefined) {
        OptionalAs.object(this, DOAP.homepage, value, NamedNodeFrom.string)
    }

    get programmingLanguage(): string | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP["programming-language"], LiteralAs.string)
    }

    set programmingLanguage(value: string | undefined) {
        OptionalAs.object(this, DOAP["programming-language"], value, LiteralFrom.string)
    }

    get developers(): Set<Assertor> {
        return SetFrom.subjectPredicate(this, DOAP.developer, TermAs.instance(Assertor), TermFrom.instance)
    }

    /**
     * The release tested (`doap:release`).
     */
    get release(): Version | undefined {
        return OptionalFrom.subjectPredicate(this, DOAP.release, TermAs.instance(Version))
    }

    set release(value: Version | undefined) {
        OptionalAs.object(this, DOAP.release, value, TermFrom.instance)
    }
}
