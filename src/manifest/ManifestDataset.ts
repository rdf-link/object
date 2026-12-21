import { DatasetWrapper } from "@rdfjs/wrapper"
import { MF, SHT } from "@rdf-link/vocabulary"
import { distinct } from "../internal/distinct.js"
import { Manifest } from "./Manifest.js"
import { ManifestEntry } from "./ManifestEntry.js"

/**
 * A dataset that holds one or more test manifest documents.
 */
export class ManifestDataset extends DatasetWrapper {
    /**
     * The manifests in the dataset: instances of `mf:Manifest` and subjects of `mf:entries` or `mf:include`.
     */
    get manifests(): Iterable<Manifest> {
        return distinct([
            this.instancesOf(MF.Manifest, Manifest),
            this.subjectsOf(MF.entries, Manifest),
            this.subjectsOf(MF.include, Manifest),
        ])
    }

    /**
     * The tests in the dataset, whether or not a manifest lists them: instances of `sht:Validate`, `sht:Infer`, `sht:EvalNodeExpr` or `sht:EvalOrder`, and subjects of `mf:action` or `mf:result`.
     */
    get entries(): Iterable<ManifestEntry> {
        return distinct([
            this.instancesOf(SHT.Validate, ManifestEntry),
            this.instancesOf(SHT.Infer, ManifestEntry),
            this.instancesOf(SHT.EvalNodeExpr, ManifestEntry),
            this.instancesOf(SHT.EvalOrder, ManifestEntry),
            this.subjectsOf(MF.action, ManifestEntry),
            this.subjectsOf(MF.result, ManifestEntry),
        ])
    }
}
