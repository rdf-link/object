import { NamedNodeAs, NamedNodeFrom, SetFrom } from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { Page } from "./Page.js"

/**
 * A page that lists every member of a class (`page:Collection`), such as every article of a site.
 *
 * @see https://ns.rdf.link/page/Collection
 */
export class Collection extends Page {
    /**
     * The IRIs of the classes whose members the collection lists (`page:memberType`), such as `page:Article`.
     */
    get memberTypes(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.memberType, NamedNodeAs.string, NamedNodeFrom.string)
    }
}
