import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { Manifest, ManifestDataset, ManifestEntry } from "@rdf-link/object/manifest"
import { SH, SHT, SRLT } from "@rdf-link/object/vocabulary"

const base = "https://example.org/shacl12/"
const ex = "http://example.org/"

const tests = `
@prefix ex: <http://example.org/> .
@prefix mf: <http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix shnex: <http://www.w3.org/ns/shacl-node-expr#> .
@prefix shui: <http://www.w3.org/ns/shacl-ui#> .
@prefix sht: <http://www.w3.org/ns/shacl-test#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

<>
  rdf:type mf:Manifest ;
  mf:assumedTestBase <https://w3c.github.io/data-shapes/shacl12-test-suite/tests/> ;
  rdfs:seeAlso <https://w3c.github.io/data-shapes/shacl12-core/> ;
  mf:entries (
      <count-list-3> <var-bound> <empty-output> <ill-formed-expr>
      <squares> <layers> <no-inference>
      <property-roles-001>
      <conformance-disallows-001>
    ) ;
.

<count-list-3>
  rdf:type sht:EvalNodeExpr ;
  mf:action [
    sht:nodeExpr [ shnex:count ( 4 3 3 ) ] ;
    sht:ignoreOrder true ;
  ] ;
  mf:requires sht:NodeExpr ;
  mf:result ( 3 ) ;
  mf:status sht:approved ;
.

<var-bound>
  rdf:type sht:EvalNodeExpr ;
  mf:action [
    sht:focusNode ex:Aldi ;
    sht:nodeExpr [ shnex:var "bound" ] ;
    sht:scope-bound 4.2 ;
    sht:scope-text "bound" ;
  ] ;
  mf:requires sht:NodeExpr, sht:SPARQLNodeExpr ;
  mf:result ( 4.2 ex:Aldi ) ;
.

<empty-output>
  rdf:type sht:EvalNodeExpr ;
  mf:action [ sht:nodeExpr [ shnex:var "unbound" ] ] ;
  mf:result () ;
.

<ill-formed-expr>
  rdf:type sht:EvalNodeExpr ;
  mf:action [ sht:nodeExpr [ shnex:count 1, 2 ] ] ;
  mf:result sht:Failure ;
.

<squares>
  rdf:type sht:Infer ;
  mf:action [
      sht:dataGraph <> ;
      sht:shapesGraph <> ;
    ] ;
  mf:requires sht:InferenceRules ;
  mf:result (
      ( ex:SquareRectangle rdf:type ex:Square )
      ( ex:SquareRectangle ex:side 4 )
    ) ;
.

<layers>
  rdf:type sht:Infer ;
  mf:action [ sht:dataGraph <> ; sht:shapesGraph <> ] ;
  mf:result <layers-results.ttl> ;
.

<no-inference>
  rdf:type sht:Infer ;
  mf:action [ sht:dataGraph <> ; sht:shapesGraph <> ] ;
  mf:result () ;
.

<property-roles-001>
  a sht:EvalOrder ;
  mf:status sht:proposed ;
  mf:action [
      sht:shapesGraph <> ;
      sht:orderingContext sht:RoleSelection ;
      sht:nodeShape ex:PersonShape ;
      sht:propertyRole shui:LabelRole
  ] ;
  mf:result ( ex:NameShape ) .

<conformance-disallows-001>
  rdf:type sht:Validate ;
  rdfs:seeAlso <conformance-disallows-002>, <https://w3c.github.io/data-shapes/shacl12-core/#conformanceDisallows> ;
  mf:action [ sht:dataGraph <> ; sht:shapesGraph <> ] ;
  mf:requires sht:Core ;
  mf:result [
      rdf:type sh:ValidationReport ;
      sh:conforms "true"^^xsd:boolean ;
      sh:conformanceDisallows sh:Violation ;
      sh:result [
          rdf:type sh:ValidationResult ;
          sh:resultSeverity sh:Warning ;
          sh:focusNode ex:Bob ;
          sh:sourceConstraintComponent sh:DatatypeConstraintComponent ;
      ]
  ] ;
.
`

function suite(): Store {
    const store = new Store()
    store.addQuads(new Parser({ baseIRI: base + "manifest.ttl" }).parse(tests))
    return store
}

function entry(name: string): ManifestEntry {
    return new ManifestEntry(base + name, suite(), DataFactory)
}

describe("SHACL 1.2 manifest", () => {
    it("reads the assumed test base", () => {
        const manifest = new Manifest(base + "manifest.ttl", suite(), DataFactory)

        assert.equal(manifest.assumedTestBase, "https://w3c.github.io/data-shapes/shacl12-test-suite/tests/")
        assert.equal(manifest.entries?.length, 9)
    })

    it("reads related resources", () => {
        const manifest = new Manifest(base + "manifest.ttl", suite(), DataFactory)

        assert.deepEqual([...manifest.seeAlso], ["https://w3c.github.io/data-shapes/shacl12-core/"])
        assert.deepEqual(
            [...entry("conformance-disallows-001").seeAlso].sort(),
            [base + "conformance-disallows-002", "https://w3c.github.io/data-shapes/shacl12-core/#conformanceDisallows"],
        )
        assert.equal(entry("count-list-3").seeAlso.size, 0)
    })

    it("lists tests of every type", () => {
        const dataset = new ManifestDataset(suite(), DataFactory)

        assert.equal([...dataset.entries].length, 9)
    })
})

describe("SHACL 1.2 node expression tests", () => {
    it("reads the node expression and the expected output nodes", () => {
        const test = entry("count-list-3")

        assert.ok(test.types.has(SHT.EvalNodeExpr))
        assert.deepEqual([...test.requires], [SHT.NodeExpr])
        assert.equal(test.action.nodeExpr?.termType, "BlankNode")
        assert.equal(test.action.ignoreOrder, true)
        assert.equal(test.action.dataGraph, undefined)
        assert.deepEqual(test.resultNodes?.map(n => n.value), ["3"])
        assert.equal(test.report, undefined)
        assert.equal(test.resultDocument, undefined)
        assert.equal(test.expectsFailure, false)
    })

    it("reads the focus node and scope variables", () => {
        const test = entry("var-bound")

        assert.equal(test.action.focusNode?.value, ex + "Aldi")
        assert.equal(test.action.ignoreOrder, false)
        assert.deepEqual(
            [...test.action.scope].map(([name, value]) => [name, value.value]),
            [["bound", "4.2"], ["text", "bound"]],
        )
        assert.deepEqual([...test.requires].sort(), [SHT.NodeExpr, SHT.SPARQLNodeExpr])
        assert.deepEqual(test.resultNodes?.map(n => n.value), ["4.2", ex + "Aldi"])
    })

    it("reads an empty output", () => {
        assert.equal(entry("empty-output").resultNodes?.length, 0)
    })

    it("reads an expected failure", () => {
        const test = entry("ill-formed-expr")

        assert.ok(test.expectsFailure)
        assert.equal(test.resultNodes, undefined)
        assert.equal(test.resultDocument, undefined)
    })

    it("sets whether to ignore order", () => {
        const action = entry("var-bound").action

        action.ignoreOrder = true
        assert.equal(action.ignoreOrder, true)

        action.ignoreOrder = false
        assert.equal(action.ignoreOrder, false)
    })
})

describe("SHACL 1.2 inference tests", () => {
    it("reads the expected triples", () => {
        const triples = entry("squares").resultTriples

        assert.deepEqual(
            triples?.map(q => [q.subject.value, q.predicate.value, q.object.value]),
            [
                [ex + "SquareRectangle", "http://www.w3.org/1999/02/22-rdf-syntax-ns#type", ex + "Square"],
                [ex + "SquareRectangle", ex + "side", "4"],
            ],
        )
    })

    it("reads the document of expected triples", () => {
        const test = entry("layers")

        assert.equal(test.resultDocument, base + "layers-results.ttl")
        assert.equal(test.resultTriples, undefined)
        assert.equal(test.report, undefined)
    })

    it("reads an empty inference", () => {
        const test = entry("no-inference")

        assert.deepEqual(test.resultTriples, [])
        assert.equal(test.resultDocument, undefined)
    })

    it("rejects output nodes that are not triples", () => {
        assert.throws(() => entry("count-list-3").resultTriples, TypeError)
    })
})

describe("SHACL 1.2 ordering tests", () => {
    it("reads the ordering context and the expected shapes", () => {
        const test = entry("property-roles-001")
        const action = test.action

        assert.ok(test.types.has(SHT.EvalOrder))
        assert.equal(action.shapesGraph, base + "manifest.ttl")
        assert.equal(action.orderingContext, SHT.RoleSelection)
        assert.equal(action.nodeShape?.value, ex + "PersonShape")
        assert.equal(action.propertyShape, undefined)
        assert.equal(action.propertyRole, "http://www.w3.org/ns/shacl-ui#LabelRole")
        assert.deepEqual(test.resultNodes?.map(n => n.value), [ex + "NameShape"])
    })
})

describe("SHACL 1.2 validation tests", () => {
    it("reads the severities that make the data not conform", () => {
        const report = entry("conformance-disallows-001").report

        assert.ok(report !== undefined)
        assert.equal(report.conforms, true)
        assert.deepEqual([...report.conformanceDisallows], [SH.Violation])
        assert.equal(entry("conformance-disallows-001").resultNodes, undefined)
    })
})

describe("SPARQL-RL tests", () => {
    const rules = `
PREFIX :       <https://w3c.github.io/rdf-tests/sparql-rl/eval2/>
PREFIX rdf:    <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
PREFIX mf:     <http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#>
PREFIX srlt:   <http://www.w3.org/ns/sparql-rl-tests#>

<>  rdf:type mf:Manifest ;
    mf:entries ( :link-path-1 :syntax-1 ) .

:link-path-1 rdf:type srlt:RulesEvalTest ;
    mf:name "Link path 1" ;
    mf:action [ srlt:ruleset <link-1-path.srl> ; srlt:data <link-1-data.ttl> ] ;
    mf:result <link-1-results.ttl> .

:syntax-1 rdf:type srlt:RulesPositiveSyntaxTest ;
    mf:name "Syntax 1" ;
    mf:action <syntax-1.srl> .
`

    function rulesEntry(name: string): ManifestEntry {
        const store = new Store()
        store.addQuads(new Parser({ baseIRI: "https://w3c.github.io/rdf-tests/sparql-rl/eval2/manifest.ttl" }).parse(rules))
        return new ManifestEntry("https://w3c.github.io/rdf-tests/sparql-rl/eval2/" + name, store, DataFactory)
    }

    it("reads included manifests given as a list", () => {
        const store = new Store()
        store.addQuads(new Parser({ baseIRI: "https://w3c.github.io/rdf-tests/sparql-rl/manifest.ttl" }).parse(`
PREFIX mf: <http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#>
<> a mf:Manifest ; mf:include ( <syntax/manifest.ttl> <eval/manifest.ttl> ) .
`))
        const manifest = new Manifest("https://w3c.github.io/rdf-tests/sparql-rl/manifest.ttl", store, DataFactory)

        assert.deepEqual(
            manifest.includes.map(m => m.value),
            ["https://w3c.github.io/rdf-tests/sparql-rl/syntax/manifest.ttl", "https://w3c.github.io/rdf-tests/sparql-rl/eval/manifest.ttl"],
        )
    })

    it("reads the type and expected results document of an evaluation test", () => {
        const test = rulesEntry("link-path-1")

        assert.ok(test.types.has(SRLT.RulesEvalTest))
        assert.equal(test.resultDocument, "https://w3c.github.io/rdf-tests/sparql-rl/eval2/link-1-results.ttl")
        assert.equal(test.report, undefined)
    })

    it("reads the type of a syntax test", () => {
        const test = rulesEntry("syntax-1")

        assert.ok(test.types.has(SRLT.RulesPositiveSyntaxTest))
        assert.equal(test.resultDocument, undefined)
        assert.equal(test.expectsFailure, false)
    })
})
