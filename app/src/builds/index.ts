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
    id: 'm9-tenkai-a',
    name: '3起点展開・壁なし(手持ち不問)',
    style: '展開',
    date: '2026-12-09',
    status: 'v3・カバルドン要スカウト',
    source: 'M9_展開構築v3_2026-12-09.md',
    axis: 'カバルドン(ステロ・あくび)/ラティオス(おきみやげ) → メガリザX / カイリュー / サーフゴー',
    summary: [
      '壁なし。起点役3体(ステロ+あくび・どくびし+おきみやげ・でんじは+おきみやげ)でエースを無償で出す',
      '能力Pは全員ダメ計・素早さで調整(根拠は md)',
      'メガは1体(リザードンX)',
    ],
    members: [
      P('カバルドン', '起点(ステロ・あくび)', { speciesId: 'hippowdon', nature: 'impish', sp: { hp: 18, def: 16, spd: 32 }, item: 'sitrusberry', ability: 'Sand Stream', moves: ['stealthrock', 'yawn', 'earthquake', 'slackoff'] }),
      P('キラフロル', '起点(どくびし・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['toxicspikes', 'stealthrock', 'memento', 'sludgewave'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガリザードンX', '積みエース(りゅうのまい)', { speciesId: 'charizardmegax', nature: 'jolly', sp: { atk: 24, def: 6, spd: 19, spe: 17 }, item: 'charizarditex', ability: 'Tough Claws', moves: ['dragondance', 'flareblitz', 'dragonclaw', 'earthquake'] }),
      P('カイリュー', '積みエース(りゅうのまい)', { speciesId: 'dragonite', nature: 'adamant', sp: { hp: 3, atk: 32, def: 11, spe: 20 }, item: 'lumberry', ability: 'Multiscale', moves: ['dragondance', 'extremespeed', 'outrage', 'firepunch'] }),
      P('サーフゴー', '積みエース(わるだくみ)', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['nastyplot', 'makeitrain', 'shadowball', 'focusblast'] }),
    ],
    howTo: [
      'カバ先発: ステロ → あくび(相手が交代 or 眠る間にエースを出す)',
      'ラティ先発: S170で最速ガブより先に でんじは → おきみやげ',
      'キラ先発: どくびし/ステロ → おきみやげ(タスキで最低2回動く)',
      'エースは1回積んで上から殴る。起点役は使い切ってよい',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'カバルドン', back: 'サーフゴー+リザX', mega: 'リザX' },
      { vs: 'ドラゴン(ガブ・マンダ・メガカイリュー)', lead: 'ラティオス', back: 'リザX+カイリュー', mega: 'リザX' },
      { vs: '受け(カバ・グライオン・アーマーガア)', lead: 'キラフロル', back: 'サーフゴー+カイリュー', mega: 'なし' },
      { vs: '電気・ルカリオ', lead: 'カバルドン', back: 'リザX+カイリュー', mega: 'リザX' },
    ],
    weak: [
      { vs: 'メガグソク', plan: 'であいがしらで起点役が崩れる → サーフゴーを残す(ふいうち2回耐えは不可、+2シャドボ乱1)' },
      { vs: 'ちょうはつ', plan: 'ラティはメンタルハーブで1回無効。カバ・キラは攻撃技で削る' },
      { vs: 'ヒードラン', plan: 'エースの穴(ふうせんでじしん無効)。カバ じしん・キラ だいちで先に削る' },
      { vs: '砂', plan: 'カバの砂でリザX・カイリューが削れる → カバ先発後は短期決戦' },
      { vs: 'きりばらい(アーマーガア)', plan: 'どくびし・ステロが消える → サーフ+2 シャドボ乱1で先に倒す' },
    ],
    aces: {
      screens: false,
      list: [
        { member: 3, boosts: { atk: 1, spe: 1 } },
        { member: 4, boosts: { atk: 1, spe: 1 } },
        { member: 5, boosts: { spa: 2 } },
      ],
      why: {
        3: '全ポケモンから選出(上位20への◎○数が最多)。+1でS225。グソク・アーマーガア・マスカ・ミミッキュ・ルカリオZ・エレキを上から確1。フェアリー半減',
        4: 'マルスケで1回は確実に積める。ラムで相手のあくびを無視、しんそく',
        5: '1位アシレ・3位グソクを見る特殊エース。おうごんのからだで あくび・ちょうはつ無効',
      },
    },
    leads: {
      default: 'カバルドン',
      rules: [
        { ids: ['garchomp', 'salamencemega', 'dragonitemega'], lead: 'ラティオス', why: 'S170で先に でんじは/おきみやげ' },
        { ids: ['hippowdon', 'gliscor', 'corviknight'], lead: 'キラフロル', why: '受けに どくびし+おきみやげ' },
      ],
    },
  },
  {
    id: 'm9-tenkai-b',
    name: '3起点展開・壁なし(手持ちのみ)',
    style: '展開',
    date: '2026-12-09',
    status: 'v3・全員手持ち',
    source: 'M9_展開構築v3_2026-12-09.md',
    axis: 'ブラッキー(あくび)/ラティオス(おきみやげ) → メガリザX / カイリュー / サーフゴー',
    summary: [
      '案Aのカバルドンをブラッキー(あくび・ちょうはつ)に替えた手持ち版',
      '能力Pは全員ダメ計・素早さで調整(根拠は md)',
      'メガは1体(リザードンX)',
    ],
    members: [
      P('ブラッキー', '起点(あくび・ちょうはつ)', { speciesId: 'umbreon', nature: 'calm', sp: { hp: 25, def: 21, spd: 20 }, item: 'leftovers', ability: 'Inner Focus', moves: ['yawn', 'taunt', 'thunderwave', 'foulplay'] }),
      P('キラフロル', '起点(ステロ・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'memento', 'sludgewave', 'earthpower'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガリザードンX', '積みエース(りゅうのまい)', { speciesId: 'charizardmegax', nature: 'jolly', sp: { atk: 24, def: 6, spd: 19, spe: 17 }, item: 'charizarditex', ability: 'Tough Claws', moves: ['dragondance', 'flareblitz', 'dragonclaw', 'earthquake'] }),
      P('カイリュー', '積みエース(りゅうのまい)', { speciesId: 'dragonite', nature: 'adamant', sp: { hp: 3, atk: 32, def: 11, spe: 20 }, item: 'lumberry', ability: 'Multiscale', moves: ['dragondance', 'extremespeed', 'outrage', 'firepunch'] }),
      P('サーフゴー', '積みエース(わるだくみ)', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['nastyplot', 'makeitrain', 'shadowball', 'focusblast'] }),
    ],
    howTo: [
      'ブラッキー先発: あくび → 交代先に ちょうはつ/でんじは',
      'ラティ先発: S170で最速ガブより先に でんじは → おきみやげ',
      'グソクがいる時はキラ先発(であいがしら1/4)',
    ],
    picks: [
      { vs: '基本 / 特殊多', lead: 'ブラッキー', back: 'サーフゴー+リザX', mega: 'リザX' },
      { vs: 'メガグソクあり', lead: 'キラフロル', back: 'サーフゴー+カイリュー', mega: 'なし' },
      { vs: 'ドラゴン(ガブ・マンダ・メガカイリュー)', lead: 'ラティオス', back: 'リザX+カイリュー', mega: 'リザX' },
      { vs: '受け(カバ・グライオン)', lead: 'キラフロル', back: 'サーフゴー+カイリュー', mega: 'なし' },
    ],
    weak: [
      { vs: 'メガグソク', plan: 'ブラッキーは であいがしら確1 → キラ先発' },
      { vs: 'ちょうはつ', plan: 'ラティはメンタルハーブ。ブラッキーは イカサマで殴る' },
      { vs: 'きりばらい(アーマーガア)', plan: 'ブラッキー ちょうはつで止める。リザX フレドラ確1' },
      { vs: 'ヒードラン', plan: 'エースの穴。キラ だいちのちから・サーフ きあいだまで削る' },
    ],
    aces: {
      screens: false,
      list: [
        { member: 3, boosts: { atk: 1, spe: 1 } },
        { member: 4, boosts: { atk: 1, spe: 1 } },
        { member: 5, boosts: { spa: 2 } },
      ],
      why: {
        3: '全ポケモンから選出(上位20への◎○数が最多)。+1でS225。グソク・アーマーガア・マスカ・ミミッキュ・ルカリオZ・エレキを上から確1。フェアリー半減',
        4: 'マルスケで1回は確実に積める。ラムで相手のあくびを無視、しんそく',
        5: '1位アシレ・3位グソクを見る特殊エース。おうごんのからだで あくび・ちょうはつ無効',
      },
    },
    leads: {
      default: 'ブラッキー',
      rules: [
        { ids: ['golisopodmega'], lead: 'キラフロル', why: 'ブラッキーは であいがしら確1' },
        { ids: ['garchomp', 'salamencemega', 'dragonitemega'], lead: 'ラティオス', why: 'S170で先に でんじは/おきみやげ' },
        { ids: ['hippowdon', 'gliscor'], lead: 'キラフロル', why: '受けに ステロ+おきみやげ' },
      ],
    },
  },
  {
    id: 'm9-taimen-b',
    name: '対面ミミロップ(メガ2体版)',
    style: '対面',
    date: '2026-12-09',
    status: '採用(12/9)・能力P再調整',
    source: 'M9_対面構築_2026-12-08.md',
    axis: 'メガミミロップ or メガメタグロス + カイリュー/ガブ',
    summary: ['対面性能重視。メガはミミかグロスの片方だけ選出', 'キラフロル先発でステロ → 後続の確定数を減らす'],
    members: [
      P('メガミミロップ', 'メガ候補1(先制・格闘)', { speciesId: 'lopunnymega', nature: 'jolly', sp: { hp: 19, atk: 26, spe: 21 }, item: 'lopunnite', ability: 'Scrappy', moves: ['fakeout', 'closecombat', 'tripleaxel', 'firepunch'] }),
      P('メガメタグロス', 'メガ候補2(鋼・広範囲)', { speciesId: 'metagrossmega', nature: 'jolly', sp: { hp: 17, atk: 21, spe: 28 }, item: 'metagrossite', ability: 'Tough Claws', moves: ['ironhead', 'icepunch', 'thunderpunch', 'earthquake'] }),
      P('カイリュー', 'ハチマキ物理', { speciesId: 'dragonite', nature: 'adamant', sp: { hp: 32, atk: 32, spd: 2 }, item: 'choiceband', ability: 'Multiscale', moves: ['extremespeed', 'outrage', 'earthquake', 'firepunch'] }),
      P('ガブリアス', 'スカーフ(電気・速い相手)', { speciesId: 'garchomp', nature: 'jolly', sp: { hp: 19, atk: 32, spe: 15 }, item: 'choicescarf', ability: 'Rough Skin', moves: ['earthquake', 'outrage', 'rockslide', 'firefang'] }),
      P('キラフロル', 'タスキ先発・ステロ', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['powergem', 'sludgewave', 'earthpower', 'stealthrock'] }),
      P('ゲッコウガ', '特殊アタッカー(きずなへんげ)', { speciesId: 'greninjabond', nature: 'timid', sp: { hp: 3, spa: 24, spd: 18, spe: 21 }, item: 'lifeorb', ability: 'Battle Bond', moves: ['darkpulse', 'icebeam', 'surf', 'sludgewave'] }),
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
