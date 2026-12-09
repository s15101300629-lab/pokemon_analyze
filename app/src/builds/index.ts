/**
 * 構築資料(閲覧用)。元資料は analysis/*.md(プロジェクト共有フォルダ)。
 * 新しい構築は先頭に追加する。
 */
import type { Preset } from '../presets'
import { v3Team } from '../presets'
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

const P = (label: string, role: string, p: Omit<BuildMember, 'label' | 'role'>): BuildMember => ({ label, role, ...p })

export const builds: Build[] = [
  {
    id: 'm9-tenkai',
    name: 'がんじょう壁+タスキおきみやげ → 積み3択',
    style: '展開',
    date: '2026-12-09',
    status: '新規(未実戦)',
    source: 'M9_展開構築_2026-12-09.md',
    axis: 'ブリジュラス(両壁) → メガギャラドス / カイリュー / サーフゴー',
    summary: [
      '先発で壁・ステロ・おきみやげ → 積みエースで全抜き',
      'ブリジュラスはがんじょう+ひかりのねんどで両壁を確実に張る',
      'メガは1体(ギャラドス)。全員手持ち',
    ],
    members: [
      P('ブリジュラス', '起点作り(両壁)', { speciesId: 'archaludon', nature: 'calm', sp: { hp: 32, def: 2, spd: 32 }, item: 'lightclay', ability: 'Sturdy', moves: ['reflect', 'lightscreen', 'thunderwave', 'dracometeor'] }),
      P('キラフロル', '起点作り(ステロ・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'memento', 'sludgewave', 'earthpower'] }),
      P('メガギャラドス', '積みエース(りゅうのまい)', { speciesId: 'gyaradosmega', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'gyaradosite', ability: 'Mold Breaker', moves: ['dragondance', 'waterfall', 'crunch', 'icefang'] }),
      P('カイリュー', '積みエース(りゅうのまい・あくび対策ラム)', { speciesId: 'dragonite', nature: 'adamant', sp: { hp: 2, atk: 32, spe: 32 }, item: 'lumberry', ability: 'Multiscale', moves: ['dragondance', 'extremespeed', 'outrage', 'firepunch'] }),
      P('サーフゴー', '積みエース(わるだくみ・あくび無効)', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['nastyplot', 'makeitrain', 'shadowball', 'focusblast'] }),
      P('ガブリアス', '裏エース(つるぎのまい・ほけん)', { speciesId: 'garchomp', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'weaknesspolicy', ability: 'Rough Skin', moves: ['swordsdance', 'earthquake', 'scaleshot', 'firefang'] }),
    ],
    howTo: [
      '先発ブリジュラス: リフレクター → ひかりのかべ(がんじょうで2回動ける)',
      'がんじょう貫通(トリアク・スケイルショット・かたやぶり・ねこだまし)が先発に見えたらキラフロル先発',
      '壁が残るうちにエースを出して1回積む → 上から殴る',
      'アシレ・グソクにはサーフゴー、ドランにはギャラ',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'ブリジュラス', back: 'サーフゴー+ギャラ', mega: 'ギャラ' },
      { vs: 'カバ(あくび)・グライオン', lead: 'キラフロル', back: 'サーフゴー+カイリュー', mega: 'なし' },
      { vs: 'マスカ・ガブ先発濃厚', lead: 'キラフロル', back: 'ギャラ+カイリュー', mega: 'ギャラ' },
      { vs: 'ドラゴン多', lead: 'ブリジュラス', back: 'ギャラ+カイリュー', mega: 'ギャラ' },
      { vs: '電気', lead: 'ブリジュラス', back: 'ガブ+ギャラ or サーフ', mega: 'ギャラ' },
      { vs: 'ザングース', lead: 'サーフゴー', back: 'ギャラ+カイリュー', mega: 'ギャラ' },
    ],
    weak: [
      { vs: 'ちょうはつ', plan: '壁・おきみやげが止まる → りゅうせいぐん/ヘドウェで殴る' },
      { vs: 'きりばらい(アーマーガア)', plan: '先に倒す: サーフ+2 シャドボ乱1、カイリュー ほのパン' },
      { vs: 'かたやぶり・連続技・ねこだまし', plan: 'がんじょう/タスキ貫通 → 先発を変える' },
      { vs: 'グライオン(どくまも)', plan: 'ギャラ たきのぼり80-96%。後ろに回す' },
    ],
    aces: {
      screens: true,
      list: [
        { member: 2, boosts: { atk: 1, spe: 1 } },
        { member: 3, boosts: { atk: 1, spe: 1 } },
        { member: 4, boosts: { spa: 2 } },
        { member: 5, boosts: { atk: 2 } },
      ],
      why: {
        2: '壁下で最も硬い(D150・いかく)。ラティ兄妹・ドラン・ドラゴン・エレキ・リザに通る',
        3: 'マルスケ+壁で一番積みやすい。ラムであくび無視、しんそくで先制。グソク・ゴリに強い',
        4: '上位1位アシレ・3位グソクを見る特殊エース。おうごんのからだで あくび・ちょうはつ無効',
        5: '電気の受け。ほけんでムンフォ・氷技を逆に起点にする',
      },
    },
    leads: {
      default: 'ブリジュラス',
      rules: [
        { ids: ['meowscarada', 'gyaradosmega'], lead: 'キラフロル', why: 'トリアク・かたやぶりで がんじょう貫通' },
        { ids: ['hippowdon'], lead: 'キラフロル', why: 'あくび前にステロ+おきみやげ' },
      ],
    },
  },
  {
    id: 'm9-taimen-b',
    name: '対面ミミロップ(メガ2体版)',
    style: '対面',
    date: '2026-12-09',
    status: '採用(12/9 ユーザー決定)',
    source: 'M9_対面構築_2026-12-08.md',
    axis: 'メガミミロップ or メガメタグロス + カイリュー/ガブ',
    summary: ['対面性能重視。メガはミミかグロスの片方だけ選出', 'キラフロル先発でステロ → 後続の確定数を減らす'],
    members: [
      P('メガミミロップ', 'メガ候補1(先制・格闘)', { speciesId: 'lopunnymega', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'lopunnite', ability: 'Scrappy', moves: ['fakeout', 'closecombat', 'tripleaxel', 'firepunch'] }),
      P('メガメタグロス', 'メガ候補2(鋼・広範囲)', { speciesId: 'metagrossmega', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'metagrossite', ability: 'Tough Claws', moves: ['ironhead', 'icepunch', 'thunderpunch', 'earthquake'] }),
      P('カイリュー', 'ハチマキ物理', { speciesId: 'dragonite', nature: 'adamant', sp: { hp: 32, atk: 32, spd: 2 }, item: 'choiceband', ability: 'Multiscale', moves: ['extremespeed', 'outrage', 'earthquake', 'firepunch'] }),
      P('ガブリアス', 'スカーフ(電気・速い相手)', { speciesId: 'garchomp', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'choicescarf', ability: 'Rough Skin', moves: ['earthquake', 'outrage', 'rockslide', 'firefang'] }),
      P('キラフロル', 'タスキ先発・ステロ', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['powergem', 'sludgewave', 'earthpower', 'stealthrock'] }),
      P('ゲッコウガ', '特殊アタッカー(きずなへんげ)', { speciesId: 'greninjabond', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'lifeorb', ability: 'Battle Bond', moves: ['darkpulse', 'icebeam', 'surf', 'sludgewave'] }),
    ],
    picks: [
      { vs: '基本', lead: 'キラフロル', back: 'グロス+ガブ', mega: 'グロス' },
      { vs: 'グソクあり', lead: 'ミミロップ', back: 'カイリュー+キラフロル', mega: 'ミミ' },
      { vs: 'アシ+ラティ', lead: 'グロス', back: 'キラフロル+ゲッコウガ', mega: 'グロス' },
      { vs: 'ヒードラン・リザY', lead: 'ミミロップ', back: 'キラフロル+ゲッコウガ or ガブ', mega: 'ミミ' },
      { vs: '電気', lead: 'ガブ', back: 'グロス+1', mega: 'グロス' },
    ],
    weak: [
      { vs: 'アーマーガア', plan: 'ステロ+グロス かみパン・なみのりで削る' },
      { vs: 'スカーフマスカーニャ', plan: 'キラ(タスキ→ヘドウェ確1)・ミミで受ける' },
      { vs: 'ミミロップの被弾', plan: 'アシ・マンダの前にミミを置かない' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
  },
  {
    id: 'm9-v3',
    name: 'メガ2択 リザY/ゲンガー+アーマーガア(v3)',
    style: 'サイクル',
    date: '2026-12-06',
    status: '初日使用(スーパーボール級2)',
    source: 'M9_最終構築v3_2026-12-06.md',
    axis: 'リザY or メガゲンガー + マスカーニャ/ガブ',
    summary: ['見せ合いでメガ候補を3体見せて読ませない', 'グソクが見えたらリザY必須(敗因分析 12/7)'],
    members: v3Team.map((m, i) => ({
      ...m,
      role: ['メガ候補(晴れ)', 'メガ候補(かげふみ)', 'スカーフ', 'タスキ先発・ステロ', 'チョッキ', 'きりばらい・ゴツメ'][i],
    })),
    picks: [
      { vs: '基本(流行サイクル)', lead: 'ガブ', back: 'リザY or ゲンガー+マスカーニャ', mega: 'どちらか' },
      { vs: 'ステロ撒き+リザY', lead: 'アーマーガア', back: 'リザY+マスカーニャ', mega: 'リザY' },
      { vs: 'ラティ・ドラゴン多', lead: 'アシレーヌ', back: 'マスカーニャ+ゲンガー', mega: 'ゲンガー' },
      { vs: '受け', lead: 'リザY', back: 'マスカーニャ+アーマーガア', mega: 'リザY' },
    ],
    weak: [
      { vs: '電気', plan: '打点なし → マスカ/ガブ/アシレで受ける' },
      { vs: 'メガグソク', plan: 'リザY必須・メガY固定' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
  },
]
