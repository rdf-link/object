import type { Quad_Subject, Term } from "@rdfjs/types"
import {
    type ITermAsValueMapping,
    type ITermFromValueMapping,
    OptionalAs,
    OptionalFrom,
    TermAs,
    TermFrom,
    type TermWrapper,
} from "@rdfjs/wrapper"
import { RDF } from "@rdf-link/vocabulary"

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

/**
 * Replaces the RDF list that is the value of a property, or removes it if the new value is `undefined`.
 *
 * The nodes of the old list are deleted, unless something else refers to them.
 *
 * @param anchor The subject of the property.
 * @param predicate The IRI of the property.
 * @param value The members of the new list, in order.
 * @param termAs Maps a member from its term.
 * @param termFrom Maps a member to its term.
 */
export function setList<T>(
    anchor: TermWrapper,
    predicate: string,
    value: readonly T[] | undefined,
    termAs: ITermAsValueMapping<T>,
    termFrom: ITermFromValueMapping<T>,
): void {
    // Copied first, as the value can be a view of the list it replaces.
    const items = value === undefined ? undefined : [...value]
    const old = OptionalFrom.subjectPredicate(anchor, predicate, TermAs.term)

    OptionalAs.object(anchor, predicate, items && anchor.factory.namedNode(RDF.nil), TermFrom.itself)
    deleteList(old, anchor)

    if (items !== undefined) {
        OptionalFrom.subjectPredicate(anchor, predicate, TermAs.list(anchor, predicate, termAs, termFrom))?.push(...items)
    }
}

function deleteList(head: Term | undefined, { dataset, factory }: TermWrapper): void {
    let node = head

    while (node?.termType === "BlankNode" && dataset.match(undefined, undefined, node).size === 0) {
        const cell = node as Quad_Subject
        const [rest] = dataset.match(cell, factory.namedNode(RDF.rest))

        for (const predicate of [RDF.first, RDF.rest]) {
            for (const quad of [...dataset.match(cell, factory.namedNode(predicate))]) {
                dataset.delete(quad)
            }
        }

        node = rest?.object
    }
}
