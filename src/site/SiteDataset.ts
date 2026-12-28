import { DatasetWrapper } from "@rdfjs/wrapper"
import { SITE } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { Site } from "./Site.js"

/**
 * The properties whose domain is `site:Site`.
 */
const siteProperties = [
    SITE.asset,
    SITE.author,
    SITE.codeLicense,
    SITE.copyrightNotice,
    SITE.favicon,
    SITE.feed,
    SITE.footerNavigation,
    SITE.headerNavigation,
    SITE.image,
    SITE.imageDescription,
    SITE.logo,
    SITE.notFoundPage,
    SITE.page,
    SITE.namespacePrefix,
    SITE.namespaceUri,
    SITE.reference,
    SITE.robots,
    SITE.script,
    SITE.searchFilter,
    SITE.stylesheet,
    SITE.themeColor,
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
}
