import type { Term } from "@rdfjs/types"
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
import { MF, RDFS } from "@rdf-link/vocabulary"
import { isList, listItems } from "../internal/list.js"
import { ManifestEntry } from "./ManifestEntry.js"

/**
 * A test manifest (`mf:Manifest`).
 *
 * A manifest lists its tests in `mf:entries` and links to other manifests with `mf:include`.
 *
 * @see https://w3c.github.io/data-shapes/data-shapes-test-suite/#test-cases-format-and-process
 */
export class Manifest extends TermWrapper {
    get label(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RDFS.label, LiteralAs.string)
    }

    set label(value: string | undefined) {
        OptionalAs.object(this, RDFS.label, value, LiteralFrom.string)
    }

    get comment(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RDFS.comment, LiteralAs.string)
    }

    set comment(value: string | undefined) {
        OptionalAs.object(this, RDFS.comment, value, LiteralFrom.string)
    }

    /**
     * The IRIs of related resources (`rdfs:seeAlso`), such as the section of a specification that this manifest covers.
     */
    get seeAlso(): Set<string> {
        return SetFrom.subjectPredicate(this, RDFS.seeAlso, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRI that the tests of this manifest assume as base (`mf:assumedTestBase`), when it differs from the IRI of the manifest document.
     */
    get assumedTestBase(): string | undefined {
        return OptionalFrom.subjectPredicate(this, MF.assumedTestBase, NamedNodeAs.string)
    }

    set assumedTestBase(value: string | undefined) {
        OptionalAs.object(this, MF.assumedTestBase, value, NamedNodeFrom.string)
    }

    /**
     * The manifests this manifest includes (`mf:include`), in order.
     *
     * The value of `mf:include` is either a list of manifests, as in the test-manifest vocabulary and the SPARQL-RL test suite, or a manifest, repeated for each one, as in the SHACL test suites. Both forms are read.
     *
     * An included manifest is usually in another document, which must be loaded into the dataset for its entries to be read.
     */
    get includes(): Manifest[] {
        const manifests: Manifest[] = []

        for (const quad of this.dataset.match(this as Term, this.factory.namedNode(MF.include))) {
            const nodes = isList(quad.object, this) ? listItems(quad.object, this) : [quad.object]

            manifests.push(...nodes.map(node => new Manifest(node, this.dataset, this.factory)))
        }

        return manifests
    }

    /**
     * The tests of this manifest, in order (`mf:entries`), or `undefined` if it has none, as with a manifest that only includes others.
     */
    get entries(): ManifestEntry[] | undefined {
        return OptionalFrom.subjectPredicate(
            this,
            MF.entries,
            TermAs.list(this, MF.entries, TermAs.instance(ManifestEntry), TermFrom.instance),
        )
    }
}
