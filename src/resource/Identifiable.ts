import { LiteralAs, LiteralFrom, OptionalAs, OptionalFrom, TermWrapper } from "@rdfjs/wrapper"
import { RESOURCE } from "@rdf-link/vocabulary"
import type { IIdentifiable } from "./IIdentifiable.js"

/**
 * Something with an identifier of its own on its site (`resource:Identifiable`).
 *
 * A class with another base, such as `File`, implements {@link IIdentifiable} instead.
 *
 * @see https://ns.rdf.link/resource/Identifiable
 */
export class Identifiable extends TermWrapper implements IIdentifiable {
    /**
     * What identifies it on its site (`resource:identifier`), such as `lorem`.
     */
    get identifier(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.identifier, LiteralAs.string)
    }

    set identifier(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.identifier, value, LiteralFrom.string)
    }
}
