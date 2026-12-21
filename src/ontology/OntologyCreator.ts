import { LiteralAs, LiteralFrom, RequiredAs, RequiredFrom, TermWrapper } from "@rdfjs/wrapper"
import { ONTOLOGY } from "@rdf-link/vocabulary"

/**
 * A person or organisation that created an ontology (`ontology:OntologyCreator`), usually a blank node.
 *
 * @see https://ns.rdf.link/ontology/OntologyCreator
 */
export class OntologyCreator extends TermWrapper {
    /**
     * The name of the creator (`ontology:creatorName`).
     */
    get name(): string {
        return RequiredFrom.subjectPredicate(this, ONTOLOGY.creatorName, LiteralAs.string)
    }

    set name(value: string) {
        RequiredAs.object(this, ONTOLOGY.creatorName, value, LiteralFrom.string)
    }
}
