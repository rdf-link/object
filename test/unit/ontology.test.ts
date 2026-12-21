import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { NamedGraphDataset } from "@rdfjs/wrapper"
import { Ontology, OntologyCreator, OntologyDataset, OntologyTerm } from "@rdf-link/object/ontology"
import { ONTOLOGY, OWL } from "@rdf-link/object/vocabulary"

const recipe = "https://example.org/recipe/"
const version100 = "https://example.org/recipe/1.0.0"
const version110 = "https://example.org/recipe/1.1.0"

// Two versions of the recipe example from the ontology repository, each in its own named graph.
const examples = `
prefix ontology: <https://ns.rdf.link/ontology/>
prefix recipe: <https://example.org/recipe/>
prefix owl: <http://www.w3.org/2002/07/owl#>
prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#>
prefix sh: <http://www.w3.org/ns/shacl#>
prefix xsd: <http://www.w3.org/2001/XMLSchema#>

<https://example.rdf.link/ontology-examples/recipe/0.1.0> {
    <https://example.org/recipe/>
        a owl:Ontology ;
        rdfs:seeAlso <https://example.org/recipe/docs/> ;
        owl:versionInfo "1.1.0" ;
        owl:versionIRI <https://example.org/recipe/1.1.0> ;
        owl:deprecated false ;
        ontology:hasCurrentVersion <https://example.org/recipe/1.1.0> ;
        ontology:title "Recipes"@en, "Recettes"@fr, "Recetas"@es, "Receitas"@pt ;
        ontology:creator [ ontology:creatorName "Alex Martin" ] ;
        ontology:description "Defines the terms used to describe recipes."@en, "Définit les termes utilisés pour décrire des recettes."@fr ;
        ontology:issued "2026-01-10"^^xsd:date ;
        ontology:modified "2026-06-01"^^xsd:date ;
        ontology:priorVersion <https://example.org/recipe/1.0.0> ;
        ontology:backwardCompatibleWith <https://example.org/recipe/1.0.0> ;
        ontology:license <https://creativecommons.org/licenses/by/4.0/> ;
        ontology:language
            <http://publications.europa.eu/resource/authority/language/ENG>,
            <http://publications.europa.eu/resource/authority/language/FRA> ;
        ontology:preferredNamespacePrefix "recipe" ;
        ontology:preferredNamespaceUri "https://example.org/recipe/"^^xsd:anyURI ;
    .

    recipe:Recipe a owl:Class ; rdfs:isDefinedBy <https://example.org/recipe/> .

    recipe:cookingTime
        a owl:DatatypeProperty ;
        rdfs:subPropertyOf <https://schema.org/cookTime> ;
        rdfs:domain recipe:Recipe ;
        rdfs:range xsd:duration ;
        rdfs:isDefinedBy <https://example.org/recipe/> ;
    .
}

<https://example.rdf.link/ontology-examples/recipe-deprecated/0.1.0> {
    <https://example.org/recipe/>
        a owl:Ontology ;
        owl:versionInfo "1.0.0" ;
        owl:versionIRI <https://example.org/recipe/1.0.0> ;
        owl:deprecated true ;
        ontology:hasCurrentVersion <https://example.org/recipe/1.1.0> ;
        ontology:isReplacedBy <https://example.org/recipe/1.1.0> ;
        ontology:title "Recipes"@en ;
        ontology:creator [ ontology:creatorName "Alex Martin" ] ;
    .

    recipe:Recipe a owl:Class ; rdfs:isDefinedBy <https://example.org/recipe/> .
}

<https://ns.rdf.link/ontology/0.1.0> {
    <https://ns.rdf.link/ontology/>
        a ontology:Ontology ;
        owl:imports <https://example.org/imported/> ;
        ontology:example <https://example.rdf.link/ontology-examples/recipe/0.1.0> ;
        ontology:testManifest <https://test.rdf.link/ontology/0.1.0> ;
        rdfs:isDefinedBy <https://ns.rdf.link/ontology/> ;
    .

    ontology:Ontology
        a owl:Class ;
        rdfs:subClassOf owl:Ontology ;
        rdfs:isDefinedBy <https://ns.rdf.link/ontology/> ;
        rdfs:label "Ontology"@en, "Ontologie"@fr ;
        rdfs:comment "An ontology described with RDF Link terms."@en ;
    .

    ontology:title
        a owl:AnnotationProperty ;
        rdfs:subPropertyOf <http://purl.org/dc/terms/title>, rdfs:label ;
        rdfs:domain ontology:Ontology ;
        rdfs:range rdf:langString ;
        rdfs:isDefinedBy <https://ns.rdf.link/ontology/> ;
        owl:deprecated true ;
    .

    ontology:ccBy
        a owl:NamedIndividual, <http://purl.org/dc/terms/LicenseDocument> ;
        rdfs:isDefinedBy <https://ns.rdf.link/ontology/> ;
    .

    ontology:OntologyShape a sh:NodeShape ; rdfs:isDefinedBy <https://ns.rdf.link/ontology/> .

    # Defined by another ontology
    <https://example.org/other/Thing> a owl:Class ; rdfs:isDefinedBy <https://example.org/other/> .
}
`

function store(): Store {
    const store = new Store()
    store.addQuads(new Parser().parse(examples))
    return store
}

function graph(name: string, data = store()): OntologyDataset {
    return new OntologyDataset(new NamedGraphDataset(DataFactory.namedNode(name), data, DataFactory), DataFactory)
}

function ontology(name: string, iri: string): Ontology {
    const found = [...graph(name).ontologies].find(o => o.value === iri)
    assert.ok(found !== undefined)
    return found
}

const current = () => ontology("https://example.rdf.link/ontology-examples/recipe/0.1.0", recipe)
const deprecated = () => ontology("https://example.rdf.link/ontology-examples/recipe-deprecated/0.1.0", recipe)
const vocabulary = () => ontology("https://ns.rdf.link/ontology/0.1.0", "https://ns.rdf.link/ontology/")

const iris = (terms: OntologyTerm[]) => terms.map(term => term.value)

describe("OntologyDataset", () => {
    it("lists ontologies once each, by type or by the properties they use", () => {
        assert.deepEqual(
            [...new OntologyDataset(store(), DataFactory).ontologies].map(o => o.value).sort(),
            ["https://example.org/recipe/", "https://ns.rdf.link/ontology/"],
        )
    })

    it("lists the creators", () => {
        assert.deepEqual([...graph("https://example.rdf.link/ontology-examples/recipe/0.1.0").creators].map(c => c.name), ["Alex Martin"])
    })
})

describe("Ontology", () => {
    it("reads the version", () => {
        const ontology = current()

        assert.equal(ontology.versionIri, version110)
        assert.equal(ontology.versionInfo, "1.1.0")
        assert.equal(ontology.currentVersion, version110)
        assert.equal(ontology.deprecated, false)
        assert.equal(ontology.priorVersion, version100)
        assert.deepEqual([...ontology.backwardCompatibleWith], [version100])
        assert.deepEqual([...ontology.incompatibleWith], [])
        assert.deepEqual([...ontology.replacedBy], [])
    })

    it("reads a deprecated version and what replaces it", () => {
        const ontology = deprecated()

        assert.equal(ontology.versionIri, version100)
        assert.equal(ontology.deprecated, true)
        assert.equal(ontology.currentVersion, version110)
        assert.equal(ontology.priorVersion, undefined)
        assert.deepEqual([...ontology.replacedBy], [version110])
    })

    it("reads titles and descriptions by language", () => {
        const ontology = current()

        assert.deepEqual(Object.fromEntries(ontology.title), { en: "Recipes", fr: "Recettes", es: "Recetas", pt: "Receitas" })
        assert.equal(ontology.title.get("fr"), "Recettes")
        assert.equal(ontology.description.get("en"), "Defines the terms used to describe recipes.")
        assert.equal(ontology.description.get("es"), undefined)
    })

    it("reads the description of the publication", () => {
        const ontology = current()

        assert.deepEqual([...ontology.creators].map(c => c.name), ["Alex Martin"])
        assert.equal(ontology.issued.toISOString().slice(0, 10), "2026-01-10")
        assert.equal(ontology.modified.toISOString().slice(0, 10), "2026-06-01")
        assert.equal(ontology.license, "https://creativecommons.org/licenses/by/4.0/")
        assert.deepEqual([...ontology.languages], [
            "http://publications.europa.eu/resource/authority/language/ENG",
            "http://publications.europa.eu/resource/authority/language/FRA",
        ])
        assert.equal(ontology.preferredNamespacePrefix, "recipe")
        assert.equal(ontology.preferredNamespaceUri, recipe)
        assert.deepEqual([...ontology.seeAlso], ["https://example.org/recipe/docs/"])
    })

    it("reads imports, examples and test manifests", () => {
        const ontology = vocabulary()

        assert.deepEqual([...ontology.imports], ["https://example.org/imported/"])
        assert.deepEqual([...ontology.examples], ["https://example.rdf.link/ontology-examples/recipe/0.1.0"])
        assert.deepEqual([...ontology.testManifests], ["https://test.rdf.link/ontology/0.1.0"])
    })

    it("writes a new ontology", () => {
        const data = new Store()
        const ontology = new Ontology(DataFactory.namedNode(recipe), data, DataFactory)
        const creator = new OntologyCreator(DataFactory.blankNode(), data, DataFactory)

        creator.name = "Alex Martin"
        ontology.versionIri = version110
        ontology.deprecated = true
        ontology.issued = new Date("2026-01-10T00:00:00Z")
        ontology.preferredNamespaceUri = recipe
        ontology.title.set("en", "Recipes")
        ontology.title.set("en", "Recipe terms")
        ontology.creators.add(creator)
        ontology.replacedBy.add("https://example.org/recipe/2.0.0")

        assert.equal(ontology.versionIri, version110)
        assert.equal(ontology.deprecated, true)
        assert.equal(ontology.issued.toISOString(), "2026-01-10T00:00:00.000Z")
        assert.deepEqual(Object.fromEntries(ontology.title), { en: "Recipe terms" })
        assert.deepEqual([...ontology.creators].map(c => c.name), ["Alex Martin"])
        assert.deepEqual([...ontology.replacedBy], ["https://example.org/recipe/2.0.0"])
        assert.ok(data.has(DataFactory.quad(
            DataFactory.namedNode(recipe),
            DataFactory.namedNode(ONTOLOGY.preferredNamespaceUri),
            DataFactory.literal(recipe, DataFactory.namedNode("http://www.w3.org/2001/XMLSchema#anyURI")),
        )))
    })
})

describe("OntologyTerm", () => {
    it("lists what an ontology defines, but not the ontology itself or terms of other ontologies", () => {
        assert.deepEqual(iris(vocabulary().terms).sort(), [
            ONTOLOGY.Ontology,
            "https://ns.rdf.link/ontology/OntologyShape",
            "https://ns.rdf.link/ontology/ccBy",
            ONTOLOGY.title,
        ])
    })

    it("sorts terms into classes, properties, individuals and shapes", () => {
        const ontology = vocabulary()

        assert.deepEqual(iris(ontology.classes), [ONTOLOGY.Ontology])
        assert.deepEqual(iris(ontology.properties), [ONTOLOGY.title])
        assert.deepEqual(iris(ontology.individuals), ["https://ns.rdf.link/ontology/ccBy"])
        assert.deepEqual(iris(ontology.shapes), ["https://ns.rdf.link/ontology/OntologyShape"])
    })

    it("lists the terms of each version from its own named graph", () => {
        assert.deepEqual(iris(current().terms).sort(), ["https://example.org/recipe/Recipe", "https://example.org/recipe/cookingTime"])
        assert.deepEqual(iris(deprecated().terms), ["https://example.org/recipe/Recipe"])
    })

    it("reads a class", () => {
        const [term] = vocabulary().classes

        assert.ok(term !== undefined)
        assert.deepEqual([...term.types], [OWL.Class])
        assert.equal(term.isDefinedBy, "https://ns.rdf.link/ontology/")
        assert.deepEqual(Object.fromEntries(term.label), { en: "Ontology", fr: "Ontologie" })
        assert.equal(term.comment.get("en"), "An ontology described with RDF Link terms.")
        assert.deepEqual([...term.subClassOf], [OWL.Ontology])
        assert.equal(term.deprecated, false)
    })

    it("reads a property", () => {
        const [term] = vocabulary().properties

        assert.ok(term !== undefined)
        assert.deepEqual([...term.subPropertyOf].sort(), ["http://purl.org/dc/terms/title", "http://www.w3.org/2000/01/rdf-schema#label"])
        assert.deepEqual([...term.domain], [ONTOLOGY.Ontology])
        assert.deepEqual([...term.range], ["http://www.w3.org/1999/02/22-rdf-syntax-ns#langString"])
        assert.equal(term.deprecated, true)
        assert.equal(term.label.size, 0)
    })

    it("reads a named individual with another type", () => {
        const [term] = vocabulary().individuals

        assert.ok(term !== undefined)
        assert.equal(term.isNamedIndividual, true)
        assert.equal(term.isClass, false)
        assert.ok(term.types.has("http://purl.org/dc/terms/LicenseDocument"))
    })
})
