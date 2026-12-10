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
export const builds: Build[] = []
