import type { Literal } from "@rdfjs/types"
import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { Format } from "@rdf-link/object/file"
import { Author, Collection, CollectionPage, FeedPage, Page, PageContribution, PageDataset, PageSeries, RobotsPage } from "@rdf-link/object/page"
import { ExternalReference, InternalReference, Reference, Referenceable } from "@rdf-link/object/resource"
import { FILE, PAGE, RDF, RESOURCE, XSD } from "@rdf-link/vocabulary"

const base = "https://example.org/"

const example = `
base <https://example.org/>
prefix file: <https://ns.rdf.link/file/>
prefix page: <https://ns.rdf.link/page/>
prefix resource: <https://ns.rdf.link/resource/>
prefix xsd: <http://www.w3.org/2001/XMLSchema#>

<bread>
    a page:Article ;
    resource:url "/bread"^^xsd:anyURI ;
    resource:title "Bread"@en, "Pain"@fr ;
    resource:description "How to bake bread."@en ;
    page:author <#alex>, <#sam> ;
    resource:language "en" ;
    page:status page:Stable ;
    page:headingStyle page:Numbered ;
    page:outlineMinLevel 2 ;
    page:outlineMaxLevel 4 ;
    resource:published true ;
    page:inFeed false ;
    page:inSearch true ;
    page:inSitemap true ;
    page:bookmarked false ;
    file:format file:Html, file:Turtle ;
    page:content <bread.md> ;
    resource:identifier "bread" ;
    resource:versionNumber "1.1" ;
    resource:version <bread/1.1>, <bread/1.0> ;
    resource:versionHistory ( <bread/1.1> <bread/1.0> ) ;
    resource:changelog <urn:link:example:friend> ;
    page:template "recipe" ;
    resource:dateCreated "2026-01-01"^^xsd:date ;
    resource:dateIssued "2026-01-02T10:30:00Z"^^xsd:dateTime ;
    resource:dateModified "2026-01-03"^^xsd:date ;
    resource:icon <icon.svg> ;
    page:image <bread.jpg> ;
    page:imageDescription "A loaf of bread."@en ;
    resource:tag "baking"@en, "flour"@en, "farine"@fr ;
    page:about <http://www.wikidata.org/entity/Q7802> ;
    page:citation <https://example.com/book> ;
    page:script <bread.js> ;
    page:contribution [ page:author <#sam> ; resource:description "Reviewed the recipe."@en ] ;
    page:breadcrumb ( <home> <articles> ) ;
    page:series <#baking>, <#basics> ;
    page:related <cake>, <urn:link:example:friend> ;
    resource:translation <pain> ;
    resource:version <bread/1.1>, <bread/1.0> ;
    resource:isReplacedBy <sourdough> ;
.

<bread/1.1> resource:versionOf <bread> ; resource:versionNumber "1.1" ; resource:priorVersion <bread/1.0> .
<bread/1.0> a page:Page ; resource:versionOf <bread> ; resource:versionNumber "1.0" .

<articles> a page:CollectionPage ; resource:title "All articles"@en ; page:collection <#articles> ; page:pageSize 20 .

<feed.xml> a page:FeedPage ; page:collection <#articles>, <#baking> .

<robots.txt> file:format file:Text ; page:allowedUserAgent "*" ; page:disallowedUserAgent "GPTBot", "CCBot" .

<urn:link:example:friend> a resource:ExternalReference ; resource:title "A friend"@en ; resource:target <https://example.com/friend> ; resource:icon <friend.svg> ; resource:tag "baking"@en .

<urn:uuid:6f1f3b0e-8f2f-4d3e-9b1a-2f6d5c4b3a21> a resource:InternalReference ; resource:target <#rising> ; resource:dateCreated "2026-01-04"^^xsd:date .

# A page has an address, but not all that has one is a page
<#place> resource:url "/place"^^xsd:anyURI .

<#articles> a page:Collection ; resource:title "Articles"@en ; page:memberType page:Article ; page:member <bread>, <cake> .

<#baking> resource:title "Baking"@en ; resource:description "Learn to bake."@en ; page:page ( <bread> <cake> ) .

<#basics> a page:PageSeries ; resource:title "Basics"@en ; page:page ( <bread> ) .

<#alex>
    page:authorName "Alex Martin" ;
    page:authorBio "Bakes."@en ;
    page:authorPicture <alex.jpg> ;
    page:authorLink <https://orcid.org/0000-0000-0000-0000> ;
    page:authorOf <bread>, <book> ;
.

<#sam> page:authorName "Sam Jones" .

# Only a property that other things have too
<#untitled> resource:title "Untitled"@en .

# Without a type
<cake> page:inFeed true .
`

const store = () => new Store(new Parser().parse(example))
const dataset = () => new PageDataset(store(), DataFactory)
const iris = (nodes: Iterable<{ value: string }> | undefined) => [...nodes ?? []].map(node => node.value.replace(base, ""))
const bread = () => new Page(`${base}bread`, store(), DataFactory)

describe("PageDataset", () => {
    it("lists pages once each, by type or by the properties they use", () => {
        const pages = [...dataset().pages]

        assert.deepEqual(iris(pages.filter(page => page.termType === "NamedNode")).sort(), ["articles", "bread", "bread/1.0", "cake", "feed.xml", "robots.txt"])
        assert.equal(pages.filter(page => page.termType === "BlankNode").length, 0)
    })

    it("lists collections, series, authors and contributions", () => {
        assert.deepEqual(iris(dataset().collections).sort(), ["#articles", "#baking", "#basics"])
        assert.deepEqual(iris(dataset().series).sort(), ["#baking", "#basics"])
        assert.deepEqual([...dataset().authors].map(author => author.name).sort(), ["Alex Martin", "Sam Jones"])
        assert.deepEqual([...dataset().contributions].map(contribution => contribution.author.name), ["Sam Jones"])
    })
})

describe("Reference", () => {
    it("is a resource of its own, apart from what it is to", () => {
        const [internal, external] = [...dataset().references]

        assert.ok(external instanceof ExternalReference && external instanceof Reference && external instanceof Referenceable && !(external instanceof Page))
        assert.deepEqual([external.value, external.target, external.title.get("en")], ["urn:link:example:friend", "https://example.com/friend", "A friend"])
        assert.deepEqual([external.icon?.value, [...external.tags].map(({ string }) => string)], [`${base}friend.svg`, ["baking"]])
        assert.ok(internal instanceof InternalReference && !(internal instanceof ExternalReference))
        assert.deepEqual([internal.target, internal.dateCreated?.text], [`${base}#rising`, "2026-01-04"])
    })

    it("can be what a page refers to, as can another page", () => {
        const related = [...bread().related]
        const page = related.find(({ value }) => value === `${base}cake`)
        const reference = related.find(({ value }) => value.startsWith("urn:"))

        assert.ok(page instanceof Page && page instanceof Referenceable)
        assert.ok(!(page instanceof Reference))
        assert.ok(reference instanceof ExternalReference)
    })
})

describe("Page", () => {
    it("reads its title, and how it shows", () => {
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
        assert.equal(page.identifier, "bread")
        assert.equal(page.versionNumber, "1.1")
        assert.deepEqual(iris(page.versions).sort(), ["bread/1.0", "bread/1.1"])
        assert.deepEqual(iris(page.versionHistory), ["bread/1.1", "bread/1.0"])
        assert.deepEqual([page.versionHistory?.[1]?.versionOf?.value, page.versionHistory?.[1]?.versionNumber], [page.value, "1.0"])
        assert.ok(page.changelog instanceof ExternalReference)
        assert.equal(page.template, "recipe")
        assert.equal(page.content?.value, `${base}bread.md`)
        assert.deepEqual(iris(page.formats), ["https://ns.rdf.link/file/Html", "https://ns.rdf.link/file/Turtle"])
        assert.equal(page.bookmarked, false)
        assert.equal(page.icon?.value, `${base}icon.svg`)
        assert.equal(page.image?.value, `${base}bread.jpg`)
        assert.equal(page.imageDescription.get("en"), "A loaf of bread.")
        assert.deepEqual([...page.about], ["http://www.wikidata.org/entity/Q7802"])
        assert.deepEqual(iris(page.citations), ["https://example.com/book"])
        assert.deepEqual(iris(page.scripts), ["bread.js"])
    })

    it("writes dates with or without a time", () => {
        const data = new Store()
        const page = new Page(`${base}bread`, data, DataFactory)
        const written = () => data.getObjects(`${base}bread`, RESOURCE.dateIssued, null).map(term => [term.value, (term as Literal).datatype.value.split("#")[1]])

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
    })

    it("reads several tags in one language", () => {
        assert.deepEqual([...bread().tags].map(tag => `${tag.string}@${tag.lang}`).sort(), ["baking@en", "farine@fr", "flour@en"])
    })

    it("reads related pages", () => {
        const page = bread()

        assert.deepEqual(iris(page.breadcrumb), ["home", "articles"])
        assert.deepEqual(iris(page.related).sort(), ["cake", "urn:link:example:friend"])
        assert.deepEqual(iris(page.translations), ["pain"])
        assert.deepEqual(iris(page.replacedBy), ["sourdough"])
        assert.deepEqual(iris(page.priorVersions), [])
        assert.deepEqual([...page.versions].map(version => iris(version.priorVersions)).sort(), [[], ["bread/1.0"]])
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
        assert.equal(page.breadcrumb, undefined)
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
            DataFactory.namedNode(RESOURCE.url),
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
prefix resource: <https://ns.rdf.link/resource/>
            <https://example.org/a> page:breadcrumb _:list .
            <https://example.org/b> page:breadcrumb _:list .
            _:list <${RDF.first}> <https://example.org/home> ; <${RDF.rest}> <${RDF.nil}> .
        `))

        page("a", data).breadcrumb = undefined
        assert.deepEqual(iris(page("b", data).breadcrumb), ["home"])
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

describe("FeedPage", () => {
    it("is a collection page, with the collections it lists", () => {
        const page = new FeedPage(`${base}feed.xml`, store(), DataFactory)

        assert.ok(page instanceof CollectionPage)
        assert.deepEqual(iris(page.collections).sort(), ["#articles", "#baking"])
    })

    it("is a file too, like robots.txt, with a single format", () => {
        const robots = new RobotsPage(`${base}robots.txt`, store(), DataFactory)

        assert.equal(robots.format?.value, FILE.Text)
        robots.format = new Format(FILE.Html, robots.dataset, DataFactory)
        assert.deepEqual([...robots.formats].map(({ value }) => value), [FILE.Html])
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
