import {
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
    type TermWrapper,
} from "@rdfjs/wrapper"
import { FILE, PAGE, RESOURCE } from "@rdf-link/vocabulary"
import { File } from "../file/File.js"
import { Format } from "../file/Format.js"
import { setList } from "../internal/list.js"
import { ExternalReference } from "../resource/ExternalReference.js"
import { InternalReference } from "../resource/InternalReference.js"
import type { IPublishable } from "../resource/IPublishable.js"
import type { ITranslatable } from "../resource/ITranslatable.js"
import type { IVersionable } from "../resource/IVersionable.js"
import { Reference } from "../resource/Reference.js"
import { Referenceable } from "../resource/Referenceable.js"
import { Author } from "./Author.js"
import { PageContribution } from "./PageContribution.js"
import { PageSeries } from "./PageSeries.js"

/**
 * A reference, as an object of its class.
 */
export const reference = (term: TermWrapper): Reference => {
    const { types } = TermAs.instance(Reference)(term)

    if (types.has(RESOURCE.ExternalReference)) {
        return TermAs.instance(ExternalReference)(term)
    }

    return types.has(RESOURCE.InternalReference) ? TermAs.instance(InternalReference)(term) : TermAs.instance(Reference)(term)
}

/**
 * What a term refers to, as an object of its class: a reference, which has a target, or else a page itself.
 */
export const referenceable = (term: TermWrapper): Page | Reference => {
    const found = reference(term)
    const isReference = found.target !== undefined || [RESOURCE.Reference, RESOURCE.ExternalReference, RESOURCE.InternalReference].some(type => found.types.has(type))

    return isReference ? found : TermAs.instance(Page)(term)
}

/**
 * A web page described with RDF Link terms (`page:Page`), such as a `page:Article`, `page:CollectionPage` or `page:Documentation`.
 *
 * @see https://ns.rdf.link/page/Page
 */
export class Page extends Referenceable implements IPublishable, ITranslatable, IVersionable {
    /**
     * The address of the page (`resource:url`), an `xsd:anyURI`, in full or as a path on its site, such as `/about`.
     */
    get url(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.url, LiteralAs.string)
    }

    set url(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.url, value, LiteralFrom.anyUriString)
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
     * Whether the reader of the page has bookmarked it (`page:bookmarked`).
     */
    get bookmarked(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.bookmarked, LiteralAs.boolean)
    }

    set bookmarked(value: boolean | undefined) {
        OptionalAs.object(this, PAGE.bookmarked, value, LiteralFrom.boolean)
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
     * The IRIs of the things the page is about (`page:about`), such as Wikidata entries.
     */
    get about(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.about, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The IRIs of the resources the page cites (`page:citation`).
     */
    get citations(): Set<Referenceable> {
        return SetFrom.subjectPredicate(this, PAGE.citation, referenceable, TermFrom.instance)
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
     * The series the page is part of (`page:series`).
     */
    get series(): Set<PageSeries> {
        return SetFrom.subjectPredicate(this, PAGE.series, TermAs.instance(PageSeries), TermFrom.instance)
    }

    /**
     * The pages related to the page, on the same site or another (`page:related`).
     */
    get related(): Set<Referenceable> {
        return SetFrom.subjectPredicate(this, PAGE.related, referenceable, TermFrom.instance)
    }

    /**
     * The pages with the same content in another language (`resource:translation`).
     *
     * The property is symmetric, but only the translations stated on this page are read.
     */
    get translations(): Set<Page> {
        return SetFrom.subjectPredicate(this, RESOURCE.translation, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The pages that replace the page (`resource:isReplacedBy`), such as when it is archived.
     *
     * @remarks
     * Named `replacedBy` because a name that starts with `is` reads as a boolean.
     */
    get replacedBy(): Set<Page> {
        return SetFrom.subjectPredicate(this, RESOURCE.isReplacedBy, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The authors (`page:author`).
     */
    get authors(): Set<Author> {
        return SetFrom.subjectPredicate(this, PAGE.author, TermAs.instance(Author), TermFrom.instance)
    }

    /**
     * The formats a page is available in (`file:format`), such as `file:Html` and `file:Turtle`. One that is also a file, such as a feed, has one.
     */
    get formats(): Set<Format> {
        return SetFrom.subjectPredicate(this, FILE.format, TermAs.instance(Format), TermFrom.instance)
    }

    /**
     * The language tag of the language a page is written in (`resource:language`), such as `en` or `pt-BR`.
     *
     * @remarks
     * Named `languageTag` because `language` is part of the RDF/JS term that this wrapper is.
     */
    get languageTag(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.language, LiteralAs.string)
    }

    set languageTag(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.language, value, LiteralFrom.string)
    }

    /**
     * The IRI of the stage a page has reached (`page:status`), such as `page:Draft`, `page:Stable` or `page:Archived`.
     */
    get status(): string | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.status, NamedNodeAs.string)
    }

    set status(value: string | undefined) {
        OptionalAs.object(this, PAGE.status, value, NamedNodeFrom.string)
    }

    /**
     * The IRI of the style in which a page shows its headings (`page:headingStyle`), such as `page:Numbered`.
     */
    get headingStyle(): string | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.headingStyle, NamedNodeAs.string)
    }

    set headingStyle(value: string | undefined) {
        OptionalAs.object(this, PAGE.headingStyle, value, NamedNodeFrom.string)
    }

    /**
     * The name of the template that a site shows the content of a page with (`page:template`), such as `home`, instead of the one for its type.
     */
    get template(): string | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.template, LiteralAs.string)
    }

    set template(value: string | undefined) {
        OptionalAs.object(this, PAGE.template, value, LiteralFrom.string)
    }

    /**
     * The highest heading level that a page's outline lists (`page:outlineMinLevel`), from 1 to 6, such as 2 for `h2`.
     */
    get outlineMinLevel(): number | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.outlineMinLevel, LiteralAs.number)
    }

    set outlineMinLevel(value: number | undefined) {
        OptionalAs.object(this, PAGE.outlineMinLevel, value, LiteralFrom.integer)
    }

    /**
     * The deepest heading level that a page's outline lists (`page:outlineMaxLevel`), from 1 to 6, such as 4 for `h4`.
     */
    get outlineMaxLevel(): number | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.outlineMaxLevel, LiteralAs.number)
    }

    set outlineMaxLevel(value: number | undefined) {
        OptionalAs.object(this, PAGE.outlineMaxLevel, value, LiteralFrom.integer)
    }

    /**
     * Whether a page is published on its site (`resource:published`).
     */
    get published(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.published, LiteralAs.boolean)
    }

    set published(value: boolean | undefined) {
        OptionalAs.object(this, RESOURCE.published, value, LiteralFrom.boolean)
    }

    /**
     * Whether a page is listed in its site's feed (`page:inFeed`).
     */
    get inFeed(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.inFeed, LiteralAs.boolean)
    }

    set inFeed(value: boolean | undefined) {
        OptionalAs.object(this, PAGE.inFeed, value, LiteralFrom.boolean)
    }

    /**
     * Whether a page can be found with its site's search (`page:inSearch`).
     */
    get inSearch(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.inSearch, LiteralAs.boolean)
    }

    set inSearch(value: boolean | undefined) {
        OptionalAs.object(this, PAGE.inSearch, value, LiteralFrom.boolean)
    }

    /**
     * Whether a page is listed in its site's sitemap (`page:inSitemap`).
     */
    get inSitemap(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.inSitemap, LiteralAs.boolean)
    }

    set inSitemap(value: boolean | undefined) {
        OptionalAs.object(this, PAGE.inSitemap, value, LiteralFrom.boolean)
    }

    /**
     * What the current version of the page is called (`resource:versionNumber`), such as `1.1`, or what the version is, for one of its versions.
     */
    get versionNumber(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.versionNumber, LiteralAs.string)
    }

    set versionNumber(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.versionNumber, value, LiteralFrom.string)
    }

    /**
     * The versions of the page (`resource:version`), in no order, each with an identifier of its own, such as `https://example.org/guide/1.1`.
     */
    get versions(): Set<Page> {
        return SetFrom.subjectPredicate(this, RESOURCE.version, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The versions of the page, from the current one to the first (`resource:versionHistory`), or `undefined` if it has no such list.
     */
    get versionHistory(): Page[] | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.versionHistory, TermAs.list(this, RESOURCE.versionHistory, TermAs.instance(Page), TermFrom.instance))
    }

    set versionHistory(value: Page[] | undefined) {
        setList(this, RESOURCE.versionHistory, value, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The page that this is a version of (`resource:versionOf`).
     */
    get versionOf(): Page | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.versionOf, TermAs.instance(Page))
    }

    set versionOf(value: Page | undefined) {
        OptionalAs.object(this, RESOURCE.versionOf, value, TermFrom.instance)
    }

    /**
     * What describes the changes from one version of the page to the next (`resource:changelog`).
     */
    get changelog(): Referenceable | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.changelog, referenceable)
    }

    set changelog(value: Referenceable | undefined) {
        OptionalAs.object(this, RESOURCE.changelog, value, TermFrom.instance)
    }

    /**
     * The address of the Git repository that has the source of the page (`resource:gitSourceControlUri`), an `xsd:anyURI`.
     */
    get gitSourceControlUri(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.gitSourceControlUri, LiteralAs.string)
    }

    set gitSourceControlUri(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.gitSourceControlUri, value, LiteralFrom.anyUriString)
    }

    /**
     * The earlier versions of the page, when it is itself a version (`resource:priorVersion`). Those of the page as a whole are in {@link versionHistory}.
     */
    get priorVersions(): Set<Page> {
        return SetFrom.subjectPredicate(this, RESOURCE.priorVersion, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * What the page shows as the way to it, from the homepage, which is left out (`page:breadcrumb`): pages, or references. `undefined` if it has no such list.
     */
    get breadcrumb(): Referenceable[] | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.breadcrumb, TermAs.list(this, PAGE.breadcrumb, referenceable, TermFrom.instance))
    }

    set breadcrumb(value: Referenceable[] | undefined) {
        setList(this, PAGE.breadcrumb, value, referenceable, TermFrom.instance)
    }
}
