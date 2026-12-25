import {
    LiteralAs,
    LiteralFrom,
    Mapping,
    RequiredAs,
    RequiredFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { Author } from "./Author.js"

/**
 * What someone other than its author did for a page (`page:PageContribution`), such as reviewing it.
 *
 * @see https://ns.rdf.link/page/PageContribution
 */
export class PageContribution extends TermWrapper {
    /**
     * Who made the contribution (`page:author`).
     */
    get author(): Author {
        return RequiredFrom.subjectPredicate(this, PAGE.author, TermAs.instance(Author))
    }

    set author(value: Author) {
        RequiredAs.object(this, PAGE.author, value, TermFrom.instance)
    }

    /**
     * The descriptions of the contribution (`page:description`), by language tag, such as `en`.
     */
    get description(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.description, LiteralAs.langTuple, LiteralFrom.langTuple)
    }
}
