import { LiteralAs, LiteralFrom, NamedNodeAs, NamedNodeFrom, OptionalAs, OptionalFrom, SetFrom, TermAs, TermFrom, TermWrapper } from "@rdfjs/wrapper"
import { PAGE, RESOURCE } from "@rdf-link/vocabulary"
import { Describable } from "../resource/Describable.js"
import type { IIdentifiable } from "../resource/IIdentifiable.js"

/**
 * A set of things that pages can show (`page:Collection`), such as every article of a site. It is not a page: see `CollectionPage`.
 *
 * @see https://ns.rdf.link/page/Collection
 */
export class Collection extends Describable implements IIdentifiable {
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
     * The IRIs of the classes whose members the collection has (`page:memberType`), such as `page:Article`.
     */
    get memberTypes(): Set<string> {
        return SetFrom.subjectPredicate(this, PAGE.memberType, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * What is in the collection (`page:member`), in no order: pages, authors or anything else. Those of a series are in its `pages` instead, in order.
     */
    get members(): Set<TermWrapper> {
        return SetFrom.subjectPredicate(this, PAGE.member, TermAs.instance(TermWrapper), TermFrom.instance)
    }
}
