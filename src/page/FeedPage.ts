import { SetFrom, TermAs, TermFrom } from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { Collection } from "./Collection.js"
import { CollectionPage } from "./CollectionPage.js"

/**
 * A page that lists the latest pages of a site for feed readers (`page:FeedPage`).
 *
 * @see https://ns.rdf.link/page/FeedPage
 */
export class FeedPage extends CollectionPage {
    /**
     * The collections whose latest pages the feed lists (`page:collection`). Unlike other collection pages, a feed can have several, of which {@link collection} is only one.
     */
    get collections(): Set<Collection> {
        return SetFrom.subjectPredicate(this, PAGE.collection, TermAs.instance(Collection), TermFrom.instance)
    }
}
