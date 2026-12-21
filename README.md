# RDF Link object

RDF mapping classes, built on [`@rdfjs/wrapper`](https://www.npmjs.com/package/@rdfjs/wrapper).

Each mapping is a module that can be imported on its own, or from the package root.


## Mappings

| Module | Maps |
| --- | --- |
| [`@rdf-link/object/manifest`](#shacl-test-manifest) | [SHACL test suite manifests](https://w3c.github.io/data-shapes/data-shapes-test-suite/#test-cases-format-and-process), for [SHACL 1.0](https://github.com/w3c/data-shapes/tree/gh-pages/data-shapes-test-suite) and [SHACL 1.2](https://github.com/w3c/data-shapes/tree/gh-pages/shacl12-test-suite) |
| [`@rdf-link/object/earl`](#earl-implementation-report) | [EARL](https://www.w3.org/TR/EARL10-Schema/) implementation reports, such as [SHACL implementation reports](https://w3c.github.io/data-shapes/data-shapes-test-suite/#implementation-reports) |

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
import { EARL } from "@rdf-link/object/vocabulary"

const store = new Store()
store.addQuads(new Parser({ baseIRI: reportIri }).parse(reportTurtle))

for (const assertion of new EarlDataset(store, DataFactory).assertions) {
    if (assertion.result.outcome !== EARL.passed) {
        console.log(assertion.testSubject.name, assertion.test, assertion.result.outcome)
    }
}
```


## Vocabulary

The constants for the terms that the mappings use are exported from `@rdf-link/object/vocabulary`:

| Constant | Namespace |
| --- | --- |
| `DCT` | `http://purl.org/dc/terms/` |
| `DOAP` | `http://usefulinc.com/ns/doap#` |
| `EARL` | `http://www.w3.org/ns/earl#` |
| `FOAF` | `http://xmlns.com/foaf/0.1/` |
| `MF` | `http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#` |
| `RDF` | `http://www.w3.org/1999/02/22-rdf-syntax-ns#` |
| `RDFS` | `http://www.w3.org/2000/01/rdf-schema#` |
| `SH` | `http://www.w3.org/ns/shacl#` |
| `SHT` | `http://www.w3.org/ns/shacl-test#` |
| `SRLT` | `http://www.w3.org/ns/sparql-rl-tests#` |


## Adding a mapping

1. Add the classes in a new folder, `src/<module>/`, with a `mod.ts` that exports them.
1. Export the module from `src/mod.ts`, and add it to `exports` in `package.json`:

   ```json
   "./<module>": {
     "types": "./dist/<module>/mod.d.ts",
     "default": "./dist/<module>/mod.js"
   }
   ```

1. Add the terms it uses to `src/vocabulary/`.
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
