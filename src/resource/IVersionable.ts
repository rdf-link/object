import type { Referenceable } from "./Referenceable.js"

/**
 * Something with versions (`resource:Versionable`), such as a page. Each version has an identifier of its own, such as `https://example.org/guide/1.1`, and is one of what keeps the same identifier from one version to the next, such as `https://example.org/guide`.
 *
 * @see https://ns.rdf.link/resource/Versionable
 */
export interface IVersionable {
    /** What the version is called, such as `1.1`: that of the current one, for something with versions. */
    versionNumber: string | undefined
    /** Its versions, in no order. */
    readonly versions: Set<IVersionable>
    /** Its versions, from the current one to the first, or `undefined` if it has no such list. */
    versionHistory: IVersionable[] | undefined
    /** What it is a version of. */
    versionOf: IVersionable | undefined
    /** What describes the changes from one version to the next. */
    changelog: Referenceable | undefined
    /** The address of the Git repository that has its source, and the history of its versions. */
    gitSourceControlUri: string | undefined
    /** The versions before it, when it is itself a version. */
    readonly priorVersions: Set<IVersionable>
    /** What replaces it. */
    readonly replacedBy: Set<IVersionable>
}
