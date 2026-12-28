import type { Quad_Object, Quad_Subject } from "@rdfjs/types"
import {
    LiteralAs,
    LiteralFrom,
    Mapping,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    RequiredAs,
    RequiredFrom,
    SetFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { File } from "../file/File.js"
import { distinct } from "../internal/distinct.js"
import { Identifiable } from "../resource/Identifiable.js"

/**
 * The author of a page, contribution or site (`page:Author`).
 *
 * @see https://ns.rdf.link/page/Author
 */
export class Author extends Identifiable {
    /**
     * The name of the author (`page:authorName`).
     */
    get name(): string {
        return RequiredFrom.subjectPredicate(this, PAGE.authorName, LiteralAs.string)
    }

    set name(value: string) {
        RequiredAs.object(this, PAGE.authorName, value, LiteralFrom.string)
    }

    /**
     * The short biographies of the author (`page:authorBio`), by language tag, such as `en`.
     */
    get bio(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.authorBio, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The profile picture of the author (`page:authorPicture`).
     */
    get picture(): File | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.authorPicture, TermAs.instance(File))
    }

    set picture(value: File | undefined) {
        OptionalAs.object(this, PAGE.authorPicture, value, TermFrom.instance)
    }

    /**
     * The IRIs of pages or identifiers elsewhere that identify the author (`page:authorLink`), such as an ORCID.
     */
    get links(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.authorLink, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * What the author is the author of, such as pages and contributions to them: the subjects of `page:author`, and the values of its inverse, `page:authorOf`.
     */
    get authorOf(): Iterable<TermWrapper> {
        const { dataset, factory } = this
        const wrap = (node: Quad_Subject | Quad_Object) => new TermWrapper(node, dataset, factory)

        return distinct([
            [...dataset.match(undefined, factory.namedNode(PAGE.author), this as Quad_Object)].map(quad => wrap(quad.subject)),
            [...dataset.match(this as Quad_Subject, factory.namedNode(PAGE.authorOf))].map(quad => wrap(quad.object)),
        ])
    }
}
