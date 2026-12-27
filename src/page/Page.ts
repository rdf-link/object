import {
    type ILangString,
    LiteralAs,
    LiteralFrom,
    Mapping,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    SetFrom,
    TermAs,
    TermFrom,
} from "@rdfjs/wrapper"
import { PAGE, RDF } from "@rdf-link/vocabulary"
import { File } from "../file/File.js"
import { setList } from "../internal/list.js"
import { setDate } from "../internal/setDate.js"
import { PageDate } from "./PageDate.js"
import { PageContribution } from "./PageContribution.js"
import { PageProperties } from "./PageProperties.js"
import { PageSeries } from "./PageSeries.js"

/**
 * A web page described with RDF Link terms (`page:Page`), such as a `page:Article`, `page:CollectionPage` or `page:Documentation`.
 *
 * @see https://ns.rdf.link/page/Page
 */
export class Page extends PageProperties {
    /**
     * The IRIs of the types of the page (`rdf:type`), such as `page:Article`.
     */
    get types(): Set<string> {
        return SetFrom.subjectPredicate(this, RDF.type, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The address of the page (`page:url`), an `xsd:anyURI`, in full or as a path on its site, such as `/about`.
     */
    get url(): string | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.url, LiteralAs.string)
    }

    set url(value: string | undefined) {
        OptionalAs.object(this, PAGE.url, value, LiteralFrom.anyUriString)
    }

    /**
     * The file that the content of the page is written in (`page:content`), such as a Markdown file.
     */
    get content(): File | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.content, TermAs.instance(File))
    }

    set content(value: File | undefined) {
        OptionalAs.object(this, PAGE.content, value, TermFrom.instance)
    }

    /**
     * The version number of the page (`page:version`), such as `1.0`.
     */
    get version(): string | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.version, LiteralAs.string)
    }

    set version(value: string | undefined) {
        OptionalAs.object(this, PAGE.version, value, LiteralFrom.string)
    }

    /**
     * When the page was created (`page:dateCreated`), which can be before it was first published. Read from an `xsd:date` or `xsd:dateTime`, and written as an `xsd:dateTime` from a `Date`, or as either from text, such as `"2026-01-02"`.
     */
    get dateCreated(): PageDate | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.dateCreated, PageDate.as)
    }

    set dateCreated(value: Date | string | undefined) {
        setDate(this, PAGE.dateCreated, value)
    }

    /**
     * When the page was first published (`page:dateIssued`). Read from an `xsd:date` or `xsd:dateTime`, and written as an `xsd:dateTime` from a `Date`, or as either from text, such as `"2026-01-02"`.
     */
    get dateIssued(): PageDate | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.dateIssued, PageDate.as)
    }

    set dateIssued(value: Date | string | undefined) {
        setDate(this, PAGE.dateIssued, value)
    }

    /**
     * When the page was last changed (`page:dateModified`). Read from an `xsd:date` or `xsd:dateTime`, and written as an `xsd:dateTime` from a `Date`, or as either from text, such as `"2026-01-02"`.
     */
    get dateModified(): PageDate | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.dateModified, PageDate.as)
    }

    set dateModified(value: Date | string | undefined) {
        setDate(this, PAGE.dateModified, value)
    }

    /**
     * When the page was first referenced by a site (`page:dateReferenced`), such as when it was bookmarked. Read from an `xsd:date` or `xsd:dateTime`, and written as an `xsd:dateTime` from a `Date`, or as either from text, such as `"2026-01-02"`.
     */
    get dateReferenced(): PageDate | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.dateReferenced, PageDate.as)
    }

    set dateReferenced(value: Date | string | undefined) {
        setDate(this, PAGE.dateReferenced, value)
    }

    /**
     * Whether the reader of the page has bookmarked it (`page:bookmarked`).
     */
    get bookmarked(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.bookmarked, LiteralAs.boolean)
    }

    set bookmarked(value: boolean | undefined) {
        OptionalAs.object(this, PAGE.bookmarked, value, LiteralFrom.boolean)
    }

    /**
     * The icon that stands for the page in links to it (`page:icon`).
     */
    get icon(): File | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.icon, TermAs.instance(File))
    }

    set icon(value: File | undefined) {
        OptionalAs.object(this, PAGE.icon, value, TermFrom.instance)
    }

    /**
     * The image that represents the page (`page:image`), such as in link previews.
     */
    get image(): File | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.image, TermAs.instance(File))
    }

    set image(value: File | undefined) {
        OptionalAs.object(this, PAGE.image, value, TermFrom.instance)
    }

    /**
     * The texts that describe the page's image to those who can't see it (`page:imageDescription`), by language tag, such as `en`.
     */
    get imageDescription(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.imageDescription, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The words or phrases for the subjects of the page (`page:tag`), each with its language tag. A page can have several in one language.
     */
    get tags(): Set<ILangString> {
        return SetFrom.subjectPredicate(this, PAGE.tag, LiteralAs.langString, LiteralFrom.langString)
    }

    /**
     * The IRIs of the things the page is about (`page:about`), such as Wikidata entries.
     */
    get about(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.about, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the resources the page cites (`page:citation`).
     */
    get citations(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.citation, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The scripts the page loads (`page:script`).
     */
    get scripts(): Set<File> {
        return SetFrom.subjectPredicate(this, PAGE.script, TermAs.instance(File), TermFrom.instance)
    }

    /**
     * The contributions to the page by others than its author (`page:contribution`).
     */
    get contributions(): Set<PageContribution> {
        return SetFrom.subjectPredicate(this, PAGE.contribution, TermAs.instance(PageContribution), TermFrom.instance)
    }

    /**
     * The pages above the page in its site's hierarchy, from the highest to the one directly above it (`page:parent`), or `undefined` if it has no list of parents.
     */
    get parents(): Page[] | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.parent, TermAs.list(this, PAGE.parent, TermAs.instance(Page), TermFrom.instance))
    }

    set parents(value: Page[] | undefined) {
        setList(this, PAGE.parent, value, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The series the page is part of (`page:series`).
     */
    get series(): Set<PageSeries> {
        return SetFrom.subjectPredicate(this, PAGE.series, TermAs.instance(PageSeries), TermFrom.instance)
    }

    /**
     * The pages related to the page, on the same site or another (`page:related`).
     */
    get related(): Set<Page> {
        return SetFrom.subjectPredicate(this, PAGE.related, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The pages with the same content in another language (`page:translation`).
     *
     * The property is symmetric, but only the translations stated on this page are read.
     */
    get translations(): Set<Page> {
        return SetFrom.subjectPredicate(this, PAGE.translation, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The earlier versions of the page (`page:priorVersion`).
     */
    get priorVersions(): Set<Page> {
        return SetFrom.subjectPredicate(this, PAGE.priorVersion, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The pages that replace the page (`page:isReplacedBy`), such as when it is archived.
     *
     * @remarks
     * Named `replacedBy` because a name that starts with `is` reads as a boolean.
     */
    get replacedBy(): Set<Page> {
        return SetFrom.subjectPredicate(this, PAGE.isReplacedBy, TermAs.instance(Page), TermFrom.instance)
    }
}
