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
    TermWrapper,
} from "@rdfjs/wrapper"
import { FILE, PAGE } from "@rdf-link/vocabulary"
import { Format } from "../file/Format.js"
import { Author } from "./Author.js"

/**
 * The properties that a page shares with the defaults of a site: those of the page ontology that have no domain, and the formats of a page.
 *
 * Each is `undefined` or empty when it is not set, for instance because a page leaves it to the defaults of its site.
 *
 * @see https://ns.rdf.link/page/
 */
export class PageProperties extends TermWrapper {
    /**
     * The titles (`page:title`), by language tag, such as `en`.
     */
    get title(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.title, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The descriptions (`page:description`), by language tag, such as `en`.
     */
    get description(): Map<string, string> {
        return Mapping.languageDictionary(this, PAGE.description, LiteralAs.langTuple, LiteralFrom.langTuple)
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
     * The language tag of the language a page is written in (`page:language`), such as `en` or `pt-BR`.
     *
     * @remarks
     * Named `languageTag` because `language` is part of the RDF/JS term that this wrapper is.
     */
    get languageTag(): string | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.language, LiteralAs.string)
    }

    set languageTag(value: string | undefined) {
        OptionalAs.object(this, PAGE.language, value, LiteralFrom.string)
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
     * Whether a page is published on its site (`page:published`).
     */
    get published(): boolean | undefined {
        return OptionalFrom.subjectPredicate(this, PAGE.published, LiteralAs.boolean)
    }

    set published(value: boolean | undefined) {
        OptionalAs.object(this, PAGE.published, value, LiteralFrom.boolean)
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
}
