import type { Quad, Quad_Object, Quad_Predicate, Quad_Subject, Term } from "@rdfjs/types"
import {
    LiteralAs,
    LiteralFrom,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    RequiredFrom,
    SetFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { MF, RDF, RDFS, SHACL, SHT } from "@rdf-link/vocabulary"
import { isList, listItems } from "../internal/list.js"
import { Action } from "./Action.js"
import { ValidationReport } from "./ValidationReport.js"

/**
 * A test in a manifest, such as an `sht:Validate` test.
 *
 * Its action (`mf:action`) says what to evaluate. Its result (`mf:result`) takes one of these forms:
 * - `sht:Failure`, when evaluation is expected to fail: see {@link expectsFailure};
 * - the expected validation report of an `sht:Validate` test: see {@link report};
 * - a list of the expected output nodes of an `sht:EvalNodeExpr` or `sht:EvalOrder` test: see {@link resultNodes};
 * - a list of the expected inferred triples of an `sht:Infer` test, each a list of subject, predicate and object: see {@link resultTriples};
 * - the IRI of a document that holds the expected triples of an `sht:Infer` test or a SPARQL-RL `srlt:RulesEvalTest`: see {@link resultDocument}.
 *
 * @see https://w3c.github.io/data-shapes/data-shapes-test-suite/#test-cases-format-and-process
 * @see https://github.com/w3c/data-shapes/tree/gh-pages/shacl12-test-suite
 * @see https://github.com/w3c/data-shapes/tree/gh-pages/shacl12-test-suite/tests/sparql-rl
 */
export class ManifestEntry extends TermWrapper {
    /**
     * The IRIs of the types of this test (`rdf:type`), such as `sht:Validate`.
     */
    get types(): Set<string> {
        return SetFrom.subjectPredicate(this, RDF.type, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * Whether this test is a validation test (`sht:Validate`).
     */
    get isValidate(): boolean {
        return this.types.has(SHT.Validate)
    }

    get name(): string | undefined {
        return OptionalFrom.subjectPredicate(this, MF.name, LiteralAs.string)
    }

    set name(value: string | undefined) {
        OptionalAs.object(this, MF.name, value, LiteralFrom.string)
    }

    get label(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RDFS.label, LiteralAs.string)
    }

    set label(value: string | undefined) {
        OptionalAs.object(this, RDFS.label, value, LiteralFrom.string)
    }

    get comment(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RDFS.comment, LiteralAs.string)
    }

    set comment(value: string | undefined) {
        OptionalAs.object(this, RDFS.comment, value, LiteralFrom.string)
    }

    /**
     * The IRIs of related resources (`rdfs:seeAlso`), such as the section of a specification that this test covers.
     */
    get seeAlso(): Set<string> {
        return SetFrom.subjectPredicate(this, RDFS.seeAlso, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRI of the status of this test (`mf:status`), such as `sht:approved` or `sht:proposed`.
     */
    get status(): string | undefined {
        return OptionalFrom.subjectPredicate(this, MF.status, NamedNodeAs.string)
    }

    set status(value: string | undefined) {
        OptionalAs.object(this, MF.status, value, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the conformance criteria this test covers (`mf:requires`), such as `sht:Core` or `sht:NodeExpr` (SHACL 1.2).
     */
    get requires(): Set<string> {
        return SetFrom.subjectPredicate(this, MF.requires, NamedNodeAs.string, NamedNodeFrom.string)
    }

    get action(): Action {
        return RequiredFrom.subjectPredicate(this, MF.action, TermAs.instance(Action))
    }

    /**
     * Whether evaluation is expected to fail (`mf:result sht:Failure`), for instance because the shapes graph is ill-formed.
     */
    get expectsFailure(): boolean {
        const result = this.resultTerm

        return result?.termType === "NamedNode" && result.value === SHT.Failure
    }

    /**
     * The expected validation report (`mf:result`), or `undefined` if the result is not a validation report.
     *
     * A validation report is a node that is an `sh:ValidationReport` or has a value for `sh:conforms`.
     */
    get report(): ValidationReport | undefined {
        const result = this.resultTerm

        if (result === undefined || isList(result, this)) {
            return
        }

        const isReport =
            this.dataset.match(result as Quad_Subject, this.factory.namedNode(RDF.type), this.factory.namedNode(SHACL.ValidationReport)).size > 0 ||
            this.dataset.match(result as Quad_Subject, this.factory.namedNode(SHACL.conforms)).size > 0

        return isReport ? new ValidationReport(result, this.dataset, this.factory) : undefined
    }

    /**
     * The expected output nodes, in order (`mf:result` as a list), or `undefined` if the result is not a list.
     *
     * An empty list (`rdf:nil`) means no output.
     */
    get resultNodes(): Term[] | undefined {
        const result = this.resultTerm

        if (result === undefined || !isList(result, this)) {
            return
        }

        return OptionalFrom.subjectPredicate(this, MF.result, TermAs.list(this, MF.result, TermAs.term, TermFrom.itself))
    }

    /**
     * The expected inferred triples of an `sht:Infer` test (`mf:result` as a list of lists of subject, predicate and object), or `undefined` if the result is not a list.
     *
     * @throws {@link !TypeError TypeError} If a member of the list is not a list of three nodes.
     */
    get resultTriples(): Quad[] | undefined {
        return this.resultNodes?.map(node => {
            const terms = listItems(node, this)

            if (terms.length !== 3) {
                throw new TypeError(`Expected a list of subject, predicate and object, but the list has ${terms.length} members`)
            }

            const [subject, predicate, object] = terms

            return this.factory.quad(subject as Quad_Subject, predicate as Quad_Predicate, object as Quad_Object)
        })
    }

    /**
     * The IRI of the document that holds the expected triples (`mf:result` as an IRI other than `sht:Failure`), as in `sht:Infer` tests and SPARQL-RL `srlt:RulesEvalTest` tests, or `undefined` if the result is not such an IRI.
     */
    get resultDocument(): string | undefined {
        const result = this.resultTerm

        if (result?.termType !== "NamedNode" || result.value === SHT.Failure || result.value === RDF.nil) {
            return
        }

        return result.value
    }

    private get resultTerm(): Term | undefined {
        return OptionalFrom.subjectPredicate(this, MF.result, TermAs.term)
    }
}
