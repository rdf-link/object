import type { Term } from "@rdfjs/types"
import {
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    RequiredAs,
    RequiredFrom,
    SetFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { SHACL } from "@rdf-link/vocabulary"

/**
 * An expected SHACL validation result (`sh:ValidationResult`).
 *
 * Nodes that can be IRIs, blank nodes or literals, such as the focus node or the value, are given as RDF/JS terms.
 */
export class ValidationResult extends TermWrapper {
    get focusNode(): Term {
        return RequiredFrom.subjectPredicate(this, SHACL.focusNode, TermAs.term)
    }

    set focusNode(value: Term) {
        RequiredAs.object(this, SHACL.focusNode, value, TermFrom.itself)
    }

    /**
     * The path of the result (`sh:resultPath`): a predicate IRI, or a blank node that is the root of a complex path.
     */
    get resultPath(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHACL.resultPath, TermAs.term)
    }

    set resultPath(value: Term | undefined) {
        OptionalAs.object(this, SHACL.resultPath, value, TermFrom.itself)
    }

    /**
     * The value that caused the result (`sh:value`).
     *
     * @remarks
     * Named `resultValue` because `value` is the lexical value of the wrapped term itself.
     */
    get resultValue(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHACL.value, TermAs.term)
    }

    set resultValue(value: Term | undefined) {
        OptionalAs.object(this, SHACL.value, value, TermFrom.itself)
    }

    /**
     * The IRI of the severity of the result (`sh:resultSeverity`), such as `sh:Violation`.
     */
    get resultSeverity(): string {
        return RequiredFrom.subjectPredicate(this, SHACL.resultSeverity, NamedNodeAs.string)
    }

    set resultSeverity(value: string) {
        RequiredAs.object(this, SHACL.resultSeverity, value, NamedNodeFrom.string)
    }

    get sourceShape(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHACL.sourceShape, TermAs.term)
    }

    set sourceShape(value: Term | undefined) {
        OptionalAs.object(this, SHACL.sourceShape, value, TermFrom.itself)
    }

    get sourceConstraint(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHACL.sourceConstraint, TermAs.term)
    }

    set sourceConstraint(value: Term | undefined) {
        OptionalAs.object(this, SHACL.sourceConstraint, value, TermFrom.itself)
    }

    /**
     * The IRI of the constraint component that produced the result (`sh:sourceConstraintComponent`).
     */
    get sourceConstraintComponent(): string {
        return RequiredFrom.subjectPredicate(this, SHACL.sourceConstraintComponent, NamedNodeAs.string)
    }

    set sourceConstraintComponent(value: string) {
        RequiredAs.object(this, SHACL.sourceConstraintComponent, value, NamedNodeFrom.string)
    }

    /**
     * The messages of the result (`sh:resultMessage`), as literals that may have language tags.
     */
    get resultMessages(): Set<Term> {
        return SetFrom.subjectPredicate(this, SHACL.resultMessage, TermAs.term, TermFrom.itself)
    }
}
