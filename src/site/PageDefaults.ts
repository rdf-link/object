import { NamedNodeAs, NamedNodeFrom, SetFrom, TermAs, TermFrom } from "@rdfjs/wrapper"
import { SHACL, SITE } from "@rdf-link/vocabulary"
import { Page } from "../page/Page.js"
import { PageProperties } from "../page/PageProperties.js"

/**
 * Values for the properties that the pages of a site don't set (`site:PageDefaults`), given with the properties of the page ontology.
 *
 * Reading a page does not apply them. Those of a site are for all its pages, but for their {@link overrides}, which are for the pages they target.
 *
 * @see https://ns.rdf.link/site/PageDefaults
 */
export class PageDefaults extends PageProperties {
    /**
     * The defaults that replace these for the pages they target (`site:override`).
     */
    get overrides(): Set<PageDefaults> {
        return SetFrom.subjectPredicate(this, SITE.override, TermAs.instance(PageDefaults), TermFrom.instance)
    }

    /**
     * The IRIs of the classes of the pages that an override is for (`sh:targetClass`), such as `page:Article`.
     */
    get targetClasses(): Set<string> {
        return SetFrom.subjectPredicate(this, SHACL.targetClass, NamedNodeAs.string, NamedNodeFrom.string)
    }

    /**
     * The pages that an override is for (`sh:targetNode`). It comes before one for their class.
     */
    get targetNodes(): Set<Page> {
        return SetFrom.subjectPredicate(this, SHACL.targetNode, TermAs.instance(Page), TermFrom.instance)
    }
}
