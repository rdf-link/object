import { NamedNodeAs, NamedNodeFrom, OptionalAs, OptionalFrom } from "@rdfjs/wrapper"
import { RESOURCE } from "@rdf-link/vocabulary"
import { Referenceable } from "./Referenceable.js"

/**
 * Something that leads to something else (`resource:Reference`), its target. It is a resource of its own, with a URN, so its title, icon and dates are its own rather than those of its target.
 *
 * @see https://ns.rdf.link/resource/Reference
 */
export class Reference extends Referenceable {
    /**
     * The IRI of what a reference is to (`resource:target`), such as a page.
     */
    get target(): string | undefined {
        return OptionalFrom.subjectPredicate(this, RESOURCE.target, NamedNodeAs.string)
    }

    set target(value: string | undefined) {
        OptionalAs.object(this, RESOURCE.target, value, NamedNodeFrom.string)
    }
}
