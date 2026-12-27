import type { Literal } from "@rdfjs/types"
import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { Author, Collection, CollectionPage, FeedPage, Link, Page, PageContribution, PageDataset, PageSeries, RobotsPage } from "@rdf-link/object/page"
import { PAGE, RDF, XSD } from "@rdf-link/vocabulary"

const base = "https://example.org/"

const example = `
base <https://example.org/>
prefix file: <https://ns.rdf.link/file/>
prefix page: <https://ns.rdf.link/page/>
prefix xsd: <http://www.w3.org/2001/XMLSchema#>

<bread>
    a page:Article ;
    page:url "/bread"^^xsd:anyURI ;
    page:title "Bread"@en, "Pain"@fr ;
    page:description "How to bake bread."@en ;
    page:author <#alex>, <#sam> ;
    page:language "en" ;
    page:status page:Stable ;
    page:headingStyle page:Numbered ;
    page:outlineMinLevel 2 ;
    page:outlineMaxLevel 4 ;
    page:published true ;
    page:inFeed false ;
    page:inSearch true ;
    page:inSitemap true ;
    page:bookmarked false ;
    file:format file:Html, file:Turtle ;
    page:content <bread.md> ;
    page:version "1.1" ;
    page:template "recipe" ;
    page:dateCreated "2026-01-01"^^xsd:date ;
    page:dateIssued "2026-01-02T10:30:00Z"^^xsd:dateTime ;
    page:dateModified "2026-01-03"^^xsd:date ;
    page:dateReferenced "2026-01-04"^^xsd:date ;
    page:icon <icon.svg> ;
    page:image <bread.jpg> ;
    page:imageDescription "A loaf of bread."@en ;
    page:tag "baking"@en, "flour"@en, "farine"@fr ;
    page:about <http://www.wikidata.org/entity/Q7802> ;
    page:citation <https://example.com/book> ;
    page:script <bread.js> ;
    page:contribution [ page:author <#sam> ; page:description "Reviewed the recipe."@en ] ;
    page:parent ( <home> <articles> ) ;
    page:series <#baking>, <#basics> ;
    page:related <cake> ;
    page:translation <pain> ;
    page:priorVersion <bread-1.0> ;
    page:isReplacedBy <sourdough> ;
.

<bread-1.0> page:version "1.0" .

<articles> a page:CollectionPage ; page:title "All articles"@en ; page:collection <#articles> ; page:pageSize 20 .

<feed.xml> a page:FeedPage ; page:collection <#articles>, <#baking> .

<robots.txt> page:allowedUserAgent "*" ; page:disallowedUserAgent "GPTBot", "CCBot" .

<https://example.com/friend> a page:Link ; page:title "A friend"@en .

# A page has an address, but not all that has one is a page
<#place> page:url "/place"^^xsd:anyURI .

<#articles> a page:Collection ; page:title "Articles"@en ; page:memberType page:Article ; page:member <bread>, <cake> .

<#baking> page:title "Baking"@en ; page:description "Learn to bake."@en ; page:page ( <bread> <cake> ) .

<#basics> a page:PageSeries ; page:title "Basics"@en ; page:page ( <bread> ) .

<#alex>
    page:authorName "Alex Martin" ;
    page:authorBio "Bakes."@en ;
    page:authorPicture <alex.jpg> ;
    page:authorLink <https://orcid.org/0000-0000-0000-0000> ;
    page:authorOf <bread>, <book> ;
.

<#sam> page:authorName "Sam Jones" .

# Only properties without a domain, as in the defaults of a site
<#defaults> page:inFeed true ; page:title "Untitled"@en .
`

const store = () => new Store(new Parser().parse(example))
const dataset = () => new PageDataset(store(), DataFactory)
const iris = (nodes: Iterable<{ value: string }> | undefined) => [...nodes ?? []].map(node => node.value.replace(base, ""))
const bread = () => new Page(`${base}bread`, store(), DataFactory)

describe("PageDataset", () => {
    it("lists pages once each, by type or by the properties they use", () => {
        const pages = [...dataset().pages]

        assert.deepEqual(iris(pages.filter(page => page.termType === "NamedNode")).sort(), ["articles", "bread", "bread-1.0", "feed.xml", "https://example.com/friend", "pain", "robots.txt"])
        assert.equal(pages.filter(page => page.termType === "BlankNode").length, 0)
    })

    it("lists collections, series, authors and contributions", () => {
        assert.deepEqual(iris(dataset().collections).sort(), ["#articles", "#baking", "#basics"])
        assert.deepEqual(iris(dataset().series).sort(), ["#baking", "#basics"])
        assert.deepEqual([...dataset().authors].map(author => author.name).sort(), ["Alex Martin", "Sam Jones"])
        assert.deepEqual([...dataset().contributions].map(contribution => contribution.author.name), ["Sam Jones"])
    })
})

describe("Page", () => {
    it("reads the properties shared with defaults", () => {
        const page = bread()

        assert.deepEqual(Object.fromEntries(page.title), { en: "Bread", fr: "Pain" })
        assert.equal(page.description.get("en"), "How to bake bread.")
        assert.deepEqual([...page.authors].map(author => author.name), ["Alex Martin", "Sam Jones"])
        assert.equal(page.languageTag, "en")
        assert.equal(page.status, PAGE.Stable)
        assert.equal(page.headingStyle, PAGE.Numbered)
        assert.equal(page.outlineMinLevel, 2)
        assert.equal(page.outlineMaxLevel, 4)
        assert.equal(page.published, true)
        assert.equal(page.inFeed, false)
        assert.equal(page.inSearch, true)
        assert.equal(page.inSitemap, true)
    })

    it("reads its own values", () => {
        const page = bread()

        assert.deepEqual([...page.types], [PAGE.Article])
        assert.equal(page.url, "/bread")
        assert.equal(page.version, "1.1")
        assert.equal(page.template, "recipe")
        assert.equal(page.content?.value, `${base}bread.md`)
        assert.deepEqual(iris(page.formats), ["https://ns.rdf.link/file/Html", "https://ns.rdf.link/file/Turtle"])
        assert.equal(page.bookmarked, false)
        assert.equal(page.icon?.value, `${base}icon.svg`)
        assert.equal(page.image?.value, `${base}bread.jpg`)
        assert.equal(page.imageDescription.get("en"), "A loaf of bread.")
        assert.deepEqual([...page.about], ["http://www.wikidata.org/entity/Q7802"])
        assert.deepEqual([...page.citations], ["https://example.com/book"])
        assert.deepEqual(iris(page.scripts), ["bread.js"])
    })

    it("writes dates with or without a time", () => {
        const data = new Store()
        const page = new Page(`${base}bread`, data, DataFactory)
        const written = () => data.getObjects(`${base}bread`, "https://ns.rdf.link/page/dateIssued", null).map(term => [term.value, (term as Literal).datatype.value.split("#")[1]])

        for (const [value, expected] of [
            ["2026-01-02", ["2026-01-02", "date"]],
            ["2026-01-02T10:30:00+01:00", ["2026-01-02T10:30:00+01:00", "dateTime"]],
            [new Date("2026-01-02T10:30:00Z"), ["2026-01-02T10:30:00.000Z", "dateTime"]],
        ] as const) {
            page.dateIssued = value
            assert.deepEqual(written(), [expected])
        }

        page.dateIssued = "2026-01-02"
        assert.equal(page.dateIssued?.toISOString().slice(0, 10), "2026-01-02")

        // A date that was read is written as it was
        const read = new Page(`${base}bread`, data, DataFactory).dateIssued
        const other = new Page(`${base}cake`, data, DataFactory)
        other.dateModified = read
        assert.deepEqual([read?.text, read?.hasTime, read?.getTime()], ["2026-01-02", false, Date.UTC(2026, 0, 2)])
        assert.equal(new Page(`${base}cake`, data, DataFactory).dateModified?.text, "2026-01-02")

        for (const value of ["yesterday", "2026-02-30", "2026-13-01", "2026-01-02T10:30"]) {
            assert.throws(() => { page.dateIssued = value }, RangeError)
        }
        assert.deepEqual(written(), [["2026-01-02", "date"]])

        page.dateIssued = undefined
        assert.deepEqual(written(), [])
    })

    it("reads dates with or without a time", () => {
        const page = bread()

        assert.equal(page.dateCreated?.toISOString().slice(0, 10), "2026-01-01")
        assert.equal(page.dateIssued?.toISOString(), "2026-01-02T10:30:00.000Z")
        assert.equal(page.dateModified?.toISOString().slice(0, 10), "2026-01-03")
        assert.equal(page.dateReferenced?.toISOString().slice(0, 10), "2026-01-04")
    })

    it("reads several tags in one language", () => {
        assert.deepEqual([...bread().tags].map(tag => `${tag.string}@${tag.lang}`).sort(), ["baking@en", "farine@fr", "flour@en"])
    })

    it("reads related pages", () => {
        const page = bread()

        assert.deepEqual(iris(page.parents), ["home", "articles"])
        assert.deepEqual(iris(page.related), ["cake"])
        assert.deepEqual(iris(page.translations), ["pain"])
        assert.deepEqual(iris(page.replacedBy), ["sourdough"])
        assert.deepEqual([...page.priorVersions].map(prior => prior.version), ["1.0"])
        assert.deepEqual([...page.contributions].map(c => c.description.get("en")), ["Reviewed the recipe."])

        const [baking, basics] = [...page.series]
        assert.equal(baking?.title.get("en"), "Baking")
        assert.equal(baking?.description.get("en"), "Learn to bake.")
        assert.deepEqual(iris(baking?.pages), ["bread", "cake"])
        assert.equal(basics?.title.get("en"), "Basics")
    })

    it("leaves what is not set undefined or empty", () => {
        const page = new Page(`${base}empty`, store(), DataFactory)

        assert.equal(page.url, undefined)
        assert.equal(page.inFeed, undefined)
        assert.equal(page.authors.size, 0)
        assert.equal(page.series.size, 0)
        assert.equal(page.parents, undefined)
        assert.equal(page.title.size, 0)
        assert.equal(page.tags.size, 0)
    })

    it("writes a new page", () => {
        const data = new Store()
        const page = new Page(`${base}new`, data, DataFactory)
        const author = new Author(`${base}#alex`, data, DataFactory)
        const contribution = new PageContribution(DataFactory.blankNode(), data, DataFactory)

        author.name = "Alex Martin"
        contribution.author = author
        page.types.add(PAGE.Article)
        page.url = "/new"
        page.authors.add(author)
        page.languageTag = "en"
        page.outlineMaxLevel = 3
        page.inFeed = false
        page.dateIssued = new Date("2026-01-02T10:30:00Z")
        page.tags.add({ lang: "en", string: "baking" })
        page.contributions.add(contribution)

        assert.ok(data.has(DataFactory.quad(
            DataFactory.namedNode(`${base}new`),
            DataFactory.namedNode(PAGE.url),
            DataFactory.literal("/new", DataFactory.namedNode(XSD.anyURI)),
        )))
        assert.deepEqual([...page.authors].map(({ name }) => name), ["Alex Martin"])
        assert.equal(page.outlineMaxLevel, 3)
        assert.equal(page.inFeed, false)
        assert.equal(page.dateIssued?.toISOString(), "2026-01-02T10:30:00.000Z")
        assert.deepEqual([...page.tags].map(tag => [tag.lang, tag.string]), [["en", "baking"]])
        assert.equal([...page.contributions][0]?.author.name, "Alex Martin")

        page.inFeed = undefined
        assert.equal(page.inFeed, undefined)
    })
})

describe("Page lists", () => {
    const page = (name: string, data: Store) => new Page(`${base}${name}`, data, DataFactory)

    it("writes, replaces, empties and removes a list, leaving no nodes behind", () => {
        const data = new Store()
        const series = new PageSeries(`${base}#baking`, data, DataFactory)

        series.pages = [page("a", data), page("b", data), page("c", data)]
        assert.deepEqual(iris(series.pages), ["a", "b", "c"])

        series.pages = [page("d", data)]
        assert.deepEqual(iris(series.pages), ["d"])
        assert.equal(data.size, 3)

        series.pages.push(page("e", data))
        assert.deepEqual(iris(series.pages), ["d", "e"])

        series.pages = []
        assert.deepEqual(iris(series.pages), [])
        assert.equal(data.size, 1)
        assert.equal(data.countQuads(null, PAGE.page, RDF.nil, null), 1)

        series.pages = undefined
        assert.equal(series.pages, undefined)
        assert.equal(data.size, 0)
    })

    it("can be set to itself", () => {
        const data = store()
        const series = new PageSeries(`${base}#baking`, data, DataFactory)
        const { size } = data

        series.pages = series.pages
        assert.deepEqual(iris(series.pages), ["bread", "cake"])
        assert.equal(data.size, size)
    })

    it("keeps the nodes of a replaced list that something else refers to", () => {
        const data = new Store(new Parser().parse(`
            prefix page: <https://ns.rdf.link/page/>
            <https://example.org/a> page:parent _:list .
            <https://example.org/b> page:parent _:list .
            _:list <${RDF.first}> <https://example.org/home> ; <${RDF.rest}> <${RDF.nil}> .
        `))

        page("a", data).parents = undefined
        assert.deepEqual(iris(page("b", data).parents), ["home"])
    })
})

describe("Collection", () => {
    it("is not a page, and has the classes of its members", () => {
        const collection = new Collection(`${base}#articles`, store(), DataFactory)

        assert.ok(!(collection instanceof Page))
        assert.equal(collection.title.get("en"), "Articles")
        assert.deepEqual([...collection.memberTypes], [PAGE.Article])
        assert.deepEqual([...collection.members].map(member => member.value), [`${base}bread`, `${base}cake`])
    })
})

describe("CollectionPage", () => {
    it("is a page, with the collection it shows", () => {
        const page = new CollectionPage(`${base}articles`, store(), DataFactory)

        assert.ok(page instanceof Page)
        assert.equal(page.title.get("en"), "All articles")
        assert.equal(page.collection?.title.get("en"), "Articles")
        assert.equal(page.pageSize, 20)
    })

    it("can show a series", () => {
        const data = store()
        const page = new CollectionPage(`${base}baking`, data, DataFactory)

        page.collection = new PageSeries(`${base}#baking`, data, DataFactory)
        assert.equal(page.collection.title.get("en"), "Baking")
    })

    it("writes its page size as a positive integer", () => {
        const data = new Store()
        const page = new CollectionPage(`${base}new`, data, DataFactory)

        page.pageSize = 10
        assert.equal(page.pageSize, 10)
        assert.equal(data.countQuads(null, null, DataFactory.literal("10", DataFactory.namedNode(XSD.positiveInteger)), null), 1)
    })
})

describe("RobotsPage", () => {
    it("has the crawlers that may visit the site, and those that may not", () => {
        const page = new RobotsPage(`${base}robots.txt`, store(), DataFactory)

        assert.deepEqual([...page.allowedUserAgents], ["*"])
        assert.deepEqual([...page.disallowedUserAgents].sort(), ["CCBot", "GPTBot"])
    })
})

describe("Link", () => {
    it("is a page", () => {
        const link = new Link("https://example.com/friend", store(), DataFactory)

        assert.ok(link instanceof Page)
        assert.equal(link.title.get("en"), "A friend")
    })
})

describe("FeedPage", () => {
    it("is a collection page, with the collections it lists", () => {
        const page = new FeedPage(`${base}feed.xml`, store(), DataFactory)

        assert.ok(page instanceof CollectionPage)
        assert.deepEqual(iris(page.collections).sort(), ["#articles", "#baking"])
    })
})

describe("Author", () => {
    it("reads an author", () => {
        const author = new Author(`${base}#alex`, store(), DataFactory)

        assert.equal(author.name, "Alex Martin")
        assert.equal(author.bio.get("en"), "Bakes.")
        assert.equal(author.picture?.value, `${base}alex.jpg`)
        assert.deepEqual([...author.links], ["https://orcid.org/0000-0000-0000-0000"])
    })

    it("lists what it is the author of once each, stated in either direction", () => {
        const data = store()

        assert.deepEqual(iris(new Author(`${base}#alex`, data, DataFactory).authorOf), ["bread", "book"])
        assert.deepEqual([...new Author(`${base}#sam`, data, DataFactory).authorOf].map(node => node.termType).sort(), ["BlankNode", "NamedNode"])
    })
})
