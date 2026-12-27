import { LiteralAs, LiteralFrom, RequiredAs, RequiredFrom, SetFrom, TermWrapper } from "@rdfjs/wrapper"
import { FILE } from "@rdf-link/vocabulary"

/**
 * A format in which pages and files are available (`file:Format`), such as `file:Turtle`.
 *
 * The file ontology describes its own formats, so their properties are only there in a dataset that has it.
 *
 * @see https://ns.rdf.link/file/Format
 */
export class Format extends TermWrapper {
    /**
     * The media type of the format (`file:mediaType`), such as `text/turtle`.
     */
    get mediaType(): string {
        return RequiredFrom.subjectPredicate(this, FILE.mediaType, LiteralAs.string)
    }

    set mediaType(value: string) {
        RequiredAs.object(this, FILE.mediaType, value, LiteralFrom.string)
    }

    /**
     * What the names of files in the format end with (`file:extension`), without the dot, such as `ttl`.
     */
    get extensions(): Set<string> {
        return SetFrom.subjectPredicate(this, FILE.extension, LiteralAs.string, LiteralFrom.string)
    }
}
