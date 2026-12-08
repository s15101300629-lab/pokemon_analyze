/**
 * データ生成: Showdown(champions mod)+ PokeAPI(日本語名)→ src/data/*.json
 * 使い方: npm run build-data   (--refresh でキャッシュを取り直す)
 * - ゲーム仕様(種族値・技・覚える技・使用可否)は Showdown champions mod を正とする
 * - 日本語名は PokeAPI CSV(ja-Hrkt → ja の順)
 * - ダウンロードしたファイルは実行しない(sd-parse.ts で構文解析のみ)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseExport } from './sd-parse'

const ROOT = dirname(fileURLToPath(import.meta.url))
const CACHE = join(ROOT, '.cache')
const OUT = join(ROOT, '..', 'src', 'data')
const SD = 'https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data'
const PA = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv'
const refresh = process.argv.includes('--refresh')

async function fetchCached(url: string, name: string): Promise<string> {
  const path = join(CACHE, name)
  if (refresh || !existsSync(path)) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${res.status} ${url}`)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, await res.text())
  }
  return readFileSync(path, 'utf8')
}

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
type Table = Record<string, Row>

async function sd(file: string, exportName: string, mod = false): Promise<Table> {
  const url = mod ? `${SD}/mods/champions/${file}` : `${SD}/${file}`
  const src = await fetchCached(url, (mod ? 'sd-champions/' : 'sd/') + file)
  return parseExport(src, exportName)
}

/** mod の inherit: true を base にマージ */
function merge(base: Table, mod: Table): Table {
  const out: Table = { ...base }
  for (const [id, v] of Object.entries(mod)) {
    const { inherit, ...rest } = v
    out[id] = inherit ? { ...base[id], ...rest } : rest
  }
  return out
}

async function csv(name: string): Promise<string[][]> {
  const text = await fetchCached(`${PA}/${name}.csv`, `pokeapi/${name}.csv`)
  return text.trim().split('\n').slice(1).map((l) => l.split(','))
}

/** PokeAPI 名称CSV → id→日本語名(ja-Hrkt=1 優先、ja=11) */
async function jaNames(name: string, nameCol = 2): Promise<Map<string, string>> {
  const m = new Map<string, string>()
  for (const r of await csv(name)) {
    if (!r[nameCol]) continue
    if (r[1] === '1' || (r[1] === '11' && !m.has(r[0]))) m.set(r[0], r[nameCol])
  }
  return m
}

/** PokeAPI identifier(first-impression)→ Showdown id(firstimpression) */
const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

async function identifierToJa(table: string, names: string): Promise<Map<string, string>> {
  const ja = await jaNames(names)
  const m = new Map<string, string>()
  for (const r of await csv(table)) {
    const n = ja.get(r[0])
    if (n) m.set(toId(r[1]), n)
  }
  return m
}

const NATURES: [string, string | null, string | null][] = [
  ['Hardy', null, null], ['Lonely', 'atk', 'def'], ['Brave', 'atk', 'spe'], ['Adamant', 'atk', 'spa'],
  ['Naughty', 'atk', 'spd'], ['Bold', 'def', 'atk'], ['Docile', null, null], ['Relaxed', 'def', 'spe'],
  ['Impish', 'def', 'spa'], ['Lax', 'def', 'spd'], ['Timid', 'spe', 'atk'], ['Hasty', 'spe', 'def'],
  ['Serious', null, null], ['Jolly', 'spe', 'spa'], ['Naive', 'spe', 'spd'], ['Modest', 'spa', 'atk'],
  ['Mild', 'spa', 'def'], ['Quiet', 'spa', 'spe'], ['Bashful', null, null], ['Rash', 'spa', 'spd'],
  ['Calm', 'spd', 'atk'], ['Gentle', 'spd', 'def'], ['Sassy', 'spd', 'spe'], ['Careful', 'spd', 'spa'],
  ['Quirky', null, null],
]
const TYPES = ['Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground',
  'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy']

// Showdown id → PokeAPI フォルム identifier(id 化)の食い違い
const SPRITE_ALIAS: Record<string, string> = {
  taurospaldeacombat: 'taurospaldeacombatbreed',
  taurospaldeablaze: 'taurospaldeablazebreed',
  taurospaldeaaqua: 'taurospaldeaaquabreed',
  greninjabond: 'greninjabattlebond',
  meowsticmmega: 'meowsticmalemega',
  meowsticfmega: 'meowsticfemalemega',
  indeedeef: 'indeedeefemale',
  basculegionf: 'basculegionfemale',
  squawkabillyblue: 'squawkabillyblueplumage',
  squawkabillyyellow: 'squawkabillyyellowplumage',
  squawkabillywhite: 'squawkabillywhiteplumage',
}

async function main() {
  const [pokedex, formats, baseMoves, modMoves, baseItems, modItems, baseAbil, modAbil, baseLearn, modLearn] =
    await Promise.all([
      sd('pokedex.ts', 'Pokedex'),
      sd('formats-data.ts', 'FormatsData', true),
      sd('moves.ts', 'Moves'),
      sd('moves.ts', 'Moves', true),
      sd('items.ts', 'Items'),
      sd('items.ts', 'Items', true),
      sd('abilities.ts', 'Abilities'),
      sd('abilities.ts', 'Abilities', true),
      sd('learnsets.ts', 'Learnsets'),
      sd('learnsets.ts', 'Learnsets', true),
    ])
  const moves = merge(baseMoves, modMoves)
  const items = merge(baseItems, modItems)
  const abilities = merge(baseAbil, modAbil)
  const learnsets = merge(baseLearn, modLearn)

  // 日本語名
  const speciesJa = await jaNames('pokemon_species_names')
  // フォルム名: メガは全体名(メガリザードンＸ)、他はフォルム名(アローラのすがた)
  const formJa = new Map<string, string>() // showdown風id → フォルム名
  {
    const fnames = await jaNames('pokemon_form_names')
    for (const r of await csv('pokemon_forms')) {
      const n = fnames.get(r[0])
      if (n) formJa.set(toId(r[1]), n)
    }
  }
  // PokeAPI で引けない名前の手動補完(確認日 2026-12-08)
const JA_MANUAL: Record<string, string> = {
  taurospaldeacombat: 'ケンタロス(パルデアのすがた・コンバット種)',
  taurospaldeablaze: 'ケンタロス(パルデアのすがた・ブレイズ種)',
  taurospaldeaaqua: 'ケンタロス(パルデアのすがた・ウォーター種)',
  basculegionf: 'イダイトウ♀',
  greninjabond: 'ゲッコウガ(きずなへんげ)',
  indeedeef: 'イエッサン♀',
  squawkabillyblue: 'イキリンコ(ブルーフェザー)',
  squawkabillyyellow: 'イキリンコ(イエローフェザー)',
  squawkabillywhite: 'イキリンコ(ホワイトフェザー)',
  leek: 'ながねぎ',
  specialorder: 'とくじょう',
}
  const FORME_SUFFIX: Record<string, string> = { X: 'Ｘ', Y: 'Ｙ', Z: 'Ｚ' }
  const speciesName = (s: Row): string | undefined => {
    if (JA_MANUAL[toId(s.name)]) return JA_MANUAL[toId(s.name)]
    const base = speciesJa.get(String(s.num))
    if (!s.forme) return base
    const f = formJa.get(toId(s.name))
    if (f?.startsWith('メガ')) return f
    if (s.forme.includes('Mega') && base) {
      // PokeAPI 未収録のメガ(Z-A 等): メガ + 名前 + X/Y/Z
      const suffix = s.forme.split('-').slice(s.forme.indexOf('Mega') === 0 ? 1 : 2).map((x: string) => FORME_SUFFIX[x] ?? '').join('')
      const prefix = s.baseSpecies === 'Meowstic' ? (s.forme.includes('F') ? '♀' : '♂') : ''
      return `メガ${base}${prefix}${suffix}`
    }
    if (f && base) return `${base}(${f})`
    return undefined
  }
  // 画像用 PokeAPI pokemon id(フォルム identifier → pokemon_id)
  const pokeapiId = new Map<string, number>()
  for (const r of await csv('pokemon_forms')) pokeapiId.set(toId(r[1]), Number(r[3]))
  // 持ち物画像用: PokeAPI の identifier(例 choice-scarf)
  const itemIdent = new Map<string, string>()
  for (const r of await csv('items')) itemIdent.set(toId(r[1]), r[1])
  const moveJa = await identifierToJa('moves', 'move_names')
  const itemJa = await identifierToJa('items', 'item_names')
  const abilJa = await identifierToJa('abilities', 'ability_names')
  const natureJa = await identifierToJa('natures', 'nature_names')
  const typeJa = await identifierToJa('types', 'type_names')

  const missing: string[] = []
  const ja = (map: Map<string, string>, id: string, en: string, kind: string) => {
    const n = map.get(id) ?? JA_MANUAL[id]
    if (!n) missing.push(`${kind}:${en}`)
    return n ?? en
  }

  // ポケモン(チャンピオンズで使用可 = champions formats-data の tier が Illegal 以外)
  const species: Row[] = []
  for (const [id, f] of Object.entries(formats)) {
    if (f.tier === 'Illegal' || f.isNonstandard) continue
    const s = pokedex[id]
    if (!s) continue
    const nameJa = speciesName(s)
    if (!nameJa) missing.push(`species:${s.name}`)
    species.push({
      id,
      name: s.name,
      nameJa: nameJa ?? s.name,
      num: s.num,
      baseSpecies: s.baseSpecies ?? s.name,
      forme: s.forme ?? null,
      isMega: typeof s.forme === 'string' && s.forme.startsWith('Mega'),
      requiredItem: s.requiredItem ?? null,
      types: s.types,
      baseStats: s.baseStats,
      abilities: Object.values(s.abilities),
      weightkg: s.weightkg,
      // 画像: フォルムが PokeAPI に無ければ図鑑No(通常の姿)
      spriteId: pokeapiId.get(id) ?? pokeapiId.get(SPRITE_ALIAS[id] ?? '') ?? s.num,
    })
  }
  species.sort((a, b) => a.num - b.num || a.id.localeCompare(b.id))

  // 覚える技(フォルムに無ければ元のポケモン)
  const legalMove = (id: string) => moves[id] && !moves[id].isNonstandard
  const learn: Record<string, string[]> = {}
  for (const s of species) {
    const ls = learnsets[s.id]?.learnset ?? learnsets[toId(s.baseSpecies)]?.learnset
    learn[s.id] = ls ? Object.keys(ls).filter(legalMove).sort() : []
  }

  // 技(誰かが覚えるもの)
  const moveOut: Table = {}
  for (const id of [...new Set(Object.values(learn).flat())].sort()) {
    const m = moves[id]
    moveOut[id] = {
      name: m.name,
      nameJa: ja(moveJa, id, m.name, 'move'),
      type: m.type,
      category: m.category,
      basePower: m.basePower,
      accuracy: m.accuracy,
      pp: Math.min(m.pp, 20), // champions: PP 上限20(mods/champions/scripts.ts)
      priority: m.priority ?? 0,
      target: m.target,
      flags: Object.keys(m.flags ?? {}),
      multihit: m.multihit ?? null,
      recoil: m.recoil ?? null,
      drain: m.drain ?? null,
      secondaryChance: m.secondary?.chance ?? null,
    }
  }
  // 持ち物(使用可)
  const itemOut: Table = {}
  for (const [id, it] of Object.entries(items)) {
    if (it.isNonstandard || !it.name) continue
    itemOut[id] = {
      name: it.name,
      nameJa: ja(itemJa, id, it.name, 'item'),
      megaStone: it.megaStone ?? null,
      megaEvolves: it.megaEvolves ?? null,
      sprite: itemIdent.get(id) ?? null,
    }
  }
  // 特性(誰かが持つもの)
  const abilOut: Table = {}
  for (const id of [...new Set(species.flatMap((s) => s.abilities.map(toId)))].sort()) {
    const a = abilities[id]
    abilOut[id] = { name: a.name, nameJa: ja(abilJa, id, a.name, 'ability') }
  }

  const natureOut = NATURES.map(([name, plus, minus]) => ({
    id: toId(name), name, nameJa: ja(natureJa, toId(name), name, 'nature'), plus, minus,
  }))
  const typeOut = Object.fromEntries(TYPES.map((t) => [t, ja(typeJa, toId(t), t, 'type')]))

  mkdirSync(OUT, { recursive: true })
  const write = (name: string, data: unknown) => writeFileSync(join(OUT, name), JSON.stringify(data, null, 1) + '\n')
  write('species.json', species)
  write('learnsets.json', learn)
  write('moves.json', moveOut)
  write('items.json', itemOut)
  write('abilities.json', abilOut)
  write('natures.json', natureOut)
  write('types.json', typeOut)
  write('meta.json', {
    builtAt: new Date().toISOString().slice(0, 10),
    sources: [`${SD}/mods/champions`, PA],
    missingJa: missing,
  })
  console.log(
    `species ${species.length} / moves ${Object.keys(moveOut).length} / items ${Object.keys(itemOut).length} / abilities ${Object.keys(abilOut).length}`,
  )
  console.log(`日本語名なし ${missing.length}: ${missing.join(', ')}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
