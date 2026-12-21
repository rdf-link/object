export const SHT = {
  // Test types
  Validate: "http://www.w3.org/ns/shacl-test#Validate",
  Infer: "http://www.w3.org/ns/shacl-test#Infer",
  EvalNodeExpr: "http://www.w3.org/ns/shacl-test#EvalNodeExpr",
  EvalOrder: "http://www.w3.org/ns/shacl-test#EvalOrder",

  // Results
  Failure: "http://www.w3.org/ns/shacl-test#Failure",

  // Statuses
  approved: "http://www.w3.org/ns/shacl-test#approved",
  proposed: "http://www.w3.org/ns/shacl-test#proposed",
  rejected: "http://www.w3.org/ns/shacl-test#rejected",

  // Conformance criteria (SHACL 1.2)
  Core: "http://www.w3.org/ns/shacl-test#Core",
  InferenceRules: "http://www.w3.org/ns/shacl-test#InferenceRules",
  NodeExpr: "http://www.w3.org/ns/shacl-test#NodeExpr",
  SPARQLValidation: "http://www.w3.org/ns/shacl-test#SPARQLValidation",
  SPARQLNodeExpr: "http://www.w3.org/ns/shacl-test#SPARQLNodeExpr",
  SPARQLCustomFunctions: "http://www.w3.org/ns/shacl-test#SPARQLCustomFunctions",
  SRLEvaluation: "http://www.w3.org/ns/shacl-test#SRLEvaluation",
  SRLSyntax: "http://www.w3.org/ns/shacl-test#SRLSyntax",

  // Ordering contexts (SHACL 1.2 UI)
  PresentationOrder: "http://www.w3.org/ns/shacl-test#PresentationOrder",
  RoleSelection: "http://www.w3.org/ns/shacl-test#RoleSelection",
  TableColumnOrder: "http://www.w3.org/ns/shacl-test#TableColumnOrder",

  // EARL outcome for partial compliance
  partial: "http://www.w3.org/ns/shacl-test#partial",

  // Action properties
  dataGraph: "http://www.w3.org/ns/shacl-test#dataGraph",
  shapesGraph: "http://www.w3.org/ns/shacl-test#shapesGraph",
  nodeExpr: "http://www.w3.org/ns/shacl-test#nodeExpr",
  focusNode: "http://www.w3.org/ns/shacl-test#focusNode",
  ignoreOrder: "http://www.w3.org/ns/shacl-test#ignoreOrder",
  orderingContext: "http://www.w3.org/ns/shacl-test#orderingContext",
  nodeShape: "http://www.w3.org/ns/shacl-test#nodeShape",
  propertyRole: "http://www.w3.org/ns/shacl-test#propertyRole",
  propertyShape: "http://www.w3.org/ns/shacl-test#propertyShape",
} as const;
