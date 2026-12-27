# RDF Link object

[![npm version](https://img.shields.io/npm/v/@rdf-link/object)](https://www.npmjs.com/package/@rdf-link/object)
[![CI](https://github.com/rdf-link/object/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rdf-link/object/actions/workflows/ci.yml?query=branch%3Amain)
[![MIT license](https://img.shields.io/npm/l/@rdf-link/object)](https://github.com/rdf-link/object/blob/main/LICENSE)

RDF mapping classes, built on [`@rdfjs/wrapper`](https://www.npmjs.com/package/@rdfjs/wrapper).

Each mapping is a module that can be imported on its own, or from the package root.


## Mappings

| Module | Maps |
| --- | --- |
| [`@rdf-link/object/manifest`](#shacl-test-manifest) | [SHACL test suite manifests](https://w3c.github.io/data-shapes/data-shapes-test-suite/#test-cases-format-and-process), for [SHACL 1.0](https://github.com/w3c/data-shapes/tree/gh-pages/data-shapes-test-suite) and [SHACL 1.2](https://github.com/w3c/data-shapes/tree/gh-pages/shacl12-test-suite) |
| [`@rdf-link/object/earl`](#earl-implementation-report) | [EARL](https://www.w3.org/TR/EARL10-Schema/) implementation reports, such as [SHACL implementation reports](https://w3c.github.io/data-shapes/data-shapes-test-suite/#implementation-reports) |
| [`@rdf-link/object/ontology`](#rdf-link-ontology) | descriptions of [RDF Link ontologies](https://ns.rdf.link/ontology/), as checked by the [RDF Link ontology shapes](https://shapes.rdf.link/ontology/) |
| [`@rdf-link/object/file`](#rdf-link-file) | files and their formats, described with the [RDF Link file ontology](https://ns.rdf.link/file/), as checked by the [RDF Link file shapes](https://shapes.rdf.link/file/) |
| [`@rdf-link/object/page`](#rdf-link-page) | web pages described with the [RDF Link page ontology](https://ns.rdf.link/page/), as checked by the [RDF Link page shapes](https://shapes.rdf.link/page/) |
| [`@rdf-link/object/site`](#rdf-link-site) | websites described with the [RDF Link site ontology](https://ns.rdf.link/site/), as checked by the [RDF Link site shapes](https://shapes.rdf.link/site/) |

### SHACL test manifest

| Class | Maps |
| --- | --- |
| `Manifest` | `mf:Manifest`, with `rdfs:label`, `rdfs:comment`, `rdfs:seeAlso`, `mf:assumedTestBase`, `mf:include` and `mf:entries` |
| `ManifestEntry` | a test (`sht:Validate`, and in SHACL 1.2 `sht:Infer`, `sht:EvalNodeExpr`, `sht:EvalOrder` or a SPARQL-RL `srlt:` test), with `mf:name`, `rdfs:label`, `rdfs:comment`, `rdfs:seeAlso`, `mf:status`, `mf:requires`, `mf:action` and `mf:result` |
| `Action` | the action of a test, with `sht:dataGraph` and `sht:shapesGraph`, and in SHACL 1.2 `sht:nodeExpr`, `sht:focusNode`, `sht:ignoreOrder`, `sht:scope-XY` (as `scope`), `sht:orderingContext`, `sht:nodeShape`, `sht:propertyShape` and `sht:propertyRole` |
| `ValidationReport` | the expected `sh:ValidationReport`, with `sh:conforms`, `sh:result`, and in SHACL 1.2 `sh:conformanceDisallows` |
| `ValidationResult` | an expected `sh:ValidationResult`, with `sh:focusNode`, `sh:resultPath`, `sh:value` (as `resultValue`), `sh:resultSeverity`, `sh:sourceShape`, `sh:sourceConstraint`, `sh:sourceConstraintComponent` and `sh:resultMessage` |
| `ManifestDataset` | a dataset of manifests (instances of `mf:Manifest`, and subjects of `mf:entries` or `mf:include`) and tests (instances of the `sht:` test types, and subjects of `mf:action` or `mf:result`) |

The expected result of a test (`mf:result`) has one of these forms, each read by a member of `ManifestEntry`:

| Form | Test types | Member |
| --- | --- | --- |
| `sht:Failure` | all | `expectsFailure` |
| a validation report | `sht:Validate` | `report` |
| a list of nodes | `sht:EvalNodeExpr`, `sht:EvalOrder` | `resultNodes` |
| a list of triples, each a list of subject, predicate and object | `sht:Infer` | `resultTriples` |
| the IRI of a document of triples | `sht:Infer`, `srlt:RulesEvalTest` | `resultDocument` |

Load each manifest document with its own IRI as base, then walk the manifests from the root:

```ts
import { DataFactory, Parser, Store } from "n3"
import { Manifest, type ManifestEntry } from "@rdf-link/object/manifest"

const store = new Store()
store.addQuads(new Parser({ baseIRI: manifestIri }).parse(manifestTurtle))
// Load each included manifest (`manifest.includes`) the same way.

const tests = (manifest: Manifest): ManifestEntry[] => [
    ...manifest.entries ?? [],
    ...manifest.includes.flatMap(tests),
]

for (const test of tests(new Manifest(manifestIri, store, DataFactory))) {
    if (!test.isValidate) {
        continue
    }

    const { dataGraph, shapesGraph } = test.action

    if (test.expectsFailure) {
        // Validation must report a failure.
    } else {
        // Validation must produce a report like `test.report`.
    }
}
```


### EARL implementation report

| Class | Maps |
| --- | --- |
| `Assertion` | `earl:Assertion`, with `earl:test`, `earl:subject` (as `testSubject`), `earl:assertedBy`, `earl:result` and `earl:mode` |
| `TestResult` | `earl:TestResult`, with `earl:outcome`, `earl:mode`, `earl:info` and `dct:date` |
| `TestSubject` | the thing tested, as a `doap:Project`, with `doap:name`, `doap:description`, `doap:homepage`, `doap:programming-language`, `doap:developer` and `doap:release` |
| `Version` | `doap:Version`, with `doap:name`, `doap:revision` and `doap:created` |
| `Assertor` | `earl:Assertor`, with `foaf:name` and `foaf:homepage` |
| `EarlDataset` | a dataset of assertions (instances of `earl:Assertion`, and subjects of `earl:test` or `earl:result`) and test subjects (instances of `earl:TestSubject`, `earl:Software` or `doap:Project`, and objects of `earl:subject`) |

The SHACL test suite reports partial compliance, where only `sh:conforms` matches the expected report, with the outcome `sht:partial`.

```ts
import { DataFactory, Parser, Store } from "n3"
import { EarlDataset } from "@rdf-link/object/earl"
import { EARL } from "@rdf-link/vocabulary"

const store = new Store()
store.addQuads(new Parser({ baseIRI: reportIri }).parse(reportTurtle))

for (const assertion of new EarlDataset(store, DataFactory).assertions) {
    if (assertion.result.outcome !== EARL.passed) {
        console.log(assertion.testSubject.name, assertion.test, assertion.result.outcome)
    }
}
```



### RDF Link ontology

| Class | Maps |
| --- | --- |
| `Ontology` | `ontology:Ontology`, with `owl:versionIRI` (as `versionIri`), `owl:versionInfo`, `owl:deprecated`, `owl:imports`, `rdfs:seeAlso`, `ontology:hasCurrentVersion` (as `currentVersion`), `ontology:title` and `ontology:description` (each by language tag), `ontology:creator`, `ontology:issued`, `ontology:modified`, `ontology:license`, `ontology:language`, `ontology:preferredNamespacePrefix`, `ontology:preferredNamespaceUri`, `ontology:priorVersion`, `ontology:backwardCompatibleWith`, `ontology:incompatibleWith`, `ontology:isReplacedBy` (as `replacedBy`), `ontology:example` and `ontology:testManifest`. Also lists what the ontology defines: `terms`, and among them `classes`, `properties`, `individuals` and `shapes` |
| `OntologyTerm` | something an ontology defines (`rdfs:isDefinedBy`), such as a class, property, named individual or shape, with `rdf:type`, `rdfs:isDefinedBy`, `rdfs:label` and `rdfs:comment` (each by language tag), `owl:deprecated`, `rdfs:subClassOf`, `rdfs:subPropertyOf`, `rdfs:domain` and `rdfs:range` |
| `OntologyCreator` | `ontology:OntologyCreator`, with `ontology:creatorName` (as `name`) |
| `OntologyDataset` | a dataset of ontologies (instances of `ontology:Ontology`, and subjects of any property whose domain it is, such as `ontology:title`) and creators (instances of `ontology:OntologyCreator`, subjects of `ontology:creatorName` and objects of `ontology:creator`) |

Each version of an ontology describes the same IRI in its own named graph, named by its version IRI. To read one version from a dataset that holds several, wrap the dataset in a `NamedGraphDataset` for that graph:

```ts
import { DataFactory, Parser, Store } from "n3"
import { NamedGraphDataset } from "@rdfjs/wrapper"
import { OntologyDataset } from "@rdf-link/object/ontology"

const store = new Store()
store.addQuads(new Parser().parse(ontologyTrig))

const version = new NamedGraphDataset(DataFactory.namedNode(versionIri), store, DataFactory)

for (const ontology of new OntologyDataset(version, DataFactory).ontologies) {
    console.log(ontology.title.get("en"), ontology.versionInfo, ontology.deprecated ? [...ontology.replacedBy] : "current")

    for (const property of ontology.properties) {
        console.log(property.value, property.label.get("en"), [...property.domain], [...property.range])
    }
}
```

The terms of an ontology are the nodes other than the ontology itself whose `rdfs:isDefinedBy` is the ontology's IRI. They are sorted by type:

| Member | Types |
| --- | --- |
| `classes` | `owl:Class`, `rdfs:Class` |
| `properties` | `owl:AnnotationProperty`, `owl:DatatypeProperty`, `owl:ObjectProperty`, `owl:OntologyProperty`, `rdf:Property` |
| `individuals` | `owl:NamedIndividual` |
| `shapes` | `sh:NodeShape`, `sh:PropertyShape` |

A term can be in more than one, or in none: `terms` lists them all.


### RDF Link file

| Class | Maps |
| --- | --- |
| `File` | `file:File`, with `file:url` and `file:format` |
| `Format` | `file:Format`, with `file:mediaType` and `file:extension` (as `extensions`) |
| `FileDataset` | a dataset of files (instances of `file:File`, and subjects of `file:url`) and formats |


### RDF Link page

| Class | Maps |
| --- | --- |
| `Page` | `page:Page`, with `rdf:type` (as `types`), `page:url`, `page:content`, `page:version`, `page:dateCreated`, `page:dateIssued`, `page:dateModified`, `page:dateReferenced`, `page:bookmarked`, `page:icon`, `page:image`, `page:imageDescription` (by language tag), `page:tag`, `page:about`, `page:citation`, `page:script`, `page:contribution`, `page:parent`, `page:series`, `page:related`, `page:translation`, `page:priorVersion`, `page:isReplacedBy` (as `replacedBy`), and those of `PageProperties` |
| `PageProperties` | the properties that a page shares with the defaults of a site: `page:title` and `page:description` (each by language tag), `page:author` (as `authors`), `file:format` (as `formats`), `page:language` (as `languageTag`), `page:status`, `page:headingStyle`, `page:template`, `page:outlineMinLevel`, `page:outlineMaxLevel`, `page:published`, `page:inFeed`, `page:inSearch` and `page:inSitemap` |
| `Collection` | `page:Collection`, which is not a page, with `page:title` and `page:description` (each by language tag), `page:memberType` (as `memberTypes`) and `page:member` (as `members`) |
| `PageSeries` | `page:PageSeries`, a `Collection` with `page:page` (as `pages`, in order) |
| `CollectionPage` | `page:CollectionPage`, a `Page` with `page:collection` and `page:pageSize` |
| `FeedPage` | `page:FeedPage`, a `CollectionPage` that can have several `page:collection` (as `collections`) |
| `Link` | `page:Link`, a `Page` that a site refers to |
| `RobotsPage` | `page:RobotsPage`, a `Page` with `page:allowedUserAgent` and `page:disallowedUserAgent` (as `allowedUserAgents` and `disallowedUserAgents`) |
| `PageContribution` | `page:PageContribution`, with `page:author` and `page:description` (by language tag) |
| `PageDate` | A date as it was written, with or without a time: a `Date` with `text` and `hasTime` |
| `Author` | `page:Author`, with `page:authorName` (as `name`), `page:authorBio` (as `bio`, by language tag), `page:authorPicture` (as `picture`), `page:authorLink` (as `links`) and `page:authorOf`, also read from the `page:author` of other things |
| `PageDataset` | a dataset of pages (instances of `page:Page` or its subclasses, subjects of any property whose domain is one of them, such as `page:dateIssued`, and objects of `page:translation`), collections, which include series, series, authors and contributions |

```ts
import { DataFactory, Parser, Store } from "n3"
import { PageDataset } from "@rdf-link/object/page"
import { PAGE } from "@rdf-link/vocabulary"

const store = new Store()
store.addQuads(new Parser({ baseIRI: siteIri }).parse(pagesTurtle))

for (const page of new PageDataset(store, DataFactory).pages) {
    if (page.types.has(PAGE.Article)) {
        console.log(page.url, page.title.get("en"), [...page.authors].map(author => author.name), page.dateIssued)
    }
}
```

The dates of a page are read as a `PageDate`: a `Date` that also has its `text`, as in the data, and `hasTime`, which is `false` for an `xsd:date`. Set one to a `Date` to write an `xsd:dateTime`, or to text, such as `"2026-01-02"`, to write an `xsd:date` without a time. A `PageDate` is written as it was read. Text that is not a date throws a `RangeError`.

`PageDate.as` and `PageDate.from` are mappings for [`@rdfjs/wrapper`](https://www.npmjs.com/package/@rdfjs/wrapper), for the dates of your own classes.


### RDF Link site

| Class | Maps |
| --- | --- |
| `Site` | `site:Site`, with `site:url`, `site:title`, `site:description` and `site:imageDescription` (each by language tag), `site:author` (as `authors`), `site:copyrightNotice`, `site:codeLicense`, `site:repository`, `site:favicon`, `site:touchIcon`, `site:logo`, `site:image`, `site:themeColor`, `site:stylesheet`, `site:headerNavigation`, `site:footerNavigation` and `site:searchFilter` (each in order), `site:page`, `site:pageDefaults`, `site:feed`, `site:notFoundPage`, `site:robots`, `site:asset` (as `assets`) and `site:link` |
| `PageDefaults` | `site:PageDefaults`, with the `PageProperties` that pages take when they don't set them, `site:override` (as `overrides`), and the `sh:targetClass` and `sh:targetNode` (as `targetClasses` and `targetNodes`) that an override is for |
| `SiteDataset` | a dataset of sites (instances of `site:Site`, and subjects of any property whose domain it is, such as `site:url`) and page defaults (instances of `site:PageDefaults`, subjects and objects of `site:override`, and objects of `site:pageDefaults`) |

Pages, collections and authors are those of the [page mapping](#rdf-link-page). Reading a page does not apply the defaults of its site.

```ts
import { DataFactory, Parser, Store } from "n3"
import { SiteDataset } from "@rdf-link/object/site"

const store = new Store()
store.addQuads(new Parser({ baseIRI: siteIri }).parse(siteTurtle))

for (const site of new SiteDataset(store, DataFactory).sites) {
    console.log(site.title.get("en"), site.url)

    for (const link of site.headerNavigation ?? []) {
        console.log(link.title.get("en"), link.url)
    }
}
```


## Vocabulary

The mappings use the term constants of [`@rdf-link/vocabulary`](https://www.npmjs.com/package/@rdf-link/vocabulary), such as `EARL.passed` or `SHT.Validate`. Import them from there to compare or set values.


## Adding a mapping

1. Add the classes in a new folder, `src/<module>/`, with a `mod.ts` that exports them.
1. Export the module from `src/mod.ts`, and add it to `exports` in `package.json`:

   ```json
   "./<module>": {
     "types": "./dist/<module>/mod.d.ts",
     "default": "./dist/<module>/mod.js"
   }
   ```

1. Add any terms it uses that are missing to [`@rdf-link/vocabulary`](https://github.com/rdf-link/vocabulary).
1. Add tests in `test/unit/`.
1. List the module in the [mappings](#mappings) table above, with a section for its classes.


## Development

```sh
npm install
npm test
```

To rebuild `dist` whenever a source file changes, for instance while the package is linked into another with `npm link`:

```sh
npm start
```


## License

This work is licensed under the [MIT license](LICENSE).

`SPDX-License-Identifier: MIT`
