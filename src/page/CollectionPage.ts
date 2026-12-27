import { LiteralAs, OptionalAs, OptionalFrom, TermAs, TermFrom } from "@rdfjs/wrapper"
import { PAGE, XSD } from "@rdf-link/vocabulary"
import { Collection } from "./Collection.js"
import { Page } from "./Page.js"

/**
 * A page that shows the members of a collection (`page:CollectionPage`).
 *
 * @see https://ns.rdf.link/page/CollectionPage
 */
export class CollectionPage extends Page {
    /**
     * The collection whose members the page shows (`page:collection`), which can be a series.
     */
    get collection(): Collection | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.collection, TermAs.instance(Collection))
    }

    set collection(value: Collection | undefined) {
        OptionalAs.object(this, PAGE.collection, value, TermFrom.instance)
    }

    /**
     * The number of members that the page shows at a time (`page:pageSize`), such as 20, written as an `xsd:positiveInteger`.
     */
    get pageSize(): number | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.pageSize, LiteralAs.number)
    }

    set pageSize(value: number | undefined) {
        OptionalAs.object(this, PAGE.pageSize, value, (size, factory) => factory.literal(String(size), factory.namedNode(XSD.positiveInteger)))
    }
}
