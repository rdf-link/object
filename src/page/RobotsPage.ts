import { LiteralAs, LiteralFrom, SetFrom } from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { Page } from "./Page.js"

/**
 * A page that tells crawlers whether they may visit a site, such as `robots.txt` (`page:RobotsPage`).
 *
 * @see https://ns.rdf.link/page/RobotsPage
 */
export class RobotsPage extends Page {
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
