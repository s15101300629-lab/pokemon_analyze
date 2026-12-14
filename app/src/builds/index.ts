/**
 * 構築資料(閲覧用)。元資料は analysis/*.md(プロジェクト共有フォルダ)。
 * 新しい構築は先頭に追加する。
 */
import type { Preset } from '../presets'
import type { AceSpec } from './ace'

const P = (label: string, role: string, p: Omit<BuildMember, 'label' | 'role'>): BuildMember => ({ label, role, ...p })

export interface BuildMember extends Preset {
  role: string
}
export interface Build {
  id: string
  name: string
  style: '展開' | '対面' | 'サイクル'
  date: string
  status: string
  source: string // md ファイル名
  axis: string
  summary: string[]
  members: BuildMember[]
  howTo?: string[]
  picks: { vs: string; lead: string; back: string; mega: string }[]
  weak: { vs: string; plan: string }[]
  /** 相手に合わせる: 候補(エース)と積み段階。screens=被ダメを両壁ありで計算 */
  aces?: { list: AceSpec[]; screens: boolean; why: Record<number, string> }
  /** 先発の切替: 相手にこのポケモン(top20 の speciesId)がいたら */
  leads?: { default: string; rules: { ids: string[]; lead: string; why: string }[] }
}

/** 12/10 全クリア(ユーザー依頼)。旧データは git 履歴、md は analysis/bk/ */
export const builds: Build[] = [
  {
    id: 'm9-sr-eleki',
    name: 'ステロ展開(メガマンダ・メガグソク指定)',
    style: '展開',
    date: '2026-12-13',
    status: 'ユーザー指定パ・4体の能力P/持ち物を対上位50で決定',
    source: 'M9_ステロ展開_能力P持ち物_2026-12-13.md',
    axis: 'カバルドン or ガブリアスでステロ → アシレーヌ(メガネ)・レジエレキ・メガで倒し切る',
    summary: [
      'メガ2体は技・能力Pともユーザー指定(変更なし)',
      'メガネはアシレーヌ: ステロ後の確1 36型(チョッキ20)。エレキはメガネ10型・珠9型でほぼ同じ → 珠',
      'カバは性格×B/D総当たりでしんちょう H32 B10 D24(1発で落ちる3型、オボン込み2発耐え35型)',
      '弱点の一貫なし。氷はマンダ・ガブ(4倍)・カバの3体 → アシレ・グソクを残す',
    ],
    members: [
      P('メガボーマンダ', 'エース(メガ・物理)', { speciesId: 'salamencemega', nature: 'adamant', sp: { hp: 11, atk: 32, spe: 23 }, item: 'salamencite', ability: 'Aerilate', moves: ['thrash', 'dragondance', 'flamethrower', 'earthquake'] }),
      P('メガグソクムシャ', 'エース(メガ・物理)', { speciesId: 'golisopodmega', nature: 'adamant', sp: { hp: 31, atk: 32, spd: 1, spe: 2 }, item: 'golisopite', ability: 'Tough Claws', moves: ['ironhead', 'firstimpression', 'closecombat', 'drillrun'] }),
      P('レジエレキ', '掃除(珠・S242)', { speciesId: 'regieleki', nature: 'modest', sp: { hp: 12, spa: 32, spe: 22 }, item: 'lifeorb', ability: 'Transistor', moves: ['thunderbolt', 'voltswitch', 'hyperbeam', 'thunderwave'] }),
      P('アシレーヌ', 'エース(メガネ)', { speciesId: 'primarina', nature: 'modest', sp: { hp: 32, spa: 32, spe: 2 }, item: 'choicespecs', ability: 'Liquid Voice', moves: ['sparklingaria', 'moonblast', 'icebeam', 'energyball'] }),
      P('カバルドン', '起点(ステロ・あくび)', { speciesId: 'hippowdon', nature: 'careful', sp: { hp: 32, def: 10, spd: 24 }, item: 'sitrusberry', ability: 'Sand Stream', moves: ['stealthrock', 'yawn', 'earthquake', 'slackoff'] }),
      P('ガブリアス', '起点(タスキ・ステロ)', { speciesId: 'garchomp', nature: 'adamant', sp: { hp: 2, atk: 32, spe: 32 }, item: 'focussash', ability: 'Rough Skin', moves: ['stealthrock', 'earthquake', 'outrage', 'rocktomb'] }),
    ],
    howTo: [
      'カバ先発: ステロ → あくびで交代を強いて削る(物理相手)',
      'ガブ先発: タスキで確実にステロ → じしん(特殊相手・カバが苦手な相手)',
      'アシレは最初にムーンフォースが基本(単技で確1 23型)。固定がまずければ引く',
      'エレキは S242 で後半の掃除。地面にははかいこうせん',
    ],
    picks: [
      { vs: '物理寄り', lead: 'カバルドン', back: 'アシレーヌ+メガボーマンダ', mega: 'ボーマンダ' },
      { vs: '特殊寄り(ラティオス・サーフゴー・メガゲッコウガ)', lead: 'ガブリアス', back: 'アシレーヌ/レジエレキ+メガボーマンダ', mega: 'ボーマンダ' },
      { vs: '鈍足・受け寄り', lead: 'カバルドン', back: 'メガグソクムシャ+アシレーヌ', mega: 'グソクムシャ' },
    ],
    weak: [
      { vs: '氷技(メガセグレイブ・キュウコンA・ゲッコウガ・ポリゴンZ)', plan: 'マンダ・ガブ・カバが弱点 → アシレ・グソクを残す' },
      { vs: 'スカーフマスカーニャ', plan: 'エレキより速い → エレキはH12で技を耐える(83-98%)、アシレのムンフォで確1' },
    ],
  },
]