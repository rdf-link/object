export const EARL = {
  // Classes
  Assertion: "http://www.w3.org/ns/earl#Assertion",
  Assertor: "http://www.w3.org/ns/earl#Assertor",
  Software: "http://www.w3.org/ns/earl#Software",
  TestResult: "http://www.w3.org/ns/earl#TestResult",
  TestSubject: "http://www.w3.org/ns/earl#TestSubject",

  // Properties
  assertedBy: "http://www.w3.org/ns/earl#assertedBy",
  info: "http://www.w3.org/ns/earl#info",
  mode: "http://www.w3.org/ns/earl#mode",
  outcome: "http://www.w3.org/ns/earl#outcome",
  result: "http://www.w3.org/ns/earl#result",
  subject: "http://www.w3.org/ns/earl#subject",
  test: "http://www.w3.org/ns/earl#test",

  // Outcomes
  passed: "http://www.w3.org/ns/earl#passed",
  failed: "http://www.w3.org/ns/earl#failed",
  cantTell: "http://www.w3.org/ns/earl#cantTell",
  inapplicable: "http://www.w3.org/ns/earl#inapplicable",
  untested: "http://www.w3.org/ns/earl#untested",

  // Modes
  automatic: "http://www.w3.org/ns/earl#automatic",
  manual: "http://www.w3.org/ns/earl#manual",
  semiAuto: "http://www.w3.org/ns/earl#semiAuto",
  undisclosed: "http://www.w3.org/ns/earl#undisclosed",
  unknownMode: "http://www.w3.org/ns/earl#unknownMode",
} as const;
