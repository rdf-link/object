import { Reference } from "./Reference.js"

/**
 * A reference to something elsewhere (`resource:ExternalReference`), such as a page of another site. It is a resource of its own, with a URN, so its `dateCreated` is when it was added, not when what it is to was created.
 *
 * @see https://ns.rdf.link/resource/ExternalReference
 */
export class ExternalReference extends Reference {}
