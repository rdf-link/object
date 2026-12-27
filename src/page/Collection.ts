import {
    LiteralAs,
    LiteralFrom,
    Mapping,
    NamedNodeAs,
    NamedNodeFrom,
    SetFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"

/**
 * A set of things that pages can show (`page:Collection`), such as every article of a site. It is not a page: see `CollectionPage`.
 *
 * @see https://ns.rdf.link/page/Collection
 */
export class Collection extends TermWrapper {
    /**
     * The titles of the collection (`page:title`), by language tag, such as `en`.
     */
    get title(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.title, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The descriptions of the collection (`page:description`), by language tag, such as `en`.
     */
    get description(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.description, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The IRIs of the classes whose members the collection has (`page:memberType`), such as `page:Article`.
     */
    get memberTypes(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.memberType, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * What is in the collection (`page:member`), in no order: pages, authors or anything else. Those of a series are in its `pages` instead, in order.
     */
    get members(): Set<TermWrapper> {
        return SetFrom.subjectPredicate(this, PAGE.member, TermAs.instance(TermWrapper), TermFrom.instance)
    }
}
