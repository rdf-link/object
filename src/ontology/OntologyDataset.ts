import { DatasetWrapper } from "@rdfjs/wrapper"
import { distinct } from "../internal/distinct.js"
import { ONTOLOGY } from "../vocabulary/mod.js"
import { Ontology } from "./Ontology.js"
import { OntologyCreator } from "./OntologyCreator.js"

/**
 * The properties whose domain is `ontology:Ontology`.
 */
const ontologyProperties = [
    ONTOLOGY.backwardCompatibleWith,
    ONTOLOGY.creator,
    ONTOLOGY.description,
    ONTOLOGY.example,
    ONTOLOGY.hasCurrentVersion,
    ONTOLOGY.incompatibleWith,
    ONTOLOGY.isReplacedBy,
    ONTOLOGY.issued,
    ONTOLOGY.language,
    ONTOLOGY.license,
    ONTOLOGY.modified,
    ONTOLOGY.preferredNamespacePrefix,
    ONTOLOGY.preferredNamespaceUri,
    ONTOLOGY.priorVersion,
    ONTOLOGY.testManifest,
    ONTOLOGY.title,
]

/**
 * A dataset that holds one or more RDF Link ontologies.
 *
 * Ontologies are often typed only as `owl:Ontology`, so, like the RDF Link ontology shapes, this finds them by the properties they use.
 *
 * @see https://shapes.rdf.link/ontology/
 */
export class OntologyDataset extends DatasetWrapper {
    /**
     * The ontologies in the dataset: instances of `ontology:Ontology`, and subjects of any property whose domain it is, such as `ontology:title`.
     */
    get ontologies(): Iterable<Ontology> {
        return distinct([
            this.instancesOf(ONTOLOGY.Ontology, Ontology),
            ...ontologyProperties.map(property => this.subjectsOf(property, Ontology)),
        ])
    }

    /**
     * The creators of ontologies in the dataset: instances of `ontology:OntologyCreator`, subjects of `ontology:creatorName` and objects of `ontology:creator`.
     */
    get creators(): Iterable<OntologyCreator> {
        return distinct([
            this.instancesOf(ONTOLOGY.OntologyCreator, OntologyCreator),
            this.subjectsOf(ONTOLOGY.creatorName, OntologyCreator),
            this.objectsOf(ONTOLOGY.creator, OntologyCreator),
        ])
    }
}
