import type { TermWrapper } from "@rdfjs/wrapper"

/**
 * Yields each node once, in order of first occurrence.
 *
 * A graph pattern matches a node once per quad, and each match is a new wrapper, so wrappers cannot be compared by identity (as in a {@link Set}).
 *
 * Nodes are compared by term type and value, which identifies named nodes and blank nodes, but not literals.
 */
export function* distinct<T extends TermWrapper>(sources: Iterable<T>[]): Iterable<T> {
    const seen = new Set<string>()

    for (const source of sources) {
        for (const node of source) {
            const key = `${node.termType} ${node.value}`

            if (!seen.has(key)) {
                seen.add(key)
                yield node
            }
        }
    }
}
