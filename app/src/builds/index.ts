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
    name: '3起点展開(手持ち不問)',
    style: '展開',
    date: '2026-12-09',
    status: '新規・オーロンゲ/カバルドン要スカウト',
    source: 'M9_展開構築v2_2026-12-09.md',
    axis: 'オーロンゲ(いたずら両壁→すてゼリフ) → メガギャラ / カイリュー / サーフゴー',
    summary: [
      '起点役3体(壁・ステロあくび・どくびしおきみやげ)で、エース3体を無償で出して積ませる',
      'オーロンゲはいたずらごころで壁が先に貼れる → 両壁+すてゼリフがほぼ確定',
      'メガは1体(ギャラドス)',
    ],
    members: [
      P('オーロンゲ', '起点(いたずら両壁・すてゼリフ)', { speciesId: 'grimmsnarl', nature: 'careful', sp: { hp: 32, def: 2, spd: 32 }, item: 'lightclay', ability: 'Prankster', moves: ['reflect', 'lightscreen', 'partingshot', 'taunt'] }),
      P('カバルドン', '起点(ステロ・あくび)', { speciesId: 'hippowdon', nature: 'impish', sp: { hp: 32, def: 32, spd: 2 }, item: 'sitrusberry', ability: 'Sand Stream', moves: ['stealthrock', 'yawn', 'earthquake', 'slackoff'] }),
      P('キラフロル', '起点(どくびし・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['toxicspikes', 'stealthrock', 'memento', 'sludgewave'] }),
      P('メガギャラドス', '積みエース(りゅうのまい)', { speciesId: 'gyaradosmega', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'gyaradosite', ability: 'Mold Breaker', moves: ['dragondance', 'waterfall', 'crunch', 'icefang'] }),
      P('カイリュー', '積みエース(りゅうのまい)', { speciesId: 'dragonite', nature: 'adamant', sp: { hp: 2, atk: 32, spe: 32 }, item: 'lumberry', ability: 'Multiscale', moves: ['dragondance', 'extremespeed', 'outrage', 'firepunch'] }),
      P('サーフゴー', '積みエース(わるだくみ)', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['nastyplot', 'makeitrain', 'shadowball', 'focusblast'] }),
    ],
    howTo: [
      '先発オーロンゲ: リフレクター → ひかりのかべ → すてゼリフでエースを出す(全部先制)',
      'カバ先発: ステロ → あくび(交代 or 眠る間にエースを出す)',
      'キラ先発: どくびし/ステロ → おきみやげ',
      'エースは壁下で1回積んで上から殴る。起点役は使い切ってよい',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'オーロンゲ', back: 'サーフゴー+ギャラ', mega: 'ギャラ' },
      { vs: '電気・ルカリオ(じしんが通る)', lead: 'カバルドン', back: 'ギャラ+カイリュー', mega: 'ギャラ' },
      { vs: '受け(カバ・グライオン・アーマーガア)', lead: 'キラフロル', back: 'サーフゴー+カイリュー', mega: 'なし' },
      { vs: 'ドラゴン多', lead: 'オーロンゲ', back: 'ギャラ+カイリュー', mega: 'ギャラ' },
    ],
    weak: [
      { vs: 'あく(メガギャラ・ドドゲザン)', plan: 'すてゼリフ・ちょうはつが効かない → 壁だけ貼って倒させる' },
      { vs: 'きりばらい(アーマーガア)', plan: 'キラ先発で どくびし → サーフ・カイリューで先に倒す' },
      { vs: '砂', plan: 'カバの砂でギャラ・カイリューのHPが削れる → カバ先発の後は短期決戦' },
      { vs: 'アシレ先発', plan: 'カバはアリア確1圏 → オーロンゲ先発(壁下45%)' },
    ],
    aces: {
      screens: true,
      list: [
        { member: 3, boosts: { atk: 1, spe: 1 } },
        { member: 4, boosts: { atk: 1, spe: 1 } },
        { member: 5, boosts: { spa: 2 } },
      ],
      why: {
        3: '壁下で最も硬い(D150・いかく)。ラティ兄妹・ドラン・ドラゴン・エレキ・リザに通る',
        4: 'マルスケ+壁で一番積みやすい。ラムで相手のあくびを無視、しんそく',
        5: '1位アシレ・3位グソクを見る特殊エース。おうごんのからだで あくび・ちょうはつ無効',
      },
    },
    leads: {
      default: 'オーロンゲ',
      rules: [
        { ids: ['regieleki', 'lucariomegaz'], lead: 'カバルドン', why: 'じしん確1・電気無効' },
        { ids: ['hippowdon', 'gliscor', 'corviknight'], lead: 'キラフロル', why: '受けに どくびし+おきみやげ' },
      ],
    },
  },
  {
    id: 'm9-tenkai-b',
    name: '3起点展開(手持ちのみ)',
    style: '展開',
    date: '2026-12-09',
    status: '新規(全員手持ち)',
    source: 'M9_展開構築v2_2026-12-09.md',
    axis: 'ブリジュラス(がんじょう両壁)/ブラッキー(あくび) → メガギャラ / カイリュー / サーフゴー',
    summary: [
      '起点役3体: 両壁(ブリジュ)・あくび/ちょうはつ(ブラッキー)・ステロ/おきみやげ(キラ)',
      '前案のガブを外してブラッキーを入れ、起点役を3体に',
      'メガは1体(ギャラドス)',
    ],
    members: [
      P('ブリジュラス', '起点(がんじょう両壁)', { speciesId: 'archaludon', nature: 'calm', sp: { hp: 32, def: 2, spd: 32 }, item: 'lightclay', ability: 'Sturdy', moves: ['reflect', 'lightscreen', 'thunderwave', 'dracometeor'] }),
      P('ブラッキー', '起点(あくび・ちょうはつ)', { speciesId: 'umbreon', nature: 'calm', sp: { hp: 32, def: 2, spd: 32 }, item: 'leftovers', ability: 'Inner Focus', moves: ['yawn', 'taunt', 'thunderwave', 'foulplay'] }),
      P('キラフロル', '起点(ステロ・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'memento', 'sludgewave', 'earthpower'] }),
      P('メガギャラドス', '積みエース(りゅうのまい)', { speciesId: 'gyaradosmega', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'gyaradosite', ability: 'Mold Breaker', moves: ['dragondance', 'waterfall', 'crunch', 'icefang'] }),
      P('カイリュー', '積みエース(りゅうのまい)', { speciesId: 'dragonite', nature: 'adamant', sp: { hp: 2, atk: 32, spe: 32 }, item: 'lumberry', ability: 'Multiscale', moves: ['dragondance', 'extremespeed', 'outrage', 'firepunch'] }),
      P('サーフゴー', '積みエース(わるだくみ)', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 2, spa: 32, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['nastyplot', 'makeitrain', 'shadowball', 'focusblast'] }),
    ],
    howTo: [
      '先発ブリジュ: リフレクター → ひかりのかべ(がんじょうで2回動ける)',
      'ブラッキー先発(特殊が多い時): あくび → 交代先にちょうはつ/でんじは',
      'がんじょう貫通(トリアク・かたやぶり・ねこだまし)にはキラ先発: ステロ → おきみやげ',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'ブリジュラス', back: 'サーフゴー+ギャラ', mega: 'ギャラ' },
      { vs: '特殊多(ラティ・ドラン・アシレ、グソクなし)', lead: 'ブラッキー', back: 'ギャラ+サーフゴー', mega: 'ギャラ' },
      { vs: 'マスカ・メガギャラ(がんじょう貫通)', lead: 'キラフロル', back: 'ギャラ+カイリュー', mega: 'ギャラ' },
      { vs: '受け(カバ・グライオン)', lead: 'キラフロル', back: 'サーフゴー+カイリュー', mega: 'なし' },
    ],
    weak: [
      { vs: 'メガグソク', plan: 'ブラッキーは であいがしら確1 → ブリジュ先発、エースはサーフゴー' },
      { vs: 'ちょうはつ', plan: 'ブリジュ りゅうせいぐん・ブラッキー イカサマで殴る' },
      { vs: 'きりばらい(アーマーガア)', plan: 'ブラッキー ちょうはつで止める' },
    ],
    aces: {
      screens: true,
      list: [
        { member: 3, boosts: { atk: 1, spe: 1 } },
        { member: 4, boosts: { atk: 1, spe: 1 } },
        { member: 5, boosts: { spa: 2 } },
      ],
      why: {
        3: '壁下で最も硬い(D150・いかく)。ラティ兄妹・ドラン・ドラゴン・エレキ・リザに通る',
        4: 'マルスケ+壁で一番積みやすい。ラムで相手のあくびを無視、しんそく',
        5: '1位アシレ・3位グソクを見る特殊エース。おうごんのからだで あくび・ちょうはつ無効',
      },
    },
    leads: {
      default: 'ブリジュラス',
      rules: [
        { ids: ['meowscarada', 'gyaradosmega'], lead: 'キラフロル', why: 'トリアク・かたやぶりで がんじょう貫通' },
        { ids: ['hippowdon', 'gliscor'], lead: 'キラフロル', why: '受けに ステロ+おきみやげ' },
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
