import { OptionalAs, OptionalFrom, SetFrom, TermAs, TermFrom } from "@rdfjs/wrapper"
import { FILE, PAGE } from "@rdf-link/vocabulary"
import { Format } from "../file/Format.js"
import type { IFile } from "../file/IFile.js"
import { Collection } from "./Collection.js"
import { CollectionPage } from "./CollectionPage.js"

/**
 * A page that lists the latest pages of a site for feed readers (`page:FeedPage`).
 *
 * @see https://ns.rdf.link/page/FeedPage
 */
export class FeedPage extends CollectionPage implements IFile {
    /**
     * The format of its file (`file:format`), such as `file:Xml`.
     */
    get format(): Format | undefined {
        return OptionalFrom.subjectPredicate(this, FILE.format, TermAs.instance(Format))
    }

    set format(value: Format | undefined) {
        OptionalAs.object(this, FILE.format, value, TermFrom.instance)
    }

    /**
     * The collections whose latest pages the feed lists (`page:collection`). Unlike other collection pages, a feed can have several, of which {@link collection} is only one.
     */
    get collections(): Set<Collection> {
        return SetFrom.subjectPredicate(this, PAGE.collection, TermAs.instance(Collection), TermFrom.instance)
    }
}
