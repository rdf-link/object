import {
    LiteralAs,
    LiteralFrom,
    Mapping,
    OptionalFrom,
    TermAs,
    TermFrom,
    TermWrapper,
} from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { setList } from "../internal/list.js"
import { Page } from "./Page.js"

/**
 * A series of pages to read in order (`page:PageSeries`).
 *
 * @see https://ns.rdf.link/page/PageSeries
 */
export class PageSeries extends TermWrapper {
    /**
     * The titles of the series (`page:title`), by language tag, such as `en`.
     */
    get title(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.title, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The descriptions of the series (`page:description`), by language tag, such as `en`.
     */
    get description(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.description, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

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
