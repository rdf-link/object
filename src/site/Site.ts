import {
    LiteralAs,
    LiteralFrom,
    Mapping,
    NamedNodeAs,
    NamedNodeFrom,
    OptionalAs,
    OptionalFrom,
    RequiredAs,
    RequiredFrom,
    SetFrom,
    TermAs,
    TermFrom,
} from "@rdfjs/wrapper"
import type { DataFactory, DatasetCore, Quad_Subject } from "@rdfjs/types"
import { PAGE, RDF, RESOURCE, SITE } from "@rdf-link/vocabulary"
import { setList } from "../internal/list.js"
import { File } from "../file/File.js"
import { Author } from "../page/Author.js"
import { FeedPage } from "../page/FeedPage.js"
import { Collection } from "../page/Collection.js"
import { PageSeries } from "../page/PageSeries.js"
import { Page, reference, referenceable } from "../page/Page.js"
import { RobotsPage } from "../page/RobotsPage.js"
import type { IVersionable } from "../resource/IVersionable.js"
import type { Reference } from "../resource/Reference.js"
import type { Referenceable } from "../resource/Referenceable.js"
import { Describable } from "../resource/Describable.js"

/**
 * A website described with RDF Link terms (`site:Site`).
 *
 * @see https://ns.rdf.link/site/Site
 */
export class Site extends Describable implements IVersionable {
    /**
     * The full address of the site (`site:url`), an `xsd:anyURI` which the addresses of its pages start with.
     */
    get url(): string {
        return RequiredFrom.subjectPredicate(this, SITE.url, LiteralAs.string)
    }

    set url(value: string) {
        RequiredAs.object(this, SITE.url, value, LiteralFrom.anyUriString)
    }

    /**
     * The prefix that stands for the namespace URI of the site (`site:namespacePrefix`), such as `notes`, so that `notes:lorem` is `https://notes.rdf.link/lorem`.
     */
    get namespacePrefix(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.namespacePrefix, LiteralAs.string)
    }

    set namespacePrefix(value: string | undefined) {
        OptionalAs.object(this, SITE.namespacePrefix, value, LiteralFrom.string)
    }

    /**
     * What the IRIs of the things of the site start with, followed by their identifiers (`site:namespaceUri`), such as `https://notes.rdf.link/`.
     */
    get namespaceUri(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.namespaceUri, LiteralAs.string)
    }

    set namespaceUri(value: string | undefined) {
        OptionalAs.object(this, SITE.namespaceUri, value, LiteralFrom.anyUriString)
    }

    /**
     * What the current version of the site is called (`resource:versionNumber`), such as `1.1`, or what the version is, for one of its versions.
     */
    get versionNumber(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.versionNumber, LiteralAs.string)
    }

    set versionNumber(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.versionNumber, value, LiteralFrom.string)
    }

    /**
     * The versions of the site (`resource:version`), in no order, each with an identifier of its own, such as `https://example.org/guide/1.1`.
     */
    get versions(): Set<Site> {
        return SetFrom.subjectPredicate(this, RESOURCE.version, TermAs.instance(Site), TermFrom.instance)
    }

    /**
     * The versions of the site, from the current one to the first (`resource:versionHistory`), or `undefined` if it has no such list.
     */
    get versionHistory(): Site[] | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.versionHistory, TermAs.list(this, RESOURCE.versionHistory, TermAs.instance(Site), TermFrom.instance))
    }

    set versionHistory(value: Site[] | undefined) {
        setList(this, RESOURCE.versionHistory, value, TermAs.instance(Site), TermFrom.instance)
    }

    /**
     * What this is a version of (`resource:versionOf`).
     */
    get versionOf(): Site | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.versionOf, TermAs.instance(Site))
    }

    set versionOf(value: Site | undefined) {
        OptionalAs.object(this, RESOURCE.versionOf, value, TermFrom.instance)
    }

    /**
     * What describes the changes from one version of the site to the next (`resource:changelog`).
     */
    get changelog(): Referenceable | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.changelog, referenceable)
    }

    set changelog(value: Referenceable | undefined) {
        OptionalAs.object(this, RESOURCE.changelog, value, TermFrom.instance)
    }

    /**
     * The address of the Git repository that has the source of the site (`resource:gitSourceControlUri`), an `xsd:anyURI`.
     */
    get gitSourceControlUri(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.gitSourceControlUri, LiteralAs.string)
    }

    set gitSourceControlUri(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.gitSourceControlUri, value, LiteralFrom.anyUriString)
    }

    /**
     * The earlier versions of the site, when it is itself a version (`resource:priorVersion`).
     */
    get priorVersions(): Set<Site> {
        return SetFrom.subjectPredicate(this, RESOURCE.priorVersion, TermAs.instance(Site), TermFrom.instance)
    }

    /**
     * The sites that replace the site (`resource:isReplacedBy`), such as when it is archived.
     *
     * @remarks
     * Named `replacedBy` because a name that starts with `is` reads as a boolean.
     */
    get replacedBy(): Set<Site> {
        return SetFrom.subjectPredicate(this, RESOURCE.isReplacedBy, TermAs.instance(Site), TermFrom.instance)
    }

    /**
     * The authors of the site (`site:author`).
     */
    get authors(): Set<Author> {
        return SetFrom.subjectPredicate(this, SITE.author, TermAs.instance(Author), TermFrom.instance)
    }

    /**
     * The text that states who holds the copyright of the site (`site:copyrightNotice`).
     */
    get copyrightNotice(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.copyrightNotice, LiteralAs.string)
    }

    set copyrightNotice(value: string | undefined) {
        OptionalAs.object(this, SITE.copyrightNotice, value, LiteralFrom.string)
    }

    /**
     * The IRI of the licence under which the source code of the site is published (`site:codeLicense`).
     */
    get codeLicense(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.codeLicense, NamedNodeAs.string)
    }

    set codeLicense(value: string | undefined) {
        OptionalAs.object(this, SITE.codeLicense, value, NamedNodeFrom.string)
    }

    /**
     * The icon that browsers show for the site (`site:favicon`), such as in its tabs.
     */
    get favicon(): File | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.favicon, TermAs.instance(File))
    }

    set favicon(value: File | undefined) {
        OptionalAs.object(this, SITE.favicon, value, TermFrom.instance)
    }

    /**
     * The icon that stands for the site on the home screen of a device (`site:touchIcon`).
     */
    get touchIcon(): File | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.touchIcon, TermAs.instance(File))
    }

    set touchIcon(value: File | undefined) {
        OptionalAs.object(this, SITE.touchIcon, value, TermFrom.instance)
    }

    /**
     * The logo of the site (`site:logo`).
     */
    get logo(): File | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.logo, TermAs.instance(File))
    }

    set logo(value: File | undefined) {
        OptionalAs.object(this, SITE.logo, value, TermFrom.instance)
    }

    /**
     * The image that represents the site, and its homepage when it has none (`site:image`).
     */
    get image(): File | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.image, TermAs.instance(File))
    }

    set image(value: File | undefined) {
        OptionalAs.object(this, SITE.image, value, TermFrom.instance)
    }

    /**
     * The texts that describe the site's image to those who can't see it (`site:imageDescription`), by language tag, such as `en`.
     */
    get imageDescription(): Map<string, string> {
        return Mapping.languageDictionary(this, SITE.imageDescription, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The CSS colour that browsers can show around the site's pages (`site:themeColor`), such as `#0f4b69`.
     */
    get themeColor(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.themeColor, LiteralAs.string)
    }

    set themeColor(value: string | undefined) {
        OptionalAs.object(this, SITE.themeColor, value, LiteralFrom.string)
    }

    /**
     * The scripts that every page of the site loads (`site:script`).
     */
    get scripts(): Set<File> {
        return SetFrom.subjectPredicate(this, SITE.script, TermAs.instance(File), TermFrom.instance)
    }

    /**
     * The stylesheets that every page of the site loads (`site:stylesheet`).
     */
    get stylesheets(): Set<File> {
        return SetFrom.subjectPredicate(this, SITE.stylesheet, TermAs.instance(File), TermFrom.instance)
    }

    /**
     * What the header of the site links to, in order (`site:headerNavigation`), or `undefined` if it has no such list.
     */
    get headerNavigation(): Referenceable[] | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.headerNavigation, TermAs.list(this, SITE.headerNavigation, referenceable, TermFrom.instance))
    }

    set headerNavigation(value: Referenceable[] | undefined) {
        setList(this, SITE.headerNavigation, value, referenceable, TermFrom.instance)
    }

    /**
     * What the footer of the site links to, in order (`site:footerNavigation`), or `undefined` if it has no such list.
     */
    get footerNavigation(): Referenceable[] | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.footerNavigation, TermAs.list(this, SITE.footerNavigation, referenceable, TermFrom.instance))
    }

    set footerNavigation(value: Referenceable[] | undefined) {
        setList(this, SITE.footerNavigation, value, referenceable, TermFrom.instance)
    }

    /**
     * The IRIs of the properties of pages that the search of the site can be filtered by, in order (`site:searchFilter`), such as `page:author`, or `undefined` if it has no such list.
     */
    get searchFilters(): string[] | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.searchFilter, TermAs.list(this, SITE.searchFilter, NamedNodeAs.string, NamedNodeFrom.string))
    }

    set searchFilters(value: string[] | undefined) {
        setList(this, SITE.searchFilter, value, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The pages of the site (`site:page`).
     *
     * The {@link feed}, {@link notFoundPage} and {@link robots} are pages of the site too, but are only included if they are also values of `site:page`.
     */
    get pages(): Set<Page> {
        return SetFrom.subjectPredicate(this, SITE.page, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The feed of the site, which lists its latest pages for feed readers (`site:feed`).
     */
    get feed(): FeedPage | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.feed, TermAs.instance(FeedPage))
    }

    set feed(value: FeedPage | undefined) {
        OptionalAs.object(this, SITE.feed, value, TermFrom.instance)
    }

    /**
     * The page that the site shows for an address that has none (`site:notFoundPage`).
     */
    get notFoundPage(): Page | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.notFoundPage, TermAs.instance(Page))
    }

    set notFoundPage(value: Page | undefined) {
        OptionalAs.object(this, SITE.notFoundPage, value, TermFrom.instance)
    }

    /**
     * The file that tells crawlers which parts of the site they may visit (`site:robots`).
     */
    get robots(): RobotsPage | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.robots, TermAs.instance(RobotsPage))
    }

    set robots(value: RobotsPage | undefined) {
        OptionalAs.object(this, SITE.robots, value, TermFrom.instance)
    }

    /**
     * The files that the site publishes besides its pages (`site:asset`), such as images.
     */
    get assets(): Set<File> {
        return SetFrom.subjectPredicate(this, SITE.asset, TermAs.instance(File), TermFrom.instance)
    }

    /**
     * The references that the site has (`site:reference`), to something of its own or elsewhere.
     */
    get references(): Set<Reference> {
        return SetFrom.subjectPredicate(this, SITE.reference, reference, TermFrom.instance)
    }

    /**
     * What the site publishes: its pages, with its feed, its page for missing addresses and its `robots.txt`, then its files (`site:asset`). A reference is not among them, as it has no address of its own.
     */
    get publishables(): Iterable<Page | File> {
        return [...this.pages, this.feed, this.robots, this.notFoundPage, ...this.assets].filter(thing => thing !== undefined)
    }

    /**
     * The page that the site publishes at an address, such as `/about`.
     */
    page(url: string): Page | undefined {
        for (const thing of this.publishables) {
            if (thing instanceof Page && thing.url === url) {
                return thing
            }
        }

        return undefined
    }

    /**
     * The author with an identifier (`resource:identifier`), such as `alex`, of the site or of anything else in its dataset.
     */
    author(identifier: string): Author | undefined {
        return this.#identified(identifier, PAGE.Author, Author)
    }

    /**
     * The collection, or series, with an identifier (`resource:identifier`), such as `recipes`.
     */
    collection(identifier: string): Collection | undefined {
        return this.#identified(identifier, PAGE.PageSeries, PageSeries) ?? this.#identified(identifier, PAGE.Collection, Collection)
    }

    #identified<T>(identifier: string, type: string, Kind: new (term: Quad_Subject, dataset: DatasetCore, factory: DataFactory) => T): T | undefined {
        const { dataset, factory } = this

        for (const { subject } of dataset.match(undefined, factory.namedNode(RESOURCE.identifier), factory.literal(identifier))) {
            if (dataset.match(subject, factory.namedNode(RDF.type), factory.namedNode(type)).size > 0) {
                return new Kind(subject, dataset, factory)
            }
        }

        return undefined
    }

    /**
     * The IRI of the thing of the site with an identifier: `https://notes.rdf.link/lorem` for `lorem`. Without a `namespaceUri`, it starts with the address of the site.
     */
    iri(identifier: string): string {
        return (this.namespaceUri ?? `${this.url}/`) + identifier
    }

    /**
     * The full address of one on the site, such as `/about`. A full one stays as it is.
     */
    absolute(url: string): string {
        return /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : this.url + url
    }

    /**
     * The path of an address on the site, such as `/about`. One elsewhere stays as it is.
     */
    local(address: string): string {
        return address.startsWith(`${this.url}/`) ? address.slice(this.url.length) : address
    }
}
