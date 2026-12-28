import {
    type ILangString,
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
} from "@rdfjs/wrapper"
import { RDF, RESOURCE } from "@rdf-link/vocabulary"
import { File } from "../file/File.js"
import { Datable } from "./Datable.js"
import type { IDescribable } from "./IDescribable.js"
import type { IIdentifiable } from "./IIdentifiable.js"

/**
 * Something that can be referred to (`resource:Referenceable`), such as in a navigation: a page itself, or a reference, internal or external.
 *
 * @see https://ns.rdf.link/resource/Referenceable
 */
export class Referenceable extends Datable implements IDescribable, IIdentifiable {
    /**
     * The IRIs of its types (`rdf:type`), such as `page:Article` or `resource:ExternalReference`.
     */
    get types(): Set<string> {
        return SetFrom.subjectPredicate(this, RDF.type, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The image that stands for it where it is referred to (`resource:icon`).
     */
    get icon(): File | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.icon, TermAs.instance(File))
    }

    set icon(value: File | undefined) {
        OptionalAs.object(this, RESOURCE.icon, value, TermFrom.instance)
    }

    /**
     * What identifies it on its site (`resource:identifier`), such as `lorem`.
     */
    get identifier(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.identifier, LiteralAs.string)
    }

    set identifier(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.identifier, value, LiteralFrom.string)
    }

    /**
     * The titles (`resource:title`), by language tag, such as `en`.
     */
    get title(): Map<string, string> {
        return Mapping.languageDictionary(this, RESOURCE.title, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The descriptions (`resource:description`), by language tag, such as `en`.
     */
    get description(): Map<string, string> {
        return Mapping.languageDictionary(this, RESOURCE.description, LiteralAs.langTuple, LiteralFrom.langTuple)
    }

    /**
     * The words or phrases for its subjects (`resource:tag`), each with its language tag.
     */
    get tags(): Set<ILangString> {
        return SetFrom.subjectPredicate(this, RESOURCE.tag, LiteralAs.langString, LiteralFrom.langString)
    }
}
