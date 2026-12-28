import { LiteralAs, LiteralFrom, OptionalAs, OptionalFrom, TermAs, TermFrom } from "@rdfjs/wrapper"
import { FILE, RESOURCE } from "@rdf-link/vocabulary"
import { Datable } from "../resource/Datable.js"
import { Format } from "./Format.js"
import type { IFile } from "./IFile.js"

/**
 * A file at a fixed address, in a single format (`file:File`), such as an image.
 *
 * @see https://ns.rdf.link/file/File
 */
export class File extends Datable implements IFile {
    /**
     * The address of the file (`resource:url`), an `xsd:anyURI`, in full or as a path on its site, such as `/img/photo.jpg`.
     */
    get url(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.url, LiteralAs.string)
    }

    set url(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.url, value, LiteralFrom.anyUriString)
    }

    /**
     * Whether the file is published at its address (`resource:published`). One that does not say is.
     */
    get published(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.published, LiteralAs.boolean)
    }

    set published(value: boolean | undefined) {
        OptionalAs.object(this, RESOURCE.published, value, LiteralFrom.boolean)
    }

    /**
     * The format of the file (`file:format`), such as `file:Jpeg`.
     */
    get format(): Format | undefined {
        return OptionalFrom.subjectPredicate(this, FILE.format, TermAs.instance(Format))
    }

    set format(value: Format | undefined) {
        OptionalAs.object(this, FILE.format, value, TermFrom.instance)
    }

    /**
     * What identifies it on its site (`resource:identifier`), such as `lorem`.
     */
    get identifier(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.identifier, LiteralAs.string)
    }

    set identifier(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.identifier, value, LiteralFrom.string)
    }
}
