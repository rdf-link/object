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
const pageTypes = [PAGE.Page, PAGE.Article, PAGE.Collection, PAGE.Documentation]

/**
 * The properties whose domain is `page:Page` or `page:Collection`.
 */
const pageProperties = [
    PAGE.about,
    PAGE.bookmarked,
    PAGE.citation,
    PAGE.contribution,
    PAGE.dateCreated,
    PAGE.dateIssued,
    PAGE.dateModified,
    PAGE.dateReferenced,
    PAGE.icon,
    PAGE.image,
    PAGE.imageDescription,
    PAGE.isReplacedBy,
    PAGE.memberType,
    PAGE.parent,
    PAGE.priorVersion,
    PAGE.related,
    PAGE.script,
    PAGE.series,
    PAGE.tag,
    PAGE.translation,
    PAGE.url,
    PAGE.version,
]

/**
 * A dataset that holds pages described with RDF Link terms.
 *
 * @see https://ns.rdf.link/page/
 */
export class PageDataset extends DatasetWrapper {
    /**
     * The pages in the dataset: instances of `page:Page`, `page:Article`, `page:Collection` or `page:Documentation`, subjects of any property whose domain is one of them, such as `page:url`, and objects of `page:translation`.
     *
     * Properties without a domain, such as `page:title`, are not enough to find a page, as series, contributions and the defaults of a site can have them too.
     */
    get pages(): Iterable<Page> {
        return distinct([
            ...pageTypes.map(type => this.instancesOf(type, Page)),
            ...pageProperties.map(property => this.subjectsOf(property, Page)),
            this.objectsOf(PAGE.translation, Page),
        ])
    }

    /**
     * The collections in the dataset: instances of `page:Collection`, and subjects of `page:memberType`.
     */
    get collections(): Iterable<Collection> {
        return distinct([
            this.instancesOf(PAGE.Collection, Collection),
            this.subjectsOf(PAGE.memberType, Collection),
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
     * The authors in the dataset: instances of `page:Author`, subjects of `page:authorName`, `page:authorBio`, `page:authorLink` or `page:authorPicture`, and objects of `page:author`.
     */
    get authors(): Iterable<Author> {
        return distinct([
            this.instancesOf(PAGE.Author, Author),
            this.subjectsOf(PAGE.authorName, Author),
            this.subjectsOf(PAGE.authorBio, Author),
            this.subjectsOf(PAGE.authorLink, Author),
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
