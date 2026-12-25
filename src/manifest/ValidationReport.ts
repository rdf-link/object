import {
    LiteralAs,
    LiteralFrom,
    NamedNodeAs,
    NamedNodeFrom,
    RequiredAs,
    RequiredFrom,
    SetFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { SHACL } from "@rdf-link/vocabulary"
import { ValidationResult } from "./ValidationResult.js"

/**
 * An expected SHACL validation report (`sh:ValidationReport`).
 */
export class ValidationReport extends TermWrapper {
    get conforms(): boolean {
        return RequiredFrom.subjectPredicate(this, SHACL.conforms, LiteralAs.boolean)
    }

    set conforms(value: boolean) {
        RequiredAs.object(this, SHACL.conforms, value, LiteralFrom.boolean)
    }

    /**
     * The IRIs of the severities that make the data not conform (`sh:conformanceDisallows`, SHACL 1.2), such as `sh:Violation`.
     */
    get conformanceDisallows(): Set<string> {
        return SetFrom.subjectPredicate(this, SHACL.conformanceDisallows, NamedNodeAs.string, NamedNodeFrom.string)
    }

    get results(): Set<ValidationResult> {
        return SetFrom.subjectPredicate(this, SHACL.result, TermAs.instance(ValidationResult), TermFrom.instance)
    }
}
