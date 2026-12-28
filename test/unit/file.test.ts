import { DataFactory, Parser, Store } from "n3"
import assert from "node:assert"
import { describe, it } from "node:test"

import { File, FileDataset, Format } from "@rdf-link/object/file"

const base = "https://example.org/"

const example = `
base <https://example.org/>
prefix file: <https://ns.rdf.link/file/>
prefix resource: <https://ns.rdf.link/resource/>
prefix xsd: <http://www.w3.org/2001/XMLSchema#>

<photo.jpg> a file:File ; resource:url "/photo.jpg"^^xsd:anyURI ; resource:published true ; resource:dateModified "2026-01-03"^^xsd:date ; file:format file:Jpeg .
file:Jpeg file:mediaType "image/jpeg" ; file:extension "jpg", "jpeg" .

# Other things have an address too
<data> resource:url "/data"^^xsd:anyURI .

# A page can have formats too
<page> file:format file:Html .
`

const store = () => new Store(new Parser().parse(example))
const iris = (nodes: Iterable<{ value: string }>) => [...nodes].map(node => node.value.replace(base, ""))

describe("FileDataset", () => {
    it("lists files and formats once each, by type or by the properties they use", () => {
        const dataset = new FileDataset(store(), DataFactory)

        assert.deepEqual(iris(dataset.files), ["photo.jpg"])
        assert.deepEqual(iris(dataset.formats).sort(), ["https://ns.rdf.link/file/Html", "https://ns.rdf.link/file/Jpeg"])
    })
})

describe("File", () => {
    it("has a fixed address and a format", () => {
        const file = new File(`${base}photo.jpg`, store(), DataFactory)

        assert.equal(file.url, "/photo.jpg")
        assert.equal(file.published, true)
        assert.equal(file.dateModified?.text, "2026-01-03")
        assert.equal(file.format?.mediaType, "image/jpeg")
        assert.deepEqual([...file.format?.extensions ?? []].sort(), ["jpeg", "jpg"])
    })

    it("writes a new file", () => {
        const data = new Store()
        const file = new File(`${base}data.ttl`, data, DataFactory)

        file.format = new Format("https://ns.rdf.link/file/Turtle", data, DataFactory)
        file.format.mediaType = "text/turtle"
        file.format.extensions.add("ttl")
        assert.equal(file.format.mediaType, "text/turtle")
        assert.deepEqual([...file.format.extensions], ["ttl"])
    })
})
