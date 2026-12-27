import { DatasetWrapper } from "@rdfjs/wrapper"
import { SITE } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { PageDefaults } from "./PageDefaults.js"
import { Site } from "./Site.js"

/**
 * The properties whose domain is `site:Site`.
 */
const siteProperties = [
    SITE.asset,
    SITE.author,
    SITE.codeLicense,
    SITE.copyrightNotice,
    SITE.description,
    SITE.favicon,
    SITE.feed,
    SITE.footerNavigation,
    SITE.headerNavigation,
    SITE.image,
    SITE.imageDescription,
    SITE.link,
    SITE.logo,
    SITE.notFoundPage,
    SITE.page,
    SITE.pageDefaults,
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
     * The defaults of pages in the dataset, with their overrides: instances of `site:PageDefaults`, subjects and objects of `site:override`, and objects of `site:pageDefaults`.
     */
    get pageDefaults(): Iterable<PageDefaults> {
        return distinct([
            this.instancesOf(SITE.PageDefaults, PageDefaults),
            this.subjectsOf(SITE.override, PageDefaults),
            this.objectsOf(SITE.override, PageDefaults),
            this.objectsOf(SITE.pageDefaults, PageDefaults),
        ])
    }
}
