import type { Term } from "@rdfjs/types"
import {
    LiteralAs,
    LiteralFrom,
    Mapping,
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
import { distinct } from "../internal/distinct.js"
import { ONTOLOGY, OWL, RDFS } from "../vocabulary/mod.js"
import { OntologyCreator } from "./OntologyCreator.js"
import { OntologyTerm } from "./OntologyTerm.js"

/**
 * An ontology described with RDF Link terms (`ontology:Ontology`), which is also an `owl:Ontology`.
 *
 * Each version of an ontology is usually in its own named graph, named by its version IRI, and describes the ontology under the same IRI. To read one version from a dataset that holds several, wrap the dataset in a `NamedGraphDataset` for that graph.
 *
 * @see https://ns.rdf.link/ontology/
 */
export class Ontology extends TermWrapper {
    /**
     * The IRI of this version of the ontology (`owl:versionIRI`), such as `https://ns.rdf.link/ontology/0.1.0`.
     */
    get versionIri(): string {
        return RequiredFrom.subjectPredicate(this, OWL.versionIRI, NamedNodeAs.string)
    }

    set versionIri(value: string) {
        RequiredAs.object(this, OWL.versionIRI, value, NamedNodeFrom.string)
    }

    /**
     * The semantic version of this version of the ontology (`owl:versionInfo`), such as `0.1.0`.
     */
    get versionInfo(): string {
        return RequiredFrom.subjectPredicate(this, OWL.versionInfo, LiteralAs.string)
    }

    set versionInfo(value: string) {
        RequiredAs.object(this, OWL.versionInfo, value, LiteralFrom.string)
    }

    /**
     * Whether this version of the ontology is deprecated (`owl:deprecated`). A deprecated version names the versions that replace it: see {@link replacedBy}.
     */
    get deprecated(): boolean {
        return RequiredFrom.subjectPredicate(this, OWL.deprecated, LiteralAs.boolean)
    }

    set deprecated(value: boolean) {
        RequiredAs.object(this, OWL.deprecated, value, LiteralFrom.boolean)
    }

    /**
     * The IRIs of the ontologies this ontology imports (`owl:imports`).
     */
    get imports(): Set<string> {
        return SetFrom.subjectPredicate(this, OWL.imports, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of related resources (`rdfs:seeAlso`), such as the documentation of the ontology.
     */
    get seeAlso(): Set<string> {
        return SetFrom.subjectPredicate(this, RDFS.seeAlso, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The version IRI of the current version of the ontology (`ontology:hasCurrentVersion`): this version if it is the latest, otherwise the latest version.
     *
     * @remarks
     * Named `currentVersion` because a name that starts with `has` reads as a boolean.
     */
    get currentVersion(): string {
        return RequiredFrom.subjectPredicate(this, ONTOLOGY.hasCurrentVersion, NamedNodeAs.string)
    }

    set currentVersion(value: string) {
        RequiredAs.object(this, ONTOLOGY.hasCurrentVersion, value, NamedNodeFrom.string)
    }

    /**
     * The titles of the ontology (`ontology:title`), by language tag, such as `en`.
     */
    get title(): Map<string, string> {
        return Mapping.languageDictionary(this, ONTOLOGY.title, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The descriptions of the ontology (`ontology:description`), by language tag, such as `en`.
     */
    get description(): Map<string, string> {
        return Mapping.languageDictionary(this, ONTOLOGY.description, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    get creators(): Set<OntologyCreator> {
        return SetFrom.subjectPredicate(this, ONTOLOGY.creator, TermAs.instance(OntologyCreator), TermFrom.instance)
    }

    /**
     * The date the ontology was formally issued (`ontology:issued`).
     */
    get issued(): Date {
        return RequiredFrom.subjectPredicate(this, ONTOLOGY.issued, LiteralAs.date)
    }

    set issued(value: Date) {
        RequiredAs.object(this, ONTOLOGY.issued, value, LiteralFrom.date)
    }

    /**
     * The date the ontology was last changed (`ontology:modified`).
     */
    get modified(): Date {
        return RequiredFrom.subjectPredicate(this, ONTOLOGY.modified, LiteralAs.date)
    }

    set modified(value: Date) {
        RequiredAs.object(this, ONTOLOGY.modified, value, LiteralFrom.date)
    }

    /**
     * The IRI of the licence under which the ontology is published (`ontology:license`), such as `https://creativecommons.org/licenses/by/4.0/`.
     */
    get license(): string {
        return RequiredFrom.subjectPredicate(this, ONTOLOGY.license, NamedNodeAs.string)
    }

    set license(value: string) {
        RequiredAs.object(this, ONTOLOGY.license, value, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the languages in which the labels and descriptions of the ontology are available (`ontology:language`), from the EU language authority, such as `http://publications.europa.eu/resource/authority/language/ENG`.
     */
    get languages(): Set<string> {
        return SetFrom.subjectPredicate(this, ONTOLOGY.language, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The preferred prefix for the namespace of the ontology (`ontology:preferredNamespacePrefix`), such as `ontology`.
     */
    get preferredNamespacePrefix(): string {
        return RequiredFrom.subjectPredicate(this, ONTOLOGY.preferredNamespacePrefix, LiteralAs.string)
    }

    set preferredNamespacePrefix(value: string) {
        RequiredAs.object(this, ONTOLOGY.preferredNamespacePrefix, value, LiteralFrom.string)
    }

    /**
     * The preferred URI of the namespace of the ontology (`ontology:preferredNamespaceUri`), an `xsd:anyURI` such as `https://ns.rdf.link/ontology/`.
     */
    get preferredNamespaceUri(): string {
        return RequiredFrom.subjectPredicate(this, ONTOLOGY.preferredNamespaceUri, LiteralAs.string)
    }

    set preferredNamespaceUri(value: string) {
        RequiredAs.object(this, ONTOLOGY.preferredNamespaceUri, value, LiteralFrom.anyUriString)
    }

    /**
     * The version IRI of the previous version of the ontology (`ontology:priorVersion`). An ontology with a prior version says whether it is compatible with it: see {@link backwardCompatibleWith} and {@link incompatibleWith}.
     */
    get priorVersion(): string | undefined {
        return OptionalFrom.subjectPredicate(this, ONTOLOGY.priorVersion, NamedNodeAs.string)
    }

    set priorVersion(value: string | undefined) {
        OptionalAs.object(this, ONTOLOGY.priorVersion, value, NamedNodeFrom.string)
    }

    /**
     * The version IRIs of the prior versions this version is compatible with (`ontology:backwardCompatibleWith`).
     */
    get backwardCompatibleWith(): Set<string> {
        return SetFrom.subjectPredicate(this, ONTOLOGY.backwardCompatibleWith, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The version IRIs of the prior versions this version is not compatible with (`ontology:incompatibleWith`).
     */
    get incompatibleWith(): Set<string> {
        return SetFrom.subjectPredicate(this, ONTOLOGY.incompatibleWith, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The version IRIs of the versions that replace this deprecated version (`ontology:isReplacedBy`).
     *
     * @remarks
     * Named `replacedBy` because a name that starts with `is` reads as a boolean.
     */
    get replacedBy(): Set<string> {
        return SetFrom.subjectPredicate(this, ONTOLOGY.isReplacedBy, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of resources that illustrate the use of the ontology (`ontology:example`), such as named graphs of example data.
     */
    get examples(): Set<string> {
        return SetFrom.subjectPredicate(this, ONTOLOGY.example, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the named graphs of test manifests that check the ontology, its shapes and its examples (`ontology:testManifest`).
     */
    get testManifests(): Set<string> {
        return SetFrom.subjectPredicate(this, ONTOLOGY.testManifest, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * What the ontology defines, in dataset order: every node other than the ontology itself whose `rdfs:isDefinedBy` is the ontology, such as its classes, properties, named individuals and shapes.
     *
     * Terms are found in the dataset that holds the ontology. To find the terms of one version, read the ontology from a `NamedGraphDataset` for that version.
     */
    get terms(): OntologyTerm[] {
        return [...distinct([this.definedTerms()])]
    }

    /**
     * The classes the ontology defines: {@link terms} that are an `owl:Class` or an `rdfs:Class`.
     */
    get classes(): OntologyTerm[] {
        return this.terms.filter(term => term.isClass)
    }

    /**
     * The properties the ontology defines: {@link terms} that are an `owl:AnnotationProperty`, `owl:DatatypeProperty`, `owl:ObjectProperty`, `owl:OntologyProperty` or `rdf:Property`.
     */
    get properties(): OntologyTerm[] {
        return this.terms.filter(term => term.isProperty)
    }

    /**
     * The named individuals the ontology defines: {@link terms} that are an `owl:NamedIndividual`.
     */
    get individuals(): OntologyTerm[] {
        return this.terms.filter(term => term.isNamedIndividual)
    }

    /**
     * The shapes the ontology defines: {@link terms} that are an `sh:NodeShape` or an `sh:PropertyShape`.
     */
    get shapes(): OntologyTerm[] {
        return this.terms.filter(term => term.isShape)
    }

    private *definedTerms(): Iterable<OntologyTerm> {
        for (const quad of this.dataset.match(undefined, this.factory.namedNode(RDFS.isDefinedBy), this as Term)) {
            if (!quad.subject.equals(this as Term)) {
                yield new OntologyTerm(quad.subject, this.dataset, this.factory)
            }
        }
    }
}
