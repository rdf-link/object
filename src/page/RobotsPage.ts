import { LiteralAs, LiteralFrom, OptionalAs, OptionalFrom, SetFrom, TermAs, TermFrom } from "@rdfjs/wrapper"
import { FILE, PAGE } from "@rdf-link/vocabulary"
import { Format } from "../file/Format.js"
import type { IFile } from "../file/IFile.js"
import { Page } from "./Page.js"

/**
 * A page that tells crawlers whether they may visit a site, such as `robots.txt` (`page:RobotsPage`).
 *
 * @see https://ns.rdf.link/page/RobotsPage
 */
export class RobotsPage extends Page implements IFile {
    /**
     * The format of its file (`file:format`), such as `file:Text`.
     */
    get format(): Format | undefined {
        return OptionalFrom.subjectPredicate(this, FILE.format, TermAs.instance(Format))
    }

    set format(value: Format | undefined) {
        OptionalAs.object(this, FILE.format, value, TermFrom.instance)
    }

    /**
     * The names of the crawlers that the site lets visit it (`page:allowedUserAgent`), such as `Googlebot`, or `*` for any.
     */
    get allowedUserAgents(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.allowedUserAgent, LiteralAs.string, LiteralFrom.string)
    }

    /**
     * The names of the crawlers that the site asks not to visit it (`page:disallowedUserAgent`), such as `GPTBot`.
     */
    get disallowedUserAgents(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.disallowedUserAgent, LiteralAs.string, LiteralFrom.string)
    }
}
