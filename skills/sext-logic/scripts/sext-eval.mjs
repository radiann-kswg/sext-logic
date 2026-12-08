#!/usr/bin/env node
// Evaluate a six-valued (0..5, mod 6) expression with the package's own functions.
// Usage: node sext-eval.mjs "<expression>" [name=0..5|false..true|red..magenta ...] [--json]
// Variables left unassigned are enumerated as a table over 0..5.
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import * as sext from '../../../js/sext.js';

const MAX_FREE_VARIABLES = 3;
const STATES = [0, 1, 2, 3, 4, 5];
// The words are the values of LET_K+ (F, F0, n, b, T0, T), one reading of the same integers.
const WORDS = ['false', 'false0', 'neither', 'both', 'true0', 'true'];
// The six colours of light name the same integers for the ring operations.
const COLOURS = ['red', 'yellow', 'green', 'cyan', 'blue', 'magenta'];
const 色 = ['赤', '黄', '緑', 'シアン', '青', 'マゼンタ'];
const VALUES = Object.fromEntries(STATES.flatMap(x => [String(x), WORDS[x], COLOURS[x], 色[x]].map(word => [word, x])));
// Conversions to and from the signed digits of balanced senary are left out: an expression has no negative numbers.
const LEFT_OUT = ['fromLeft', 'toLeft', 'fromRight', 'toRight'];
// Every other function of the package by its own name (case-insensitive), plus the Japanese names.
const FUNCTIONS = {
  ...Object.fromEntries(Object.keys(sext).filter(name => typeof sext[name] === 'function' && !LEFT_OUT.includes(name))
    .map(name => [name.toLowerCase(), name])),
  否定: 'not', 論理積: 'and', 論理和: 'or', 含意: 'implies', 中央値: 'median', 小: 'min', 大: 'max', 鏡映: 'mirror',
  和: 'add', 差: 'subtract', 積: 'multiply', 商: 'divide', 反数: 'negate', 逆数: 'inverse',
  関係: 'relation', 補色: 'opposite', 相性: 'advantage',
};
const INFIX = { '+': sext.add, '-': sext.subtract, '*': sext.multiply };

export class SextSyntaxError extends Error {}
// V8 reports a stack overflow as a RangeError. An expression too long or nested too deep for the stack
// is an input error: it must not be read as a row without a value, nor end as a crash.
const tooDeep = error => error instanceof RangeError && /call stack/i.test(error.message);

// null marks a result that does not exist (a division by 0, 2, 3 or 4, or a pair that is not a pair of digits).
export const label = x => (x === null ? '—' : String(x));

function tokenize(source) {
  const tokens = [];
  let i = 0;
  while (i < source.length) {
    if (/\s/.test(source[i])) { i++; continue; }
    if ('+-*(),'.includes(source[i])) { tokens.push({ type: source[i++] }); continue; }
    const word = /^[\p{L}\p{N}_]+/u.exec(source.slice(i));
    if (!word) throw new SextSyntaxError(`Unexpected character "${source[i]}" at ${i}`);
    const lower = word[0].toLowerCase();
    if (Object.hasOwn(VALUES, lower)) tokens.push({ type: 'VALUE', value: VALUES[lower] });
    else if (/^\p{N}/u.test(lower)) throw new SextSyntaxError(`"${word[0]}" is not a value from 0 to 5`);
    else tokens.push({ type: 'NAME', name: word[0] });
    i += word[0].length;
  }
  return tokens;
}

// Grammar: sum := product (("+" | "-") product)*, product := atom ("*" atom)*,
// atom := VALUE | NAME | NAME "(" sum ("," sum)* ")" | "(" sum ")"
export function parse(source) {
  const tokens = tokenize(source);
  let pos = 0;
  const peek = () => tokens[pos]?.type;
  const expect = type => {
    if (peek() !== type) throw new SextSyntaxError(`Expected ${type} but found ${peek() ?? 'end of input'}`);
    return tokens[pos++];
  };
  const binary = (types, next) => () => {
    let node = next();
    while (types.includes(peek())) node = { fn: INFIX[tokens[pos++].type], args: [node, next()] };
    return node;
  };
  const atom = () => {
    const token = tokens[pos];
    if (!token) throw new SextSyntaxError('Unexpected end of input');
    pos++;
    if (token.type === 'VALUE') return { value: token.value };
    if (token.type === '(') { const inner = sum(); expect(')'); return inner; }
    if (token.type !== 'NAME') throw new SextSyntaxError(`Unexpected ${token.type}`);
    if (peek() !== '(') return { name: token.name };
    const key = token.name.toLowerCase();
    const fn = Object.hasOwn(FUNCTIONS, key) ? sext[FUNCTIONS[key]] : undefined;
    if (!fn) throw new SextSyntaxError(`Unknown function ${token.name}`);
    const args = [];
    do { pos++; args.push(sum()); } while (peek() === ',');
    expect(')');
    if (args.length !== fn.length) throw new SextSyntaxError(`${token.name} takes ${fn.length} argument(s)`);
    return { fn, args };
  };
  const product = binary(['*'], atom);
  const sum = binary(['+', '-'], product);
  const tree = sum();
  if (pos < tokens.length) throw new SextSyntaxError(`Unexpected ${peek()} after expression`);
  return tree;
}

export function variables(tree, found = new Set()) {
  if ('name' in tree) found.add(tree.name);
  for (const arg of tree.args ?? []) variables(arg, found);
  return [...found];
}

export function evaluate(tree, env = {}) {
  if ('value' in tree) return tree.value;
  if ('name' in tree) {
    if (!Object.hasOwn(env, tree.name)) throw new SextSyntaxError(`Variable ${tree.name} has no value`);
    return env[tree.name];
  }
  return tree.fn(...tree.args.map(arg => evaluate(arg, env)));
}

export function valueTable(source, assigned = {}) {
  const tree = parse(source);
  const free = variables(tree).filter(name => !Object.hasOwn(assigned, name));
  if (free.length > MAX_FREE_VARIABLES) {
    throw new SextSyntaxError(`Too many unassigned variables (${free.length} > ${MAX_FREE_VARIABLES})`);
  }
  const rows = [];
  const walk = (index, env) => {
    if (index === free.length) {
      let result = null;
      try { result = evaluate(tree, env); } catch (error) { if (!(error instanceof RangeError) || tooDeep(error)) throw error; }
      rows.push({ inputs: { ...env }, result });
      return;
    }
    for (const state of STATES) walk(index + 1, { ...env, [free[index]]: state });
  };
  walk(0, { ...assigned });
  return { variables: free, rows };
}

function parseAssignment(text) {
  const match = /^([\p{L}_][\p{L}\p{N}_]*)=(.*)$/u.exec(text);
  const value = match?.[2].toLowerCase();
  if (!match || !Object.hasOwn(VALUES, value) || Object.hasOwn(VALUES, match[1].toLowerCase())) {
    throw new SextSyntaxError(`Invalid assignment "${text}" (use name=0..5, false..true or red..magenta)`);
  }
  return [match[1], VALUES[value]];
}

function main(argv) {
  const json = argv.includes('--json');
  const args = argv.filter(arg => arg !== '--json');
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log('Usage: node sext-eval.mjs "<expression>" [name=0..5|false..true|red..magenta ...] [--json]');
    console.log('Values: 0 false 赤 red, 1 false0 黄 yellow, 2 neither 緑 green, 3 both シアン cyan, 4 true0 青 blue, 5 true マゼンタ magenta.');
    console.log('Infix: + - * (mod 6), parentheses.');
    console.log('Functions: not 否定, and 論理積, or 論理和, nand, nor, xor, xnor, implies 含意, median 中央値,');
    console.log('           min 小, max 大, mirror 鏡映, impliesLukasiewicz, andLukasiewicz, orLukasiewicz,');
    console.log('           impliesGodel, impliesSugihara, notLet, andLet, orLet, impliesLet, classical,');
    console.log('           add 和, subtract 差, negate 反数, multiply 積, inverse 逆数, divide 商 (— where undefined),');
    console.log('           mod2, mod3, fromResidues, high, low, fromDigits,');
    console.log('           relation 関係, opposite 補色, advantage 相性 (1, 0 or -1).');
    return args.length === 0 ? 2 : 0;
  }
  try {
    const assigned = Object.fromEntries(args.slice(1).map(parseAssignment));
    const table = valueTable(args[0], assigned);
    if (json) {
      console.log(JSON.stringify({ expression: args[0], assigned, ...table }));
    } else if (table.variables.length === 0) {
      if (table.rows[0].result !== null) console.log(label(table.rows[0].result));
    } else {
      // A line break in the expression would break the table.
      const header = [...table.variables, args[0].replace(/\s*[\r\n]+\s*/g, ' ')];
      console.log(`| ${header.join(' | ')} |`);
      console.log(`|${header.map(() => ' --- |').join('')}`);
      for (const row of table.rows) {
        const cells = [...table.variables.map(name => row.inputs[name]), row.result];
        console.log(`| ${cells.map(label).join(' | ')} |`);
      }
    }
    // A closed expression without a value ends with exit code 2 in either format. JSON has printed its row (result: null).
    if (table.variables.length === 0 && table.rows[0].result === null) throw new SextSyntaxError('The expression has no value (a division by 0, 2, 3 or 4, or a pair out of range)');
    return 0;
  } catch (error) {
    if (tooDeep(error)) error = new SextSyntaxError('The expression is too long or nested too deep');
    if (!(error instanceof SextSyntaxError)) throw error;
    console.error(`sext-eval: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
