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
    TermWrapper,
} from "@rdfjs/wrapper"
import { SITE } from "@rdf-link/vocabulary"
import { setList } from "../internal/list.js"
import { File } from "../file/File.js"
import { Author } from "../page/Author.js"
import { FeedPage } from "../page/FeedPage.js"
import { Link } from "../page/Link.js"
import { Page } from "../page/Page.js"
import { RobotsPage } from "../page/RobotsPage.js"
import { PageDefaults } from "./PageDefaults.js"

/**
 * A website described with RDF Link terms (`site:Site`).
 *
 * @see https://ns.rdf.link/site/Site
 */
export class Site extends TermWrapper {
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
     * The titles of the site (`site:title`), by language tag, such as `en`.
     */
    get title(): Map<string, string> {
        return Mapping.languageDictionary(this, SITE.title, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The descriptions of the site (`site:description`), by language tag, such as `en`.
     */
    get description(): Map<string, string> {
        return Mapping.languageDictionary(this, SITE.description, LiteralAs.langTuple, LiteralFrom.langTuple)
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
     * The IRI of the repository that holds the source of the site (`site:repository`).
     */
    get repository(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.repository, NamedNodeAs.string)
    }

    set repository(value: string | undefined) {
        OptionalAs.object(this, SITE.repository, value, NamedNodeFrom.string)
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
     * The stylesheets that every page of the site loads (`site:stylesheet`).
     */
    get stylesheets(): Set<File> {
        return SetFrom.subjectPredicate(this, SITE.stylesheet, TermAs.instance(File), TermFrom.instance)
    }

    /**
     * The links in the header of the site, in order (`site:headerNavigation`), or `undefined` if it has no such list.
     */
    get headerNavigation(): Page[] | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.headerNavigation, TermAs.list(this, SITE.headerNavigation, TermAs.instance(Page), TermFrom.instance))
    }

    set headerNavigation(value: Page[] | undefined) {
        setList(this, SITE.headerNavigation, value, TermAs.instance(Page), TermFrom.instance)
    }

    /**
     * The links in the footer of the site, in order (`site:footerNavigation`), or `undefined` if it has no such list.
     */
    get footerNavigation(): Page[] | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.footerNavigation, TermAs.list(this, SITE.footerNavigation, TermAs.instance(Page), TermFrom.instance))
    }

    set footerNavigation(value: Page[] | undefined) {
        setList(this, SITE.footerNavigation, value, TermAs.instance(Page), TermFrom.instance)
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
     * The values that the site's pages take for the properties they don't set (`site:pageDefaults`).
     */
    get pageDefaults(): PageDefaults | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.pageDefaults, TermAs.instance(PageDefaults))
    }

    set pageDefaults(value: PageDefaults | undefined) {
        OptionalAs.object(this, SITE.pageDefaults, value, TermFrom.instance)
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
     * The pages the site refers to, on the same site or another (`site:link`).
     */
    get links(): Set<Link> {
        return SetFrom.subjectPredicate(this, SITE.link, TermAs.instance(Link), TermFrom.instance)
    }
}
