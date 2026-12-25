import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { Author, Collection, Page, PageContribution, PageDataset, PageSeries } from "@rdf-link/object/page"
import { PAGE, RDF, XSD } from "@rdf-link/vocabulary"

const base = "https://example.org/"

const example = `
base <https://example.org/>
prefix page: <https://ns.rdf.link/page/>
prefix xsd: <http://www.w3.org/2001/XMLSchema#>

<bread>
    a page:Article ;
    page:url "/bread"^^xsd:anyURI ;
    page:title "Bread"@en, "Pain"@fr ;
    page:description "How to bake bread."@en ;
    page:author <#alex> ;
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
    page:version "1.1" ;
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
    page:series <#baking> ;
    page:related <cake> ;
    page:translation <pain> ;
    page:priorVersion [ page:version "1.0" ; page:url "/bread-1.0"^^xsd:anyURI ] ;
    page:isReplacedBy <sourdough> ;
.

<articles> a page:Collection ; page:title "Articles"@en ; page:memberType page:Article .

<#baking> page:title "Baking"@en ; page:description "Learn to bake."@en ; page:page ( <bread> <cake> ) .

<#alex>
    page:authorName "Alex Martin" ;
    page:authorBio "Bakes."@en ;
    page:authorPicture <alex.jpg> ;
    page:authorLink <https://orcid.org/0000-0000-0000-0000> ;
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

        assert.deepEqual(iris(pages.filter(page => page.termType === "NamedNode")).sort(), ["articles", "bread", "pain"])
        assert.deepEqual(pages.filter(page => page.termType === "BlankNode").map(page => page.url), ["/bread-1.0"])
    })

    it("lists collections, series, authors and contributions", () => {
        assert.deepEqual(iris(dataset().collections), ["articles"])
        assert.deepEqual(iris(dataset().series), ["#baking"])
        assert.deepEqual([...dataset().authors].map(author => author.name).sort(), ["Alex Martin", "Sam Jones"])
        assert.deepEqual([...dataset().contributions].map(contribution => contribution.author.name), ["Sam Jones"])
    })
})

describe("Page", () => {
    it("reads the properties shared with defaults", () => {
        const page = bread()

        assert.deepEqual(Object.fromEntries(page.title), { en: "Bread", fr: "Pain" })
        assert.equal(page.description.get("en"), "How to bake bread.")
        assert.equal(page.author?.name, "Alex Martin")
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
        assert.equal(page.bookmarked, false)
        assert.equal(page.icon, `${base}icon.svg`)
        assert.equal(page.image, `${base}bread.jpg`)
        assert.equal(page.imageDescription.get("en"), "A loaf of bread.")
        assert.deepEqual([...page.about], ["http://www.wikidata.org/entity/Q7802"])
        assert.deepEqual([...page.citations], ["https://example.com/book"])
        assert.deepEqual([...page.scripts], [`${base}bread.js`])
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
        assert.equal(page.series?.title.get("en"), "Baking")
        assert.equal(page.series?.description.get("en"), "Learn to bake.")
        assert.deepEqual(iris(page.series?.pages), ["bread", "cake"])
    })

    it("leaves what is not set undefined or empty", () => {
        const page = new Page(`${base}empty`, store(), DataFactory)

        assert.equal(page.url, undefined)
        assert.equal(page.inFeed, undefined)
        assert.equal(page.author, undefined)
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
        page.author = author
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
        assert.equal(page.author.name, "Alex Martin")
        assert.equal(page.outlineMaxLevel, 3)
        assert.equal(page.inFeed, false)
        assert.equal(page.dateIssued.toISOString(), "2026-01-02T10:30:00.000Z")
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
    it("is a page, with the classes of its members", () => {
        const collection = new Collection(`${base}articles`, store(), DataFactory)

        assert.ok(collection instanceof Page)
        assert.equal(collection.title.get("en"), "Articles")
        assert.deepEqual([...collection.memberTypes], [PAGE.Article])
    })
})

describe("Author", () => {
    it("reads an author", () => {
        const author = new Author(`${base}#alex`, store(), DataFactory)

        assert.equal(author.name, "Alex Martin")
        assert.equal(author.bio.get("en"), "Bakes.")
        assert.equal(author.picture, `${base}alex.jpg`)
        assert.deepEqual([...author.links], ["https://orcid.org/0000-0000-0000-0000"])
    })
})
