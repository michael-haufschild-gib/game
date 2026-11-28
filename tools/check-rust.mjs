import { parser } from "@lezer/rust";

function textOf(node, source) {
  return source.slice(node.from, node.to);
}

function isTest(attributes) {
  return attributes.some((value) => /^#\[\s*test\s*\]$/u.test(value));
}

function hasPanicExpectation(attributes) {
  return attributes.some((value) => /^#\[\s*should_panic\s*\(\s*expected\s*=/u.test(value));
}

function macroArguments(args, source) {
  const parts = [];
  let start = args.from + 1;
  for (let child = args.firstChild; child; child = child.nextSibling) {
    if (child.name === ",") {
      parts.push(source.slice(start, child.from).trim());
      start = child.to;
    }
  }
  parts.push(source.slice(start, args.to - 1).trim());
  return parts;
}

function trivialMacro(node, source) {
  const name = textOf(node, source).split("!")[0].trim().split("::").at(-1);
  const args = node.getChild("ParenthesizedTokens");
  if (!args) return false;
  const [actual, expected] = macroArguments(args, source);
  const literal = /^(?:true|false|[-+]?\d[\d_.]*(?:[uif]\d+)?|"(?:\\.|[^"\\])*")$/u;
  if (name === "assert") return literal.test(actual);
  if (name !== "assert_eq" && name !== "assert_ne") return false;
  return (literal.test(actual) && literal.test(expected)) ||
    (actual === expected && /^\w+$/u.test(actual));
}

function observed(body, source, report) {
  let found = false;
  body.cursor().iterate((cursor) => {
    if (["LineComment", "BlockComment", "FunctionItem"].includes(cursor.name)) return false;
    if (!["MacroInvocation", "MacroInvocationSemi", "CallExpression"].includes(cursor.name)) return;
    const expression = textOf(cursor.node, source);
    if (!/^(?:[\w:]+::)?assert(?:_\w+)?\s*[!(]/u.test(expression)) return;
    found = true;
    if (trivialMacro(cursor.node, source)) {
      report(cursor.from, "Assert an observed result against an independent expectation.");
    }
  });
  return found;
}

function inspectItem(node, source, report) {
  const attributes = node.getChildren("Attribute").map((item) => textOf(item, source));
  if (!isTest(attributes)) return;
  const fn = node.getChild("FunctionItem");
  if (!fn) return;
  if (attributes.some((value) => /^#\[\s*ignore\b/u.test(value))) {
    report(node.from, "A behavioral test must run in the ordinary suite.");
  }
  const body = fn.getChild("Block");
  if (body && !hasPanicExpectation(attributes) && !observed(body, source, report)) {
    report(fn.from, "Assert an observable result or use an assert_… helper.");
  }
}

export function checkRust(source, report) {
  parser.parse(source).iterate({
    enter(node) {
      if (node.name === "AttributeItem") inspectItem(node.node, source, report);
    }
  });
}
