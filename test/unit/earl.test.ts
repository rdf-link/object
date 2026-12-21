import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { Assertion, EarlDataset, TestResult } from "@rdf-link/object/earl"
import { EARL, SHT } from "@rdf-link/object/vocabulary"

const report = `
@prefix dct: <http://purl.org/dc/terms/> .
@prefix doap: <http://usefulinc.com/ns/doap#> .
@prefix earl: <http://www.w3.org/ns/earl#> .
@prefix foaf: <http://xmlns.com/foaf/0.1/> .
@prefix sht: <http://www.w3.org/ns/shacl-test#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

<https://example.org/shacl-engine>
  a doap:Project, earl:Software, earl:TestSubject ;
  doap:name "Example SHACL engine" ;
  doap:description "A SHACL engine for testing" ;
  doap:homepage <https://example.org/shacl-engine> ;
  doap:programming-language "TypeScript" ;
  doap:developer <https://example.org/alice> ;
  doap:release [
    a doap:Version ;
    doap:name "Example SHACL engine 1.2.0" ;
    doap:revision "1.2.0" ;
    doap:created "2026-12-01"^^xsd:date ;
  ] ;
.

<https://example.org/alice>
  a earl:Assertor, foaf:Person ;
  foaf:name "Alice" ;
  foaf:homepage <https://example.org/alice/> ;
.

[
  a earl:Assertion ;
  earl:assertedBy <https://example.org/alice> ;
  earl:subject <https://example.org/shacl-engine> ;
  earl:test <urn:x-shacl-test:/core/node/minInclusive-001> ;
  earl:mode earl:automatic ;
  earl:result [
    a earl:TestResult ;
    earl:outcome earl:passed ;
    dct:date "2026-12-20T10:00:00Z"^^xsd:dateTime ;
  ] ;
] .

[
  a earl:Assertion ;
  earl:assertedBy <https://example.org/alice> ;
  earl:subject <https://example.org/shacl-engine> ;
  earl:test <urn:x-shacl-test:/core/path/path-sequence-001> ;
  earl:result [
    a earl:TestResult ;
    earl:outcome sht:partial ;
    earl:mode earl:automatic ;
    earl:info "sh:resultPath differs" ;
  ] ;
] .

# An assertion without a type
[
  earl:assertedBy <https://example.org/alice> ;
  earl:subject <https://example.org/shacl-engine> ;
  earl:test <urn:x-shacl-test:/core/misc/severity-002> ;
  earl:result [ earl:outcome earl:failed ] ;
] .
`

function dataset(): EarlDataset {
    const store = new Store()
    store.addQuads(new Parser().parse(report))
    return new EarlDataset(store, DataFactory)
}

function assertion(test: string): Assertion {
    const found = [...dataset().assertions].find(a => a.test === test)
    assert.ok(found !== undefined)
    return found
}

describe("EarlDataset", () => {
    it("lists assertions once each, typed or not", () => {
        assert.deepEqual(
            [...dataset().assertions].map(a => a.test).sort(),
            [
                "urn:x-shacl-test:/core/misc/severity-002",
                "urn:x-shacl-test:/core/node/minInclusive-001",
                "urn:x-shacl-test:/core/path/path-sequence-001",
            ],
        )
    })

    it("lists test subjects once each", () => {
        assert.deepEqual(
            [...dataset().testSubjects].map(s => s.value),
            ["https://example.org/shacl-engine"],
        )
    })
})

describe("Assertion", () => {
    it("reads the test, subject, assertor, mode and result", () => {
        const passed = assertion("urn:x-shacl-test:/core/node/minInclusive-001")

        assert.equal(passed.testSubject.name, "Example SHACL engine")
        assert.equal(passed.assertedBy.name, "Alice")
        assert.equal(passed.assertedBy.homepage, "https://example.org/alice/")
        assert.equal(passed.mode, EARL.automatic)
        assert.equal(passed.result.outcome, EARL.passed)
        assert.equal(passed.result.date?.toISOString(), "2026-12-20T10:00:00.000Z")
        assert.equal(passed.result.info, undefined)
    })

    it("reads a partial outcome with information and a mode on the result", () => {
        const partial = assertion("urn:x-shacl-test:/core/path/path-sequence-001")

        assert.equal(partial.mode, undefined)
        assert.equal(partial.result.mode, EARL.automatic)
        assert.equal(partial.result.outcome, SHT.partial)
        assert.equal(partial.result.info, "sh:resultPath differs")
    })

    it("sets the outcome and test", () => {
        const failed = assertion("urn:x-shacl-test:/core/misc/severity-002")

        failed.result.outcome = EARL.passed
        failed.test = "urn:x-shacl-test:/core/misc/severity-001"

        assert.equal(failed.result.outcome, EARL.passed)
        assert.equal(failed.test, "urn:x-shacl-test:/core/misc/severity-001")
    })

    it("writes a new result", () => {
        const store = new Store()
        const node = new Assertion(DataFactory.blankNode(), store, DataFactory)
        const result = new TestResult(DataFactory.blankNode(), store, DataFactory)

        result.outcome = EARL.failed
        result.date = new Date("2026-12-21T00:00:00Z")
        node.result = result
        node.test = "urn:x-shacl-test:/core/node/class-001"

        assert.equal(node.result.outcome, EARL.failed)
        assert.equal(node.result.date?.toISOString(), "2026-12-21T00:00:00.000Z")
    })
})

describe("TestSubject", () => {
    it("reads the project, its developers and its release", () => {
        const subject = [...dataset().testSubjects][0]

        assert.ok(subject !== undefined)
        assert.equal(subject.description, "A SHACL engine for testing")
        assert.equal(subject.homepage, "https://example.org/shacl-engine")
        assert.equal(subject.programmingLanguage, "TypeScript")
        assert.deepEqual([...subject.developers].map(d => d.name), ["Alice"])
        assert.equal(subject.release?.revision, "1.2.0")
        assert.equal(subject.release?.name, "Example SHACL engine 1.2.0")
        assert.equal(subject.release?.created?.toISOString().slice(0, 10), "2026-12-01")
    })
})
