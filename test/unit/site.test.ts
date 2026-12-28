import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { File } from "@rdf-link/object/file"
import { Page, PageSeries } from "@rdf-link/object/page"
import { ExternalReference } from "@rdf-link/object/resource"
import { Site, SiteDataset } from "@rdf-link/object/site"
import { PAGE, RDF, RESOURCE, SITE, XSD } from "@rdf-link/vocabulary"

const base = "https://example.org/"

const example = `
base <https://example.org/>
prefix file: <https://ns.rdf.link/file/>
prefix resource: <https://ns.rdf.link/resource/>
prefix page: <https://ns.rdf.link/page/>
prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
prefix site: <https://ns.rdf.link/site/>
prefix xsd: <http://www.w3.org/2001/XMLSchema#>

<#site>
    a site:Site ;
    site:url "https://example.org"^^xsd:anyURI ;
    site:namespacePrefix "bakery" ;
    site:namespaceUri "https://example.org/"^^xsd:anyURI ;
    resource:title "Bakery"@en, "Boulangerie"@fr ;
    resource:description "All about bread."@en ;
    site:author <#alex>, <#sam> ;
    site:copyrightNotice "© 2026 Alex Martin" ;
    site:codeLicense <https://spdx.org/licenses/MIT> ;
    resource:gitSourceControlUri "https://example.com/repository"^^xsd:anyURI ;
    site:favicon <favicon.svg> ;
    site:touchIcon <touch.png> ;
    site:logo <logo.svg> ;
    site:image <image.jpg> ;
    site:imageDescription "A bakery."@en ;
    site:themeColor "#0f4b69" ;
    site:script <a.js>, <b.js> ;
    site:stylesheet <a.css>, <b.css> ;
    site:headerNavigation ( <articles> <about> ) ;
    site:footerNavigation ( <feed.xml> <urn:link:bakery:friend> ) ;
    site:searchFilter ( rdf:type page:author resource:tag ) ;
    site:page <about>, <articles> ;
    site:feed <feed.xml> ;
    site:notFoundPage <404> ;
    site:robots <robots.txt> ;
    site:asset <logo.svg>, <photo.jpg> ;
    site:reference <urn:link:bakery:friend> ;
.

<#alex> a page:Author ; resource:identifier "alex" ; page:authorName "Alex Martin" .
<#sam> page:authorName "Sam Jones" .
<urn:link:bakery:friend> a resource:ExternalReference ; resource:target <https://example.com/friend> .
<about> resource:url "/about"^^xsd:anyURI ; resource:title "About"@en .
<robots.txt> page:disallowedUserAgent "GPTBot", "CCBot" .
<feed.xml> page:collection <#articles> .
<#articles> a page:Collection ; resource:identifier "articles" ; page:memberType page:Article .
<#basics> a page:PageSeries ; resource:identifier "basics" .

# Without a type
<#other> site:themeColor "#fff" .
`

const store = () => new Store(new Parser().parse(example))
const site = () => new Site(`${base}#site`, store(), DataFactory)
const iris = (nodes: Iterable<{ value: string }> | undefined) => [...nodes ?? []].map(node => node.value.replace(base, ""))

describe("SiteDataset", () => {
    it("lists sites once each, by type or by the properties they use", () => {
        assert.deepEqual(iris(new SiteDataset(store(), DataFactory).sites), ["#site", "#other"])
    })
})

describe("Site", () => {
    it("reads its description", () => {
        const s = site()

        assert.equal(s.url, "https://example.org")
        assert.equal(s.namespacePrefix, "bakery")
        assert.equal(s.namespaceUri, "https://example.org/")
        assert.equal(s.iri("about"), "https://example.org/about")
        assert.deepEqual(Object.fromEntries(s.title), { en: "Bakery", fr: "Boulangerie" })
        assert.equal(s.description.get("en"), "All about bread.")
        assert.deepEqual([...s.authors].map(author => author.name), ["Alex Martin", "Sam Jones"])
        assert.equal(s.copyrightNotice, "© 2026 Alex Martin")
        assert.equal(s.codeLicense, "https://spdx.org/licenses/MIT")
        assert.equal(s.gitSourceControlUri, "https://example.com/repository")
    })

    it("reads its appearance", () => {
        const s = site()

        assert.equal(s.favicon?.value, `${base}favicon.svg`)
        assert.equal(s.touchIcon?.value, `${base}touch.png`)
        assert.equal(s.logo?.value, `${base}logo.svg`)
        assert.equal(s.image?.value, `${base}image.jpg`)
        assert.equal(s.imageDescription.get("en"), "A bakery.")
        assert.equal(s.themeColor, "#0f4b69")
        assert.deepEqual(iris(s.scripts).sort(), ["a.js", "b.js"])
        assert.deepEqual(iris(s.stylesheets).sort(), ["a.css", "b.css"])
    })

    it("reads its lists in order", () => {
        const s = site()

        assert.deepEqual(iris(s.headerNavigation), ["articles", "about"])
        assert.equal(s.headerNavigation?.[1]?.title.get("en"), "About")
        assert.deepEqual(iris(s.footerNavigation), ["feed.xml", "urn:link:bakery:friend"])
        assert.deepEqual(s.footerNavigation?.map(item => item instanceof ExternalReference), [false, true])
        assert.deepEqual([...s.searchFilters ?? []], [RDF.type, PAGE.author, RESOURCE.tag])
    })

    it("reads its pages and crawler rules", () => {
        const s = site()

        assert.deepEqual(iris(s.pages).sort(), ["about", "articles"])
        assert.deepEqual([...s.feed?.collections ?? []].flatMap(collection => [...collection.memberTypes]), [PAGE.Article])
        assert.equal(s.notFoundPage?.value, `${base}404`)
        assert.equal(s.robots?.value, `${base}robots.txt`)
        assert.deepEqual(iris(s.assets).sort(), ["logo.svg", "photo.jpg"])
        assert.deepEqual(iris(s.references), ["urn:link:bakery:friend"])
        assert.deepEqual([...s.robots?.disallowedUserAgents ?? []].sort(), ["CCBot", "GPTBot"])
    })

    it("lists what it publishes: its pages, and its files", () => {
        const things = [...site().publishables]

        assert.deepEqual(iris(things).sort(), ["404", "about", "articles", "feed.xml", "logo.svg", "photo.jpg", "robots.txt"])
        assert.deepEqual(iris(things.filter(thing => thing instanceof File)).sort(), ["logo.svg", "photo.jpg"])
    })

    it("finds a page by its address, and an author or a collection by its identifier", () => {
        const s = site()

        assert.deepEqual([s.page("/about")?.title.get("en"), s.page("/missing")], ["About", undefined])
        assert.deepEqual([s.author("alex")?.name, s.author("articles")], ["Alex Martin", undefined])
        assert.equal(s.collection("articles")?.value, `${base}#articles`)
        assert.ok(s.collection("basics") instanceof PageSeries)
    })

    it("has a full address for a path, and a path for a full address", () => {
        assert.equal(site().absolute("/about"), "https://example.org/about")
        assert.equal(site().absolute("https://example.com/friend"), "https://example.com/friend")
        assert.equal(site().local("https://example.org/about"), "/about")
        assert.equal(site().local("https://example.org.uk/about"), "https://example.org.uk/about")
    })

    it("writes a new site", () => {
        const data = new Store()
        const s = new Site(`${base}#site`, data, DataFactory)
        const about = new Page(`${base}about`, data, DataFactory)

        s.url = "https://example.org"
        s.title.set("en", "Bakery")
        s.pages.add(about)
        s.headerNavigation = [about]
        s.searchFilters = [PAGE.author, RESOURCE.tag]

        assert.ok(data.has(DataFactory.quad(
            DataFactory.namedNode(`${base}#site`),
            DataFactory.namedNode(SITE.url),
            DataFactory.literal("https://example.org", DataFactory.namedNode(XSD.anyURI)),
        )))
        assert.deepEqual(iris(s.pages), ["about"])
        assert.deepEqual(iris(s.headerNavigation), ["about"])
        assert.deepEqual([...s.searchFilters], [PAGE.author, RESOURCE.tag])
    })
})
