// No assertion-count score. Reject examples that can only test their own fixtures.
const testNames = new Set(["it", "test"]);
const equality = new Set(["equal", "strictEqual", "deepEqual", "deepStrictEqual",
  "notEqual", "notStrictEqual", "notDeepEqual", "notDeepStrictEqual"]);

function callName(node) {
  if (node.type === "Identifier") return node.name;
  if (node.type === "MemberExpression" && !node.computed) {
    // An object without a name (a regex literal, a call result) leaves the
    // whole call unnamed: `/open/u.test(x)` is not a node:test case.
    const object = callName(node.object);
    return object && object + "." + node.property.name;
  }
  return "";
}

function isStatic(node) {
  if (!node) return false;
  switch (node.type) {
    case "Literal": return true;
    case "UnaryExpression": return isStatic(node.argument);
    case "BinaryExpression": return isStatic(node.left) && isStatic(node.right);
    case "ArrayExpression": return node.elements.every(isStatic);
    case "ObjectExpression":
      return node.properties.every((entry) => !entry.computed && isStatic(entry.value));
    default: return false;
  }
}

function isAssertion(name) {
  return name === "assert" || name.startsWith("assert.") || name.startsWith("t.assert.") ||
    /^assert[A-Z]/u.test(name);
}

function vacuous(node, name, source) {
  const [left, right] = node.arguments;
  if (["assert", "assert.ok", "t.assert.ok"].includes(name)) return isStatic(left);
  if (!equality.has(name.split(".").at(-1)) || !left || !right) return false;
  return (isStatic(left) && isStatic(right)) || (left.type === "Identifier" && source.getText(left) === source.getText(right));
}

function start(call, name, tests, context) {
  if (/^(?:it|test)\.(?:skip|todo|only)$/u.test(name)) {
    context.report({ node: call, message: "Exercise this test in the ordinary run." });
  }
  if (testNames.has(name)) tests.push({ call, asserted: false });
}

export const behavioralAssertions = {
  meta: { type: "problem", schema: [] },
  create(context) {
    const tests = [];
    return {
      CallExpression(node) {
        const name = callName(node.callee);
        start(node, name, tests, context);
        if (!tests.length || !isAssertion(name)) return;
        tests.at(-1).asserted = true;
        if (vacuous(node, name, context.sourceCode)) {
          context.report({ node, message: "Assert an observed result against an independent expectation." });
        }
      },
      "CallExpression:exit"(node) {
        if (tests.at(-1)?.call !== node) return;
        if (!tests.pop().asserted) {
          context.report({ node, message: "Observe behavior with node:assert or an assert… helper." });
        }
      }
    };
  }
};
