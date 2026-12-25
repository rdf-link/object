import { NamedNodeAs, NamedNodeFrom, OptionalAs, OptionalFrom } from "@rdfjs/wrapper"
import { SITE } from "@rdf-link/vocabulary"
import { PageProperties } from "../page/PageProperties.js"

/**
 * Values for the properties that the pages of a site don't set (`site:Defaults`), given with the properties of the page ontology.
 *
 * Reading a page does not apply them: compare {@link pageType} with the types of the page.
 *
 * @see https://ns.rdf.link/site/Defaults
 */
export class Defaults extends PageProperties {
    /**
     * The IRI of the class of the pages the defaults apply to (`site:pageType`), such as `page:Article`, or `undefined` if they apply to every page.
     */
    get pageType(): string | undefined {
        return OptionalFrom.subjectPredicate(this, SITE.pageType, NamedNodeAs.string)
    }

    set pageType(value: string | undefined) {
        OptionalAs.object(this, SITE.pageType, value, NamedNodeFrom.string)
    }
}
