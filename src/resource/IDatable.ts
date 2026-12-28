import type { ResourceDate } from "./ResourceDate.js"

/**
 * Something with dates (`resource:Datable`), such as a page, a file or a link.
 *
 * @see https://ns.rdf.link/resource/Datable
 */
export interface IDatable {
    get dateCreated(): ResourceDate | undefined
    set dateCreated(value: Date | string | undefined)
    get dateIssued(): ResourceDate | undefined
    set dateIssued(value: Date | string | undefined)
    get dateModified(): ResourceDate | undefined
    set dateModified(value: Date | string | undefined)
}
