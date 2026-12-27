import { DatasetWrapper } from "@rdfjs/wrapper"
import { PAGE } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { Author } from "./Author.js"
import { Collection } from "./Collection.js"
import { Page } from "./Page.js"
import { PageContribution } from "./PageContribution.js"
import { PageSeries } from "./PageSeries.js"

/**
 * `page:Page` and its subclasses.
 */
const pageTypes = [PAGE.Page, PAGE.Article, PAGE.CollectionPage, PAGE.Documentation, PAGE.FeedPage, PAGE.Link, PAGE.RobotsPage]

/**
 * The properties whose domain is `page:Page` or one of its subclasses.
 */
const pageProperties = [
    PAGE.about,
    PAGE.allowedUserAgent,
    PAGE.bookmarked,
    PAGE.citation,
    PAGE.collection,
    PAGE.content,
    PAGE.contribution,
    PAGE.dateCreated,
    PAGE.dateIssued,
    PAGE.dateModified,
    PAGE.dateReferenced,
    PAGE.disallowedUserAgent,
    PAGE.icon,
    PAGE.image,
    PAGE.imageDescription,
    PAGE.isReplacedBy,
    PAGE.pageSize,
    PAGE.parent,
    PAGE.priorVersion,
    PAGE.related,
    PAGE.script,
    PAGE.series,
    PAGE.tag,
    PAGE.translation,
    PAGE.version,
]

/**
 * A dataset that holds pages described with RDF Link terms.
 *
 * @see https://ns.rdf.link/page/
 */
export class PageDataset extends DatasetWrapper {
    /**
     * The pages in the dataset: instances of `page:Page` or one of its subclasses, such as `page:Article`, subjects of any property whose domain is one of them, such as `page:dateIssued`, and objects of `page:translation`.
     *
     * Properties without a domain, such as `page:title` or `page:url`, are not enough to find a page, as collections, contributions and the defaults of a site can have them too.
     */
    get pages(): Iterable<Page> {
        return distinct([
            ...pageTypes.map(type => this.instancesOf(type, Page)),
            ...pageProperties.map(property => this.subjectsOf(property, Page)),
            this.objectsOf(PAGE.translation, Page),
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
     * The contributions in the dataset: instances of `page:PageContribution`, and objects of `page:contribution`.
     */
    get contributions(): Iterable<PageContribution> {
        return distinct([
            this.instancesOf(PAGE.PageContribution, PageContribution),
            this.objectsOf(PAGE.contribution, PageContribution),
        ])
    }
}
