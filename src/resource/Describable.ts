import { type ILangString, LiteralAs, LiteralFrom, Mapping, SetFrom, TermWrapper } from "@rdfjs/wrapper"
import { RESOURCE } from "@rdf-link/vocabulary"
import type { IDescribable } from "./IDescribable.js"

/**
 * Something with a title, a description and tags (`resource:Describable`).
 *
 * A class with another base, such as `Page`, implements {@link IDescribable} instead.
 *
 * @see https://ns.rdf.link/resource/Describable
 */
export class Describable extends TermWrapper implements IDescribable {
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
