/**
 * プリセット
 * - v3: analysis/M9_最終構築v3_2026-12-06.md(確認日 2026-12-06)
 * - top20: M-9 シングル使用率上位(CLAUDE.md 9章)。持ち物・性格・技は DB 最多型、能力P は推測(H/攻撃/素早さ等の振り切り)
 */
import type { PokemonSet } from '../engine/calc'

export interface Preset extends PokemonSet {
  label: string
  moves: string[] // moves.json の id
}

export const v3Team: Preset[] = [
  { label: 'リザY', speciesId: 'charizardmegay', nature: 'modest', sp: { hp: 12, spa: 32, spe: 22 }, item: 'charizarditey', ability: 'Drought', moves: ['flamethrower', 'solarbeam', 'scorchingsands', 'roost'] },
  { label: 'メガゲンガー', speciesId: 'gengarmega', nature: 'timid', sp: { hp: 8, spa: 32, spe: 26 }, item: 'gengarite', ability: 'Shadow Tag', moves: ['shadowball', 'sludgewave', 'focusblast', 'destinybond'] },
  { label: 'マスカーニャ', speciesId: 'meowscarada', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'choicescarf', ability: 'Protean', moves: ['flowertrick', 'tripleaxel', 'uturn', 'knockoff'] },
  { label: 'ガブリアス', speciesId: 'garchomp', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'focussash', ability: 'Rough Skin', moves: ['earthquake', 'outrage', 'stealthrock', 'rocktomb'] },
  { label: 'アシレーヌ', speciesId: 'primarina', nature: 'modest', sp: { hp: 25, def: 22, spa: 19 }, item: 'assaultvest', ability: 'Torrent', moves: ['moonblast', 'sparklingaria', 'aquajet', 'flipturn'] },
  { label: 'アーマーガア', speciesId: 'corviknight', nature: 'impish', sp: { hp: 32, def: 31, spd: 3 }, item: 'rockyhelmet', ability: 'Mirror Armor', moves: ['defog', 'roost', 'uturn', 'bodypress'] },
]

const phys = { hp: 2, atk: 32, spe: 32 }
const spec = { hp: 2, spa: 32, spe: 32 }
export const top20: Preset[] = [
  { label: '1 アシレーヌ', speciesId: 'primarina', nature: 'modest', sp: { hp: 32, spa: 32, spd: 2 }, item: 'assaultvest', ability: 'Torrent', moves: ['moonblast', 'sparklingaria', 'aquajet', 'flipturn'] },
  { label: '2 メガグソクムシャ', speciesId: 'golisopodmega', nature: 'adamant', sp: { hp: 32, atk: 32, def: 2 }, item: 'golisopite', ability: 'Tough Claws', moves: ['firstimpression', 'suckerpunch', 'ironhead', 'uturn'] },
  { label: '3 ガブリアス', speciesId: 'garchomp', nature: 'jolly', sp: phys, item: 'focussash', ability: 'Rough Skin', moves: ['earthquake', 'outrage', 'stealthrock', 'flamethrower'] },
  { label: '4 ヒードラン', speciesId: 'heatran', nature: 'modest', sp: { hp: 32, spa: 32, spd: 2 }, item: 'airballoon', ability: 'Flash Fire', moves: ['earthpower', 'flashcannon', 'magmastorm', 'stealthrock'] },
  { label: '5 ラティオス', speciesId: 'latios', nature: 'timid', sp: spec, item: 'choicespecs', ability: 'Levitate', moves: ['lusterpurge', 'dracometeor', 'thunderbolt', 'psyshock'] },
  { label: '6 ゴリランダー', speciesId: 'rillaboom', nature: 'adamant', sp: { hp: 32, atk: 32, spe: 2 }, item: 'choiceband', ability: 'Grassy Surge', moves: ['grassyglide', 'uturn', 'highhorsepower', 'drumbeating'] },
  { label: '7 メガボーマンダ', speciesId: 'salamencemega', nature: 'adamant', sp: phys, item: 'salamencite', ability: 'Aerilate', moves: ['doubleedge', 'earthquake', 'dragondance', 'roost'] },
  { label: '8 カバルドン', speciesId: 'hippowdon', nature: 'impish', sp: { hp: 32, def: 32, spd: 2 }, item: 'sitrusberry', ability: 'Sand Stream', moves: ['earthquake', 'yawn', 'stealthrock', 'slackoff'] },
  { label: '9 メガラティアス', speciesId: 'latiasmega', nature: 'timid', sp: spec, item: 'latiasite', ability: 'Levitate', moves: ['mistball', 'calmmind', 'recover', 'dracometeor'] },
  { label: '10 マスカーニャ', speciesId: 'meowscarada', nature: 'jolly', sp: phys, item: 'choicescarf', ability: 'Protean', moves: ['flowertrick', 'tripleaxel', 'uturn', 'knockoff'] },
  { label: '11 ミミッキュ', speciesId: 'mimikyu', nature: 'adamant', sp: phys, item: 'lifeorb', ability: 'Disguise', moves: ['playrough', 'shadowsneak', 'shadowclaw', 'swordsdance'] },
  { label: '12 メガカイリュー', speciesId: 'dragonitemega', nature: 'adamant', sp: phys, item: 'dragoninite', ability: 'Multiscale', moves: ['extremespeed', 'earthquake', 'firepunch', 'dragondance'] },
  { label: '13 ブリジュラス', speciesId: 'archaludon', nature: 'modest', sp: { hp: 32, spa: 32, spd: 2 }, item: 'sitrusberry', ability: 'Stamina', moves: ['dracometeor', 'flashcannon', 'thunderbolt', 'stealthrock'] },
  { label: '14 イダイトウ♂', speciesId: 'basculegion', nature: 'adamant', sp: phys, item: 'choicescarf', ability: 'Adaptability', moves: ['lastrespects', 'wavecrash', 'aquajet', 'flipturn'] },
  { label: '15 アーマーガア', speciesId: 'corviknight', nature: 'impish', sp: { hp: 32, def: 32, spd: 2 }, item: 'rockyhelmet', ability: 'Mirror Armor', moves: ['bravebird', 'roost', 'uturn', 'bodypress'] },
  { label: '16 グライオン', speciesId: 'gliscor', nature: 'impish', sp: { hp: 32, def: 32, spd: 2 }, item: 'toxicorb', ability: 'Poison Heal', moves: ['earthquake', 'protect', 'toxic', 'substitute'] },
  { label: '17 リザードンY', speciesId: 'charizardmegay', nature: 'modest', sp: spec, item: 'charizarditey', ability: 'Drought', moves: ['flamethrower', 'solarbeam', 'scorchingsands', 'roost'] },
  { label: '18 メガルカリオZ', speciesId: 'lucariomegaz', nature: 'timid', sp: spec, item: 'lucarionitez', ability: 'Aura Guard', moves: ['darkpulse', 'aurasphere', 'nastyplot', 'flashcannon'] },
  { label: '19 レジエレキ', speciesId: 'regieleki', nature: 'timid', sp: spec, item: 'choicespecs', ability: 'Transistor', moves: ['thunderbolt', 'voltswitch', 'reflect', 'lightscreen'] },
  { label: '20 メガギャラドス', speciesId: 'gyaradosmega', nature: 'adamant', sp: phys, item: 'gyaradosite', ability: 'Mold Breaker', moves: ['waterfall', 'powerwhip', 'earthquake', 'dragondance'] },
]
