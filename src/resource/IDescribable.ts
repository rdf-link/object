import type { ILangString } from "@rdfjs/wrapper"

/**
 * Something with a title, a description and tags (`resource:Describable`), such as a page, a collection or a site.
 *
 * @see https://ns.rdf.link/resource/Describable
 */
export interface IDescribable {
    /** Its titles, by language tag, such as `en`. */
    readonly title: Map<string, string>
    /** Its descriptions, by language tag, such as `en`. */
    readonly description: Map<string, string>
    /** The words or phrases for its subjects, each with its language tag. */
    readonly tags: Set<ILangString>
}
