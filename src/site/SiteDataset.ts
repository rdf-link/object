import { DatasetWrapper } from "@rdfjs/wrapper"
import { SITE } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { siteLink } from "../internal/siteLink.js"
import { Defaults } from "./Defaults.js"
import { Site } from "./Site.js"

/**
 * The properties whose domain is `site:Site`.
 */
const siteProperties = [
    SITE.author,
    SITE.codeLicense,
    SITE.copyrightNotice,
    SITE.defaults,
    SITE.description,
    SITE.disallowedUserAgent,
    SITE.favicon,
    SITE.feed,
    SITE.footerNavigation,
    SITE.headerNavigation,
    SITE.image,
    SITE.imageDescription,
    siteLink,
    SITE.logo,
    SITE.notFoundPage,
    SITE.page,
    SITE.repository,
    SITE.robots,
    SITE.searchFilter,
    SITE.stylesheet,
    SITE.themeColor,
    SITE.title,
    SITE.touchIcon,
    SITE.url,
]

/**
 * A dataset that holds one or more websites described with RDF Link terms.
 *
 * To list every page or author in the dataset, wrap it in a `PageDataset`.
 *
 * @see https://ns.rdf.link/site/
 */
export class SiteDataset extends DatasetWrapper {
    /**
     * The sites in the dataset: instances of `site:Site`, and subjects of any property whose domain it is, such as `site:url`.
     */
    get sites(): Iterable<Site> {
        return distinct([
            this.instancesOf(SITE.Site, Site),
            ...siteProperties.map(property => this.subjectsOf(property, Site)),
        ])
    }

    /**
     * The defaults in the dataset: instances of `site:Defaults`, subjects of `site:pageType` and objects of `site:defaults`.
     */
    get defaults(): Iterable<Defaults> {
        return distinct([
            this.instancesOf(SITE.Defaults, Defaults),
            this.subjectsOf(SITE.pageType, Defaults),
            this.objectsOf(SITE.defaults, Defaults),
        ])
    }
}
