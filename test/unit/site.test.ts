import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { Page } from "@rdf-link/object/page"
import { PageDefaults, Site, SiteDataset } from "@rdf-link/object/site"
import { PAGE, RDF, SITE, XSD } from "@rdf-link/vocabulary"

const base = "https://example.org/"

const example = `
base <https://example.org/>
prefix file: <https://ns.rdf.link/file/>
prefix page: <https://ns.rdf.link/page/>
prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
prefix sh: <http://www.w3.org/ns/shacl#>
prefix site: <https://ns.rdf.link/site/>
prefix xsd: <http://www.w3.org/2001/XMLSchema#>

<#site>
    a site:Site ;
    site:url "https://example.org"^^xsd:anyURI ;
    site:title "Bakery"@en, "Boulangerie"@fr ;
    site:description "All about bread."@en ;
    site:author <#alex>, <#sam> ;
    site:copyrightNotice "© 2026 Alex Martin" ;
    site:codeLicense <https://spdx.org/licenses/MIT> ;
    site:repository <https://example.com/repository> ;
    site:favicon <favicon.svg> ;
    site:touchIcon <touch.png> ;
    site:logo <logo.svg> ;
    site:image <image.jpg> ;
    site:imageDescription "A bakery."@en ;
    site:themeColor "#0f4b69" ;
    site:stylesheet <a.css>, <b.css> ;
    site:headerNavigation ( <articles> <about> ) ;
    site:footerNavigation ( <feed.xml> ) ;
    site:searchFilter ( rdf:type page:author page:tag ) ;
    site:pageDefaults [
        page:inFeed false ; page:language "en" ; file:format file:Html, file:Turtle ;
        site:override [ sh:targetClass page:Article ; page:inFeed true ], [ sh:targetNode <about> ; page:inFeed true ]
    ] ;
    site:page <about>, <articles> ;
    site:feed <feed.xml> ;
    site:notFoundPage <404> ;
    site:robots <robots.txt> ;
    site:asset <logo.svg>, <photo.jpg> ;
    site:link <https://example.com/friend> ;
.

<#alex> page:authorName "Alex Martin" .
<#sam> page:authorName "Sam Jones" .
<about> page:title "About"@en .
<robots.txt> page:disallowedUserAgent "GPTBot", "CCBot" .
<feed.xml> page:collection <#articles> .
<#articles> page:memberType page:Article .

# Without a type
<#other> site:title "Other"@en .
`

const store = () => new Store(new Parser().parse(example))
const site = () => new Site(`${base}#site`, store(), DataFactory)
const iris = (nodes: Iterable<{ value: string }> | undefined) => [...nodes ?? []].map(node => node.value.replace(base, ""))

describe("SiteDataset", () => {
    it("lists sites once each, by type or by the properties they use", () => {
        assert.deepEqual(iris(new SiteDataset(store(), DataFactory).sites), ["#site", "#other"])
    })

    it("lists page defaults and their overrides once each", () => {
        assert.equal([...new SiteDataset(store(), DataFactory).pageDefaults].length, 3)
    })
})

describe("Site", () => {
    it("reads its description", () => {
        const s = site()

        assert.equal(s.url, "https://example.org")
        assert.deepEqual(Object.fromEntries(s.title), { en: "Bakery", fr: "Boulangerie" })
        assert.equal(s.description.get("en"), "All about bread.")
        assert.deepEqual([...s.authors].map(author => author.name), ["Alex Martin", "Sam Jones"])
        assert.equal(s.copyrightNotice, "© 2026 Alex Martin")
        assert.equal(s.codeLicense, "https://spdx.org/licenses/MIT")
        assert.equal(s.repository, "https://example.com/repository")
    })

    it("reads its appearance", () => {
        const s = site()

        assert.equal(s.favicon?.value, `${base}favicon.svg`)
        assert.equal(s.touchIcon?.value, `${base}touch.png`)
        assert.equal(s.logo?.value, `${base}logo.svg`)
        assert.equal(s.image?.value, `${base}image.jpg`)
        assert.equal(s.imageDescription.get("en"), "A bakery.")
        assert.equal(s.themeColor, "#0f4b69")
        assert.deepEqual(iris(s.stylesheets).sort(), ["a.css", "b.css"])
    })

    it("reads its lists in order", () => {
        const s = site()

        assert.deepEqual(iris(s.headerNavigation), ["articles", "about"])
        assert.equal(s.headerNavigation?.[1]?.title.get("en"), "About")
        assert.deepEqual(iris(s.footerNavigation), ["feed.xml"])
        assert.deepEqual([...s.searchFilters ?? []], [RDF.type, PAGE.author, PAGE.tag])
    })

    it("reads its pages and crawler rules", () => {
        const s = site()

        assert.deepEqual(iris(s.pages).sort(), ["about", "articles"])
        assert.deepEqual([...s.feed?.collections ?? []].flatMap(collection => [...collection.memberTypes]), [PAGE.Article])
        assert.equal(s.notFoundPage?.value, `${base}404`)
        assert.equal(s.robots?.value, `${base}robots.txt`)
        assert.deepEqual(iris(s.assets).sort(), ["logo.svg", "photo.jpg"])
        assert.deepEqual(iris(s.links), ["https://example.com/friend"])
        assert.deepEqual([...s.robots?.disallowedUserAgents ?? []].sort(), ["CCBot", "GPTBot"])
    })

    it("reads the defaults of its pages, and those for some", () => {
        const defaults = site().pageDefaults
        const overrides = [...defaults?.overrides ?? []]
        const articles = overrides.find(override => override.targetClasses.has(PAGE.Article))
        const about = overrides.find(override => override.targetNodes.size > 0)

        assert.equal(overrides.length, 2)
        assert.equal(defaults?.inFeed, false)
        assert.equal(defaults?.languageTag, "en")
        assert.deepEqual(iris(defaults?.formats), ["https://ns.rdf.link/file/Html", "https://ns.rdf.link/file/Turtle"])
        assert.equal(articles?.inFeed, true)
        assert.equal(articles?.languageTag, undefined)
        assert.deepEqual(iris(about?.targetNodes), ["about"])
    })

    it("writes a new site", () => {
        const data = new Store()
        const s = new Site(`${base}#site`, data, DataFactory)
        const about = new Page(`${base}about`, data, DataFactory)
        const defaults = new PageDefaults(DataFactory.blankNode(), data, DataFactory)
        const override = new PageDefaults(DataFactory.blankNode(), data, DataFactory)

        override.targetClasses.add(PAGE.Article)
        override.targetNodes.add(about)
        override.inFeed = true
        defaults.overrides.add(override)
        s.url = "https://example.org"
        s.title.set("en", "Bakery")
        s.pages.add(about)
        s.headerNavigation = [about]
        s.searchFilters = [PAGE.author, PAGE.tag]
        s.pageDefaults = defaults

        assert.ok(data.has(DataFactory.quad(
            DataFactory.namedNode(`${base}#site`),
            DataFactory.namedNode(SITE.url),
            DataFactory.literal("https://example.org", DataFactory.namedNode(XSD.anyURI)),
        )))
        assert.deepEqual(iris(s.pages), ["about"])
        assert.deepEqual(iris(s.headerNavigation), ["about"])
        assert.deepEqual([...s.searchFilters], [PAGE.author, PAGE.tag])
        assert.equal([...s.pageDefaults?.overrides ?? []][0]?.inFeed, true)
    })
})
