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
import { SH } from "../vocabulary/mod.js"
import { ValidationResult } from "./ValidationResult.js"

/**
 * An expected SHACL validation report (`sh:ValidationReport`).
 */
export class ValidationReport extends TermWrapper {
    get conforms(): boolean {
        return RequiredFrom.subjectPredicate(this, SH.conforms, LiteralAs.boolean)
    }

    set conforms(value: boolean) {
        RequiredAs.object(this, SH.conforms, value, LiteralFrom.boolean)
    }

    /**
     * The IRIs of the severities that make the data not conform (`sh:conformanceDisallows`, SHACL 1.2), such as `sh:Violation`.
     */
    get conformanceDisallows(): Set<string> {
        return SetFrom.subjectPredicate(this, SH.conformanceDisallows, NamedNodeAs.string, NamedNodeFrom.string)
    }

    get results(): Set<ValidationResult> {
        return SetFrom.subjectPredicate(this, SH.result, TermAs.instance(ValidationResult), TermFrom.instance)
    }
}
