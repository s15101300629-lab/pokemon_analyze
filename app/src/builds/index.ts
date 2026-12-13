/**
 * 構築資料(閲覧用)。元資料は analysis/*.md(プロジェクト共有フォルダ)。
 * 新しい構築は先頭に追加する。
 */
import type { Preset } from '../presets'
import type { AceSpec } from './ace'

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
    id: 'm9-tenkai-2026-12-13',
    name: 'M-9 展開構築 v2(積みなし・案B)',
    style: '展開',
    date: '2026-12-13',
    status: '採用(ユーザー決定 12/13)',
    source: 'M9_展開構築_2026-12-13.md',
    axis: 'キラフロル(ステロ+おきみやげ) → こだわりエース',
    summary: [
      '起点役で場作り → エースは積み技なしで高火力(展開の定義 12/13)',
      '候補は使用率上位100、上位50(51型)全てに勝てるエースあり',
      '6体とも手持ち・上位50以内',
    ],
    members: [
      { label: 'ブリジュラス', role: '起点(ステロ・でんじは)', speciesId: 'archaludon', nature: 'bold', sp: { def: 2, spd: 32, spe: 32 }, item: 'sitrusberry', ability: 'Sturdy', moves: ['stealthrock', 'thunderwave', 'dracometeor', 'flashcannon'] },
      { label: 'キラフロル', role: '起点(ステロ・おきみやげ)', speciesId: 'glimmora', nature: 'bold', sp: { def: 6, spd: 28, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'memento', 'powergem', 'earthpower'] },
      { label: 'ブラッキー', role: '起点(あくび)', speciesId: 'umbreon', nature: 'bold', sp: { hp: 20, def: 26, spe: 20 }, item: 'leftovers', ability: 'Inner Focus', moves: ['yawn', 'foulplay', 'wish', 'protect'] },
      { label: 'ラティオス', role: 'エース(スカーフ)', speciesId: 'latios', nature: 'modest', sp: { hp: 2, spa: 32, spe: 32 }, item: 'choicescarf', ability: 'Levitate', moves: ['dracometeor', 'mysticalfire', 'aurasphere', 'psyshock'] },
      { label: 'ガブリアス', role: 'エース(ハチマキ)', speciesId: 'garchomp', nature: 'jolly', sp: { hp: 11, atk: 25, def: 3, spe: 27 }, item: 'choiceband', ability: 'Rough Skin', moves: ['earthquake', 'dragonclaw', 'stoneedge', 'poisonjab'] },
      { label: 'アシレーヌ', role: 'エース(メガネ)', speciesId: 'primarina', nature: 'modest', sp: { hp: 32, spa: 6, spe: 28 }, item: 'choicespecs', ability: 'Torrent', moves: ['moonblast', 'sparklingaria', 'energyball', 'shadowball'] },
    ],
    howTo: ['先発の起点役でステロ → おきみやげ/あくび/でんじは', 'エースを無償で出して、こだわり技で上から殴る', 'ステロは選出した起点役のどちらか一方が撒く'],
    picks: [
      { vs: '基本', lead: 'キラフロル', back: 'ラティオス + ガブリアス', mega: 'なし' },
      { vs: 'カバルドン / ミロカロス', lead: 'キラフロル', back: 'ラティオス + アシレーヌ', mega: 'なし' },
      { vs: 'ゴリランダー / スカーフマスカーニャ', lead: 'ブリジュラス', back: 'ガブリアス + アシレーヌ', mega: 'なし' },
      { vs: 'メガグソクムシャ', lead: 'キラフロル', back: 'アシレーヌ + ガブリアス', mega: 'なし' },
      { vs: 'オーロンゲ(ちょうはつ)', lead: 'ブリジュラス', back: 'ガブリアス + アシレーヌ', mega: 'なし' },
    ],
    weak: [
      { vs: 'ゴリランダー / マスカーニャ(スカーフ)', plan: '勝てるのはガブのみ。ガブを温存' },
      { vs: 'メガグソクムシャ', plan: '勝てるのはアシレーヌのみ' },
      { vs: 'オーロンゲ', plan: '起点技が止まる。がんじょうブリジュから殴り合い' },
    ],
  },
]
