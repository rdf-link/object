import type { Term } from "@rdfjs/types"
import {
    LiteralAs,
    LiteralFrom,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { SHT } from "../vocabulary/mod.js"

const scopePrefix = "http://www.w3.org/ns/shacl-test#scope-"

/**
 * The action of a test (`mf:action`): what to evaluate.
 *
 * Which properties are present depends on the type of test:
 * - `sht:Validate` and `sht:Infer`: the data graph and the shapes graph;
 * - `sht:EvalNodeExpr` (SHACL 1.2): the node expression, and optionally the focus node, the scope variables and whether to ignore order;
 * - `sht:EvalOrder` (SHACL 1.2): the shapes graph, the ordering context, and the shapes or role to order.
 *
 * Graphs are named by the IRI of a document, often the manifest document itself.
 */
export class Action extends TermWrapper {
    get dataGraph(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.dataGraph, NamedNodeAs.string)
    }

    set dataGraph(value: string | undefined) {
        OptionalAs.object(this, SHT.dataGraph, value, NamedNodeFrom.string)
    }

    get shapesGraph(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.shapesGraph, NamedNodeAs.string)
    }

    set shapesGraph(value: string | undefined) {
        OptionalAs.object(this, SHT.shapesGraph, value, NamedNodeFrom.string)
    }

    /**
     * The node expression to evaluate (`sht:nodeExpr`), usually a blank node.
     */
    get nodeExpr(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.nodeExpr, TermAs.term)
    }

    set nodeExpr(value: Term | undefined) {
        OptionalAs.object(this, SHT.nodeExpr, value, TermFrom.itself)
    }

    /**
     * The focus node to start evaluating the node expression at (`sht:focusNode`).
     */
    get focusNode(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.focusNode, TermAs.term)
    }

    set focusNode(value: Term | undefined) {
        OptionalAs.object(this, SHT.focusNode, value, TermFrom.itself)
    }

    /**
     * Whether the output nodes may be in any order, as long as each occurs as many times as in the result (`sht:ignoreOrder`).
     */
    get ignoreOrder(): boolean {
        return OptionalFrom.subjectPredicate(this, SHT.ignoreOrder, LiteralAs.boolean) ?? false
    }

    set ignoreOrder(value: boolean) {
        OptionalAs.object(this, SHT.ignoreOrder, value || undefined, LiteralFrom.boolean)
    }

    /**
     * The values of the scope variables, by name: `sht:scope-XY` assigns its value to the variable `XY`.
     */
    get scope(): Map<string, Term> {
        const scope = new Map<string, Term>()

        for (const quad of this.dataset.match(this as Term)) {
            if (quad.predicate.value.startsWith(scopePrefix)) {
                scope.set(quad.predicate.value.slice(scopePrefix.length), quad.object)
            }
        }

        return scope
    }

    /**
     * The IRI of the ordering context (`sht:orderingContext`), such as `sht:PresentationOrder`.
     */
    get orderingContext(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.orderingContext, NamedNodeAs.string)
    }

    set orderingContext(value: string | undefined) {
        OptionalAs.object(this, SHT.orderingContext, value, NamedNodeFrom.string)
    }

    get nodeShape(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.nodeShape, TermAs.term)
    }

    set nodeShape(value: Term | undefined) {
        OptionalAs.object(this, SHT.nodeShape, value, TermFrom.itself)
    }

    get propertyShape(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.propertyShape, TermAs.term)
    }

    set propertyShape(value: Term | undefined) {
        OptionalAs.object(this, SHT.propertyShape, value, TermFrom.itself)
    }

    /**
     * The IRI of the property role to select (`sht:propertyRole`).
     */
    get propertyRole(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SHT.propertyRole, NamedNodeAs.string)
    }

    set propertyRole(value: string | undefined) {
        OptionalAs.object(this, SHT.propertyRole, value, NamedNodeFrom.string)
    }
}
