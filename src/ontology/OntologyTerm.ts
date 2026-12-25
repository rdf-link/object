import {
    LiteralAs,
    LiteralFrom,
    Mapping,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    SetFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { OWL, RDF, RDFS, SHACL } from "@rdf-link/vocabulary"

/**
 * The types of classes.
 */
const classTypes: readonly string[] = [OWL.Class, RDFS.Class]

/**
 * The types of properties.
 */
const propertyTypes: readonly string[] = [
    OWL.AnnotationProperty,
    OWL.DatatypeProperty,
    OWL.ObjectProperty,
    OWL.OntologyProperty,
    RDF.Property,
]

/**
 * The types of shapes.
 */
const shapeTypes: readonly string[] = [SHACL.NodeShape, SHACL.PropertyShape]

/**
 * Something an ontology defines (`rdfs:isDefinedBy`), such as a class, a property, a named individual or a shape.
 *
 * Which members are present depends on what it is: a class has superclasses (`rdfs:subClassOf`), a property has superproperties (`rdfs:subPropertyOf`), a domain and a range.
 *
 * @see https://www.w3.org/TR/rdf-schema/#ch_isdefinedby
 */
export class OntologyTerm extends TermWrapper {
    /**
     * The IRIs of the types of this term (`rdf:type`), such as `owl:Class` or `owl:ObjectProperty`.
     */
    get types(): Set<string> {
        return SetFrom.subjectPredicate(this, RDF.type, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * Whether this term is a class (`owl:Class` or `rdfs:Class`).
     */
    get isClass(): boolean {
        return this.hasTypeIn(classTypes)
    }

    /**
     * Whether this term is a property (`owl:AnnotationProperty`, `owl:DatatypeProperty`, `owl:ObjectProperty`, `owl:OntologyProperty` or `rdf:Property`).
     */
    get isProperty(): boolean {
        return this.hasTypeIn(propertyTypes)
    }

    /**
     * Whether this term is a named individual (`owl:NamedIndividual`).
     */
    get isNamedIndividual(): boolean {
        return this.types.has(OWL.NamedIndividual)
    }

    /**
     * Whether this term is a shape (`sh:NodeShape` or `sh:PropertyShape`).
     */
    get isShape(): boolean {
        return this.hasTypeIn(shapeTypes)
    }

    /**
     * The IRI of the ontology that defines this term (`rdfs:isDefinedBy`).
     */
    get isDefinedBy(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RDFS.isDefinedBy, NamedNodeAs.string)
    }

    set isDefinedBy(value: string | undefined) {
        OptionalAs.object(this, RDFS.isDefinedBy, value, NamedNodeFrom.string)
    }

    /**
     * The labels of this term (`rdfs:label`), by language tag, such as `en`.
     */
    get label(): Map<string, string> {
        return Mapping.languageDictionary(this, RDFS.label, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The comments of this term (`rdfs:comment`), by language tag, such as `en`.
     */
    get comment(): Map<string, string> {
        return Mapping.languageDictionary(this, RDFS.comment, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * Whether this term is deprecated (`owl:deprecated`).
     */
    get deprecated(): boolean {
        return OptionalFrom.subjectPredicate(this, OWL.deprecated, LiteralAs.boolean) ?? false
    }

    set deprecated(value: boolean) {
        OptionalAs.object(this, OWL.deprecated, value || undefined, LiteralFrom.boolean)
    }

    /**
     * The IRIs of the superclasses of this class (`rdfs:subClassOf`).
     */
    get subClassOf(): Set<string> {
        return SetFrom.subjectPredicate(this, RDFS.subClassOf, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the superproperties of this property (`rdfs:subPropertyOf`).
     */
    get subPropertyOf(): Set<string> {
        return SetFrom.subjectPredicate(this, RDFS.subPropertyOf, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the classes of the subjects of this property (`rdfs:domain`).
     */
    get domain(): Set<string> {
        return SetFrom.subjectPredicate(this, RDFS.domain, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the classes or datatypes of the values of this property (`rdfs:range`).
     */
    get range(): Set<string> {
        return SetFrom.subjectPredicate(this, RDFS.range, NamedNodeAs.string, NamedNodeFrom.string)
    }

    private hasTypeIn(types: readonly string[]): boolean {
        const own = this.types

        return types.some(type => own.has(type))
    }
}
