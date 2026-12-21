export const SRLT = {
  // Test types
  RulesEvalTest: "http://www.w3.org/ns/sparql-rl-tests#RulesEvalTest",
  RulesPositiveSyntaxTest: "http://www.w3.org/ns/sparql-rl-tests#RulesPositiveSyntaxTest",
  RulesNegativeSyntaxTest: "http://www.w3.org/ns/sparql-rl-tests#RulesNegativeSyntaxTest",
  RulesPositiveWellFormednessTest: "http://www.w3.org/ns/sparql-rl-tests#RulesPositiveWellFormednessTest",
  RulesNegativeWellFormednessTest: "http://www.w3.org/ns/sparql-rl-tests#RulesNegativeWellFormednessTest",
  RulesPositiveStratificationTest: "http://www.w3.org/ns/sparql-rl-tests#RulesPositiveStratificationTest",
  RulesNegativeStratificationTest: "http://www.w3.org/ns/sparql-rl-tests#RulesNegativeStratificationTest",

  // Action properties
  data: "http://www.w3.org/ns/sparql-rl-tests#data",
  ruleset: "http://www.w3.org/ns/sparql-rl-tests#ruleset",
} as const;
