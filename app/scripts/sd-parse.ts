/**
 * Showdown のデータファイル(.ts)を実行せずに読む。
 * @babel/parser で構文解析し、オブジェクト/配列/文字列/数値/真偽値/null だけを値に変換する。
 * 関数・式など値にできないものは捨てる(ダメ計に必要な静的データだけ取り出す)。
 */
import { parse } from '@babel/parser'
import type { Node, ObjectExpression } from '@babel/types'

const SKIP = Symbol('skip')

function toValue(node: Node): unknown {
  switch (node.type) {
    case 'StringLiteral':
    case 'NumericLiteral':
    case 'BooleanLiteral':
      return node.value
    case 'NullLiteral':
      return null
    case 'Identifier':
      return node.name === 'undefined' ? undefined : SKIP
    case 'UnaryExpression':
      if (node.operator === '-' && node.argument.type === 'NumericLiteral') return -node.argument.value
      return SKIP
    case 'TemplateLiteral':
      return node.expressions.length === 0 ? node.quasis.map((q) => q.value.cooked).join('') : SKIP
    case 'ArrayExpression':
      return node.elements.map((e) => (e ? toValue(e) : null)).filter((v) => v !== SKIP)
    case 'ObjectExpression':
      return toObject(node)
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
      return toValue(node.expression)
    default:
      return SKIP
  }
}

function toObject(node: ObjectExpression): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const p of node.properties) {
    if (p.type !== 'ObjectProperty') continue // メソッド・スプレッドは捨てる
    const k = p.key
    const key =
      k.type === 'Identifier' ? k.name : k.type === 'StringLiteral' || k.type === 'NumericLiteral' ? String(k.value) : null
    if (key === null) continue
    const v = toValue(p.value)
    if (v !== SKIP) out[key] = v
  }
  return out
}

/** `export const <name> ... = { ... }` の中身を返す */
export function parseExport(source: string, name: string): Record<string, Record<string, unknown>> {
  const ast = parse(source, { sourceType: 'module', plugins: ['typescript'] })
  for (const st of ast.program.body) {
    if (st.type !== 'ExportNamedDeclaration' || st.declaration?.type !== 'VariableDeclaration') continue
    for (const d of st.declaration.declarations) {
      if (d.id.type === 'Identifier' && d.id.name === name && d.init) {
        const v = toValue(d.init)
        if (v && typeof v === 'object') return v as Record<string, Record<string, unknown>>
      }
    }
  }
  throw new Error(`export ${name} が見つからない`)
}
