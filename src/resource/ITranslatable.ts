/**
 * Something written in a language (`resource:Translatable`), such as a page. Its translations are things of the same kind.
 *
 * @see https://ns.rdf.link/resource/Translatable
 */
export interface ITranslatable {
    /** The tag of the language it is written in (`resource:language`), such as `en` or `pt-BR`. */
    languageTag: string | undefined
    /** Those with the same content in another language. */
    readonly translations: Set<ITranslatable>
}
