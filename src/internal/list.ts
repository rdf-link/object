import type { Quad_Subject, Term } from "@rdfjs/types"
import type { TermWrapper } from "@rdfjs/wrapper"
import { RDF } from "../vocabulary/mod.js"

/**
 * Whether a node is the head of an RDF list: `rdf:nil`, or a node with a value for `rdf:first`.
 *
 * @param node The node to check.
 * @param context A wrapper whose dataset and factory to use.
 */
export function isList(node: Term, context: TermWrapper): boolean {
    if (node.termType === "NamedNode") {
        return node.value === RDF.nil
    }

    return context.dataset.match(node as Quad_Subject, context.factory.namedNode(RDF.first)).size > 0
}

/**
 * The members of an RDF list, in order.
 *
 * @param head The head of the list.
 * @param context A wrapper whose dataset and factory to use.
 */
export function listItems(head: Term, context: TermWrapper): Term[] {
    const items: Term[] = []
    const first = context.factory.namedNode(RDF.first)
    const rest = context.factory.namedNode(RDF.rest)
    let node: Term | undefined = head

    while (node !== undefined && !(node.termType === "NamedNode" && node.value === RDF.nil)) {
        const [item] = context.dataset.match(node as Quad_Subject, first)
        const [next] = context.dataset.match(node as Quad_Subject, rest)

        if (item === undefined) {
            break
        }

        items.push(item.object)
        node = next?.object
    }

    return items
}
