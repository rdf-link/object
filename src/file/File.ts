import { LiteralAs, LiteralFrom, OptionalAs, OptionalFrom, TermAs, TermFrom, TermWrapper } from "@rdfjs/wrapper"
import { FILE } from "@rdf-link/vocabulary"
import { Format } from "./Format.js"

/**
 * A file at a fixed address, in a single format (`file:File`), such as an image.
 *
 * @see https://ns.rdf.link/file/File
 */
export class File extends TermWrapper {
    /**
     * The address of the file (`file:url`), an `xsd:anyURI`, in full or as a path on its site, such as `/img/photo.jpg`.
     */
    get url(): string | undefined {
        return OptionalFrom.subjectPredicate(this, FILE.url, LiteralAs.string)
    }

    set url(value: string | undefined) {
        OptionalAs.object(this, FILE.url, value, LiteralFrom.anyUriString)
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
}
