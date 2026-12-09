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
    name: '3起点展開・積みなし(手持ち不問)',
    style: '展開',
    date: '2026-12-09',
    status: 'v5・タブンネ/ユキノオー要スカウト',
    source: 'M9_展開構築v5_2026-12-09.md',
    axis: 'タブンネ(あくび・いやしのねがい)/ラティオス(おきみやげ) → メガカイリュー / ユキノオー / ルカリオ',
    summary: [
      '壁なし・積み技なし。v4 からカバルドン・フラエッテ・ヒードランを外して再構築(12/9)',
      '代わりは全ポケモン(M-9 使用可)から採点。エースはメガカイリューと組んで上位20の穴が最少の2体',
      '能力Pは全員ダメ計・素早さで総当たり調整(根拠は md)',
    ],
    members: [
      P('タブンネ', '起点(あくび・でんじは・いやしのねがい)', { speciesId: 'audino', nature: 'calm', sp: { hp: 32, def: 16, spd: 18 }, item: 'sitrusberry', ability: 'Regenerator', moves: ['yawn', 'thunderwave', 'healingwish', 'encore'] }),
      P('キラフロル', '起点(どくびし・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['toxicspikes', 'stealthrock', 'memento', 'sludgewave'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガカイリュー', 'エース(特殊・メガ)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 19, spa: 27, spe: 20 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('ユキノオー', 'エース(スカーフ)', { speciesId: 'abomasnow', nature: 'jolly', sp: { hp: 8, atk: 28, spe: 30 }, item: 'choicescarf', ability: 'Snow Warning', moves: ['icehammer', 'woodhammer', 'icespinner', 'icepunch'] }),
      P('ルカリオ', 'エース(珠)', { speciesId: 'lucario', nature: 'jolly', sp: { hp: 6, atk: 30, spe: 30 }, item: 'lifeorb', ability: 'Steadfast', moves: ['highjumpkick', 'meteormash', 'icepunch', 'blazekick'] }),
    ],
    howTo: [
      'タブンネ先発: あくび → 交代先に でんじは。仕事後 いやしのねがい でエースを満タンで出す',
      'ラティ先発: S170で最速ガブより先に でんじは → おきみやげ',
      'キラ先発: どくびし/ステロ → おきみやげ(タスキで最低2回動く)',
      'エースは積まずに即攻撃。ステロ・どくびしで確定数を1つ減らす',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'タブンネ', back: 'メガカイリュー+ユキノオー', mega: 'カイリュー' },
      { vs: 'ドラゴン(ガブ・マンダ・ラティ兄妹)', lead: 'ラティオス', back: 'ユキノオー+メガカイリュー', mega: 'カイリュー' },
      { vs: 'マスカ・ミミッキュ・ブリジュ', lead: 'キラフロル', back: 'ルカリオ+メガカイリュー', mega: 'カイリュー' },
      { vs: '受け(カバ・グライオン・アーマーガア)', lead: 'キラフロル', back: 'メガカイリュー+ユキノオー', mega: 'カイリュー' },
    ],
    weak: [
      { vs: 'メガラティアス', plan: 'エースで確1が取れない穴。ラティオス でんじは → メガカイリュー りゅうせいぐん(107%~)で上から確1' },
      { vs: 'ヒードラン・リザY', plan: 'ユキノオー・ルカリオは炎で確1 → 出さない。メガカイリュー(なみのり・りゅうせいぐん)で対応' },
      { vs: 'メガグソク', plan: 'ユキノオーは であいがしら確1。メガカイリュー ねっぷう確1、タブンネは76%で耐える' },
    ],
    aces: {
      screens: false,
      list: [{ member: 3 }, { member: 4 }, { member: 5 }],
      why: {
        3: '特殊メガカイリュー(DBは物理型が主流で読まれにくい)。マルスケ+S154で、りゅうせいぐん・ねっぷうがガブ・ラティ・マンダ・グソク・ルカリオZに確1',
        4: 'スカーフでS181(最速ラティオス178抜き)。アイスハンマーでガブ・ラティオスを上から確1、ウッドハンマーでアシレーヌ確1',
        5: '珠とびひざげりでマスカ・ブリジュ確1、コメットパンチでミミッキュ確1。グソク・ドランを削る役も',
      },
    },
    leads: {
      default: 'タブンネ',
      rules: [
        { ids: ['garchomp', 'salamencemega', 'latiasmega'], lead: 'ラティオス', why: 'S170で先に でんじは/おきみやげ' },
        { ids: ['hippowdon', 'gliscor', 'corviknight'], lead: 'キラフロル', why: '受けに どくびし+おきみやげ' },
      ],
    },
  },
  {
    id: 'm9-tenkai-b',
    name: '3起点展開・積みなし(手持ちのみ)',
    style: '展開',
    date: '2026-12-09',
    status: 'v5・全員手持ち',
    source: 'M9_展開構築v5_2026-12-09.md',
    axis: 'ブラッキー(あくび)/ラティオス(おきみやげ) → メガカイリュー / ブリジュラス / サーフゴー',
    summary: [
      '壁なし・積み技なし。v4 からリザードン・アーマーガアを外して再構築(12/9)',
      'エースは手持ちから採点。メガカイリューと組んで上位20の穴が最少の2体',
      '能力Pは全員ダメ計・素早さで総当たり調整(根拠は md)',
    ],
    members: [
      P('ブラッキー', '起点(あくび・ちょうはつ)', { speciesId: 'umbreon', nature: 'calm', sp: { hp: 25, def: 21, spd: 20 }, item: 'leftovers', ability: 'Inner Focus', moves: ['yawn', 'taunt', 'thunderwave', 'foulplay'] }),
      P('キラフロル', '起点(ステロ・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'memento', 'sludgewave', 'earthpower'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガカイリュー', 'エース(特殊・メガ)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 19, spa: 27, spe: 20 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('ブリジュラス', 'エース(スカーフ)', { speciesId: 'archaludon', nature: 'timid', sp: { hp: 32, spa: 18, spe: 5, def: 9, spd: 2 }, item: 'choicescarf', ability: 'Stamina', moves: ['dracometeor', 'flashcannon', 'aurasphere', 'thunderbolt'] }),
      P('サーフゴー', 'エース(珠)', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 12, spa: 22, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['shadowball', 'thunderbolt', 'surf', 'makeitrain'] }),
    ],
    howTo: [
      'ブラッキー先発: あくび → 交代先に ちょうはつ/でんじは',
      'ラティ先発: S170で最速ガブより先に でんじは → おきみやげ',
      'グソクがいる時はキラ先発(ブラッキーは であいがしら確1)',
      'エースは積まずに即攻撃',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'ブラッキー', back: 'メガカイリュー+ブリジュラス', mega: 'カイリュー' },
      { vs: 'メガグソクあり', lead: 'キラフロル', back: 'メガカイリュー+ブリジュラス', mega: 'カイリュー' },
      { vs: 'ドラゴン(ガブ・マンダ・ラティ)', lead: 'ラティオス', back: 'ブリジュラス+メガカイリュー', mega: 'カイリュー' },
      { vs: 'ミミッキュ・ラティアス・アーマーガア', lead: 'ブラッキー', back: 'サーフゴー+メガカイリュー', mega: 'カイリュー' },
    ],
    weak: [
      { vs: 'アシレーヌ', plan: 'エースで確1が取れない穴。でんじは+ステロ → サーフゴー 10まんボルト(61%~)2発' },
      { vs: 'ヒードラン', plan: 'サーフゴー・ブリジュは不利 → メガカイリュー なみのり ○' },
      { vs: 'メガギャラドス', plan: 'ブリジュは削りきれない → メガカイリュー りゅうせいぐん+ステロ' },
    ],
    aces: {
      screens: false,
      list: [{ member: 3 }, { member: 4 }, { member: 5 }],
      why: {
        3: '特殊メガカイリュー(DBは物理型が主流で読まれにくい)。マルスケ+S154で、りゅうせいぐん・ねっぷうがガブ・ラティ・マンダ・グソク・ルカリオZに確1',
        4: 'スカーフでS181(最速ラティオス178抜き)。りゅうせいぐんでガブ・ラティオス・マンダ・エレキを上から確1。H32で耐久も確保',
        5: '珠シャドーボールでラティオス確1、ゴールドラッシュでミミッキュ確1。ラティアス・アーマーガア・エレキにも有利',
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
