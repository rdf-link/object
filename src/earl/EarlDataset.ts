import { DatasetWrapper } from "@rdfjs/wrapper"
import { DOAP, EARL } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { Assertion } from "./Assertion.js"
import { TestSubject } from "./TestSubject.js"

/**
 * A dataset that holds one or more EARL reports, such as SHACL implementation reports.
 *
 * @see https://w3c.github.io/data-shapes/data-shapes-test-suite/#implementation-reports
 */
export class EarlDataset extends DatasetWrapper {
    /**
     * The assertions in the dataset: instances of `earl:Assertion`, and subjects of `earl:test` or `earl:result`.
     */
    get assertions(): Iterable<Assertion> {
        return distinct([
            this.instancesOf(EARL.Assertion, Assertion),
            this.subjectsOf(EARL.test, Assertion),
            this.subjectsOf(EARL.result, Assertion),
        ])
    }

    /**
     * The test subjects in the dataset: instances of `earl:TestSubject`, `earl:Software` or `doap:Project`, and objects of `earl:subject`.
     */
    get testSubjects(): Iterable<TestSubject> {
        return distinct([
            this.instancesOf(EARL.TestSubject, TestSubject),
            this.instancesOf(EARL.Software, TestSubject),
            this.instancesOf(DOAP.Project, TestSubject),
            this.objectsOf(EARL.subject, TestSubject),
        ])
    }
}
