import type { IDatable } from "../resource/IDatable.js"
import type { IIdentifiable } from "../resource/IIdentifiable.js"
import type { IPublishable } from "../resource/IPublishable.js"
import type { Format } from "./Format.js"

/**
 * A file at a fixed address, in a single format (`file:File`). A page that is also one, such as a feed, implements it.
 *
 * @see https://ns.rdf.link/file/File
 */
export interface IFile extends IPublishable, IDatable, IIdentifiable {
    /** Its format, such as `file:Jpeg`. */
    format: Format | undefined
}
