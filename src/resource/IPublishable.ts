/**
 * Something that can be published at an address (`resource:Publishable`), such as a page or a file.
 *
 * @see https://ns.rdf.link/resource/Publishable
 */
export interface IPublishable {
    /** Its address, in full or as a path on its site, such as `/about`. */
    url: string | undefined
    /** Whether it is published there. What does not say is. */
    published: boolean | undefined
}
