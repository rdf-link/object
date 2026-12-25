import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { Manifest, ManifestDataset, ManifestEntry } from "@rdf-link/object"
import { SHACL, SHT } from "@rdf-link/vocabulary"

const base = "https://example.org/tests/"

function load(store: Store, document: string, rdf: string): void {
    store.addQuads(new Parser({ baseIRI: base + document }).parse(rdf))
}

const rootManifest = `
@prefix mf: <http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

<>
    a mf:Manifest ;
    rdfs:label "Root manifest" ;
    mf:include <core/manifest.ttl> ;
    mf:include <minInclusive-001.ttl> ;
    .
`

const minInclusive = `
@prefix ex: <http://datashapes.org/sh/tests/core/node/minInclusive-001.test#> .
@prefix mf: <http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix sht: <http://www.w3.org/ns/shacl-test#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:TestShape
  rdf:type sh:NodeShape ;
  sh:minInclusive 8 ;
  sh:targetNode 7 ;
.
<>
  rdf:type mf:Manifest ;
  mf:entries (
      <minInclusive-001>
    ) ;
.
<minInclusive-001>
  rdf:type sht:Validate ;
  rdfs:label "Test of sh:minInclusive at node shape 001" ;
  mf:action [
      sht:dataGraph <> ;
      sht:shapesGraph <> ;
    ] ;
  mf:result [
      rdf:type sh:ValidationReport ;
      sh:conforms "false"^^xsd:boolean ;
      sh:result [
          rdf:type sh:ValidationResult ;
          sh:focusNode 7 ;
          sh:resultSeverity sh:Violation ;
          sh:sourceConstraintComponent sh:MinInclusiveConstraintComponent ;
          sh:sourceShape ex:TestShape ;
          sh:value 7 ;
          sh:resultMessage "Test message"@en ;
        ] ;
    ] ;
  mf:status sht:approved ;
.
`

const pathSequence = `
@prefix ex: <http://example.org/> .
@prefix mf: <http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix sht: <http://www.w3.org/ns/shacl-test#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

<>
  rdf:type mf:Manifest ;
  mf:entries ( <path-sequence-001> <ill-formed-001> ) ;
.
<path-sequence-001>
  rdf:type sht:Validate ;
  mf:name "Test of path sequence 001" ;
  mf:action [
      sht:dataGraph <path-sequence-001-data.ttl> ;
      sht:shapesGraph <path-sequence-001-shapes.ttl> ;
    ] ;
  mf:result [
      rdf:type sh:ValidationReport ;
      sh:conforms "false"^^xsd:boolean ;
      sh:result [
          rdf:type sh:ValidationResult ;
          sh:focusNode ex:InvalidResource1 ;
          sh:resultPath ( ex:property1 ex:property2 ) ;
          sh:resultSeverity sh:Violation ;
          sh:sourceConstraintComponent sh:MinCountConstraintComponent ;
        ] ;
      sh:result [
          rdf:type sh:ValidationResult ;
          sh:focusNode ex:InvalidResource2 ;
          sh:resultPath ex:property1 ;
          sh:resultSeverity sh:Warning ;
          sh:sourceConstraintComponent sh:MinCountConstraintComponent ;
        ] ;
    ] ;
  mf:status sht:proposed ;
.
<ill-formed-001>
  rdf:type sht:Validate ;
  mf:action [
      sht:dataGraph <> ;
      sht:shapesGraph <> ;
    ] ;
  mf:result sht:Failure ;
  mf:status sht:approved ;
.
`

function suite(): Store {
    const store = new Store()
    load(store, "manifest.ttl", rootManifest)
    load(store, "minInclusive-001.ttl", minInclusive)
    load(store, "core/manifest.ttl", pathSequence)
    return store
}

describe("Manifest", () => {
    it("reads the label and includes of a manifest", () => {
        const manifest = new Manifest(base + "manifest.ttl", suite(), DataFactory)

        assert.equal(manifest.label, "Root manifest")
        assert.equal(manifest.entries, undefined)
        assert.deepEqual(
            [...manifest.includes].map(m => m.value).sort(),
            [base + "core/manifest.ttl", base + "minInclusive-001.ttl"],
        )
    })

    it("reads entries in order", () => {
        const manifest = new Manifest(base + "core/manifest.ttl", suite(), DataFactory)

        assert.deepEqual(
            manifest.entries?.map(e => e.value),
            [base + "core/path-sequence-001", base + "core/ill-formed-001"],
        )
    })

    it("reaches every test from the root manifest through includes", () => {
        const root = new Manifest(base + "manifest.ttl", suite(), DataFactory)

        const visit = (manifest: Manifest): ManifestEntry[] => [
            ...manifest.entries ?? [],
            ...[...manifest.includes].flatMap(visit),
        ]

        assert.equal(visit(root).length, 3)
    })

    it("sets the label", () => {
        const manifest = new Manifest(base + "manifest.ttl", suite(), DataFactory)

        manifest.label = "Renamed"
        assert.equal(manifest.label, "Renamed")

        manifest.label = undefined
        assert.equal(manifest.label, undefined)
    })
})

describe("ManifestEntry", () => {
    it("reads a validation test", () => {
        const test = new ManifestEntry(base + "minInclusive-001", suite(), DataFactory)

        assert.ok(test.isValidate)
        assert.ok(test.types.has(SHT.Validate))
        assert.equal(test.label, "Test of sh:minInclusive at node shape 001")
        assert.equal(test.name, undefined)
        assert.equal(test.status, SHT.approved)
        assert.equal(test.expectsFailure, false)
        assert.equal(test.action.dataGraph, base + "minInclusive-001.ttl")
        assert.equal(test.action.shapesGraph, base + "minInclusive-001.ttl")
    })

    it("reads separate data and shapes graphs", () => {
        const test = new ManifestEntry(base + "core/path-sequence-001", suite(), DataFactory)

        assert.equal(test.name, "Test of path sequence 001")
        assert.equal(test.status, SHT.proposed)
        assert.equal(test.action.dataGraph, base + "core/path-sequence-001-data.ttl")
        assert.equal(test.action.shapesGraph, base + "core/path-sequence-001-shapes.ttl")
    })

    it("reads an expected failure", () => {
        const test = new ManifestEntry(base + "core/ill-formed-001", suite(), DataFactory)

        assert.ok(test.expectsFailure)
        assert.equal(test.report, undefined)
    })

    it("sets the status and graphs", () => {
        const test = new ManifestEntry(base + "core/path-sequence-001", suite(), DataFactory)

        test.status = SHT.approved
        test.action.dataGraph = base + "other.ttl"

        assert.equal(test.status, SHT.approved)
        assert.equal(test.action.dataGraph, base + "other.ttl")
    })
})

describe("ValidationReport", () => {
    it("reads conformance and a result with literal nodes and a message", () => {
        const test = new ManifestEntry(base + "minInclusive-001", suite(), DataFactory)
        const report = test.report

        assert.ok(report !== undefined)
        assert.equal(report.conforms, false)
        assert.equal(report.results.size, 1)

        const [result] = report.results
        assert.ok(result !== undefined)
        assert.equal(result.focusNode.termType, "Literal")
        assert.equal(result.focusNode.value, "7")
        assert.equal(result.resultValue?.value, "7")
        assert.equal(result.resultPath, undefined)
        assert.equal(result.resultSeverity, SHACL.Violation)
        assert.equal(result.sourceConstraintComponent, "http://www.w3.org/ns/shacl#MinInclusiveConstraintComponent")
        assert.equal(result.sourceShape?.value, "http://datashapes.org/sh/tests/core/node/minInclusive-001.test#TestShape")
        assert.equal(result.sourceConstraint, undefined)

        const [message] = result.resultMessages
        assert.equal(message?.value, "Test message")
        assert.equal(message?.termType, "Literal")
        assert.equal((message as { language?: string }).language, "en")
    })

    it("reads results with simple and complex paths", () => {
        const test = new ManifestEntry(base + "core/path-sequence-001", suite(), DataFactory)
        const results = [...test.report?.results ?? []]
            .sort((a, b) => a.focusNode.value.localeCompare(b.focusNode.value))

        assert.equal(results.length, 2)
        assert.equal(results[0]?.resultPath?.termType, "BlankNode")
        assert.equal(results[1]?.resultPath?.value, "http://example.org/property1")
        assert.equal(results[1]?.resultSeverity, SHACL.Warning)
    })

    it("sets conformance", () => {
        const report = new ManifestEntry(base + "minInclusive-001", suite(), DataFactory).report

        assert.ok(report !== undefined)
        report.conforms = true
        assert.equal(report.conforms, true)
    })
})

describe("ManifestDataset", () => {
    it("lists manifests and tests once each", () => {
        const dataset = new ManifestDataset(suite(), DataFactory)

        assert.deepEqual(
            [...dataset.manifests].map(m => m.value).sort(),
            [base + "core/manifest.ttl", base + "manifest.ttl", base + "minInclusive-001.ttl"],
        )
        assert.deepEqual(
            [...dataset.entries].map(t => t.value).sort(),
            [base + "core/ill-formed-001", base + "core/path-sequence-001", base + "minInclusive-001"],
        )
    })

    it("lists untyped manifests and tests from the predicates they are subjects of", () => {
        const store = new Store()
        load(store, "untyped.ttl", `
@prefix mf: <http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#> .
@prefix sht: <http://www.w3.org/ns/shacl-test#> .

<> mf:include <a.ttl>, <b.ttl> .
<a.ttl> mf:entries ( <untyped-001> ) .
<untyped-001> mf:action [ sht:dataGraph <> ; sht:shapesGraph <> ] .
<untyped-002> mf:result sht:Failure .
`)
        const dataset = new ManifestDataset(store, DataFactory)

        assert.deepEqual(
            [...dataset.manifests].map(m => m.value).sort(),
            [base + "a.ttl", base + "untyped.ttl"],
        )
        assert.deepEqual(
            [...dataset.entries].map(t => t.value).sort(),
            [base + "untyped-001", base + "untyped-002"],
        )
    })
})
