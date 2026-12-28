import { DatasetWrapper } from "@rdfjs/wrapper"
import { PAGE, RESOURCE } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { ExternalReference } from "../resource/ExternalReference.js"
import { InternalReference } from "../resource/InternalReference.js"
import { Reference } from "../resource/Reference.js"
import { Author } from "./Author.js"
import { Collection } from "./Collection.js"
import { Page } from "./Page.js"
import { PageContribution } from "./PageContribution.js"
import { PageSeries } from "./PageSeries.js"

/**
 * `page:Page` and its subclasses.
 */
const pageTypes = [PAGE.Page, PAGE.Article, PAGE.CollectionPage, PAGE.Documentation, PAGE.FeedPage, PAGE.RobotsPage]

/**
 * The properties whose domain is `page:Page` or one of its subclasses.
 */
const pageProperties = [
    PAGE.about,
    PAGE.allowedUserAgent,
    PAGE.bookmarked,
    PAGE.breadcrumb,
    PAGE.citation,
    PAGE.collection,
    PAGE.content,
    PAGE.contribution,
    PAGE.disallowedUserAgent,
    PAGE.headingStyle,
    PAGE.image,
    PAGE.imageDescription,
    PAGE.inFeed,
    PAGE.inSearch,
    PAGE.inSitemap,
    PAGE.outlineMaxLevel,
    PAGE.outlineMinLevel,
    PAGE.pageSize,
    PAGE.related,
    PAGE.script,
    PAGE.series,
    PAGE.status,
    PAGE.template,
]

/**
 * A dataset that holds pages described with RDF Link terms.
 *
 * @see https://ns.rdf.link/page/
 */
export class PageDataset extends DatasetWrapper {
    /**
     * The pages in the dataset: instances of `page:Page` or one of its subclasses, such as `page:Article`, and subjects of any property whose domain is one of them, such as `page:content`.
     *
     * Other properties, such as `resource:title` or `resource:url`, are not enough to find a page, as other things can have them too.
     */
    get pages(): Iterable<Page> {
        return distinct([
            ...pageTypes.map(type => this.instancesOf(type, Page)),
            ...pageProperties.map(property => this.subjectsOf(property, Page)),
        ])
    }

    /**
     * The collections in the dataset: the series, instances of `page:Collection`, subjects of `page:member` and `page:memberType`, and objects of `page:collection`.
     */
    get collections(): Iterable<Collection> {
        return distinct([
            this.series,
            this.instancesOf(PAGE.Collection, Collection),
            this.subjectsOf(PAGE.member, Collection),
            this.subjectsOf(PAGE.memberType, Collection),
            this.objectsOf(PAGE.collection, Collection),
        ])
    }

    /**
     * The series in the dataset: instances of `page:PageSeries`, subjects of `page:page` and objects of `page:series`.
     */
    get series(): Iterable<PageSeries> {
        return distinct([
            this.instancesOf(PAGE.PageSeries, PageSeries),
            this.subjectsOf(PAGE.page, PageSeries),
            this.objectsOf(PAGE.series, PageSeries),
        ])
    }

    /**
     * The authors in the dataset: instances of `page:Author`, subjects of `page:authorName`, `page:authorBio`, `page:authorLink`, `page:authorOf` or `page:authorPicture`, and objects of `page:author`.
     */
    get authors(): Iterable<Author> {
        return distinct([
            this.instancesOf(PAGE.Author, Author),
            this.subjectsOf(PAGE.authorName, Author),
            this.subjectsOf(PAGE.authorBio, Author),
            this.subjectsOf(PAGE.authorLink, Author),
            this.subjectsOf(PAGE.authorOf, Author),
            this.subjectsOf(PAGE.authorPicture, Author),
            this.objectsOf(PAGE.author, Author),
        ])
    }

    /**
     * The references in the dataset, internal and external: instances of `resource:Reference` or either of its subclasses, and subjects of `resource:target`.
     */
    get references(): Iterable<Reference> {
        return distinct([
            this.instancesOf(RESOURCE.InternalReference, InternalReference),
            this.instancesOf(RESOURCE.ExternalReference, ExternalReference),
            this.instancesOf(RESOURCE.Reference, Reference),
            this.subjectsOf(RESOURCE.target, Reference),
        ])
    }

    /**
     * The contributions in the dataset: instances of `page:PageContribution`, and objects of `page:contribution`.
     */
    get contributions(): Iterable<PageContribution> {
        return distinct([
            this.instancesOf(PAGE.PageContribution, PageContribution),
            this.objectsOf(PAGE.contribution, PageContribution),
        ])
    }
}
