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
    TermWrapper,
} from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"

/**
 * The author of a page, contribution or site (`page:Author`).
 *
 * @see https://ns.rdf.link/page/Author
 */
export class Author extends TermWrapper {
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
     * The IRI of the profile picture of the author (`page:authorPicture`).
     */
    get picture(): string | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.authorPicture, NamedNodeAs.string)
    }

    set picture(value: string | undefined) {
        OptionalAs.object(this, PAGE.authorPicture, value, NamedNodeFrom.string)
    }

    /**
     * The IRIs of pages or identifiers elsewhere that identify the author (`page:authorLink`), such as an ORCID.
     */
    get links(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.authorLink, NamedNodeAs.string, NamedNodeFrom.string)
    }
}
