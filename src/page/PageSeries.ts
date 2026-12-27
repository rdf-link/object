import { OptionalFrom, TermAs, TermFrom } from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { setList } from "../internal/list.js"
import { Collection } from "./Collection.js"
import { Page } from "./Page.js"

/**
 * A collection of pages to read in order (`page:PageSeries`).
 *
 * @see https://ns.rdf.link/page/PageSeries
 */
export class PageSeries extends Collection {
    /**
     * The pages of the series, from first to last (`page:page`), or `undefined` if it has no list of pages.
     */
    get pages(): Page[] | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.page, TermAs.list(this, PAGE.page, TermAs.instance(Page), TermFrom.instance))
    }

    set pages(value: Page[] | undefined) {
        setList(this, PAGE.page, value, TermAs.instance(Page), TermFrom.instance)
    }
}
