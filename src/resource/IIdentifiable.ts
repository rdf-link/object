/**
 * Something with an identifier of its own on its site (`resource:Identifiable`), such as a page, a file or an author.
 *
 * @see https://ns.rdf.link/resource/Identifiable
 */
export interface IIdentifiable {
    /** What identifies it on its site, such as `lorem`. */
    identifier: string | undefined
}
