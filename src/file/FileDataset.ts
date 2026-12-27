import { DatasetWrapper } from "@rdfjs/wrapper"
import { FILE } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { File } from "./File.js"
import { Format } from "./Format.js"

/**
 * A dataset that holds files described with RDF Link terms.
 *
 * @see https://ns.rdf.link/file/
 */
export class FileDataset extends DatasetWrapper {
    /**
     * The files in the dataset: instances of `file:File`, and subjects of `file:url`.
     *
     * `file:format` is not enough to find a file, as pages can have it too.
     */
    get files(): Iterable<File> {
        return distinct([
            this.instancesOf(FILE.File, File),
            this.subjectsOf(FILE.url, File),
        ])
    }

    /**
     * The formats in the dataset: instances of `file:Format`, subjects of `file:mediaType` or `file:extension`, and objects of `file:format`.
     */
    get formats(): Iterable<Format> {
        return distinct([
            this.instancesOf(FILE.Format, Format),
            this.subjectsOf(FILE.mediaType, Format),
            this.subjectsOf(FILE.extension, Format),
            this.objectsOf(FILE.format, Format),
        ])
    }
}
