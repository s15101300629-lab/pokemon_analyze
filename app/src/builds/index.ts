/**
 * 構築資料(閲覧用)。元資料は analysis/*.md(プロジェクト共有フォルダ)。
 * 新しい構築は先頭に追加する。
 */
import type { Preset } from '../presets'
import type { AceSpec } from './ace'

const P = (label: string, role: string, p: Omit<BuildMember, 'label' | 'role'>): BuildMember => ({ label, role, ...p })

/** 能力Pの短い表記(例: H12 C32 S22) */
const SP_LABEL = [['hp', 'H'], ['atk', 'A'], ['def', 'B'], ['spa', 'C'], ['spd', 'D'], ['spe', 'S']] as const
export const spText = (sp: Preset['sp']) =>
  SP_LABEL.filter(([k]) => sp[k]).map(([k, l]) => `${l}${sp[k]}`).join(' ')

/** 両版で共通の5体の能力P意図(M9_ステロ展開_能力P持ち物_2026-12-13.md) */
const WHY = {
  salamence: [
    'ユーザー指定。A32で火力最大(いじっぱりA216)',
    'S23=163: 無補正最速メガメタグロス(162)抜き。りゅうのまい1回で244',
    'H11: 残り',
  ],
  golisopod: [
    'ユーザー指定。A32で火力最大、H31で耐久を確保',
    'S2=62: 無振りメガグソクミラー(60)抜き(推測)。D1は端数',
  ],
  primarina: [
    'C32: ステロ後に上位50の36型を確1(ラティオス・メガマンダ・ヒードラン等)',
    'H32: 被確1を10型に抑える(S振りだと22型)',
    'S2=82: バンギラス81・アシレ/ギルガルド80を抜く',
  ],
  hippowdon: [
    'H32 D24: 1発で落ちるのは3型のみ。オボン込みで2発耐え35/51型',
    'B10: 物理はほぼ元から2発耐え → 特殊側に厚く(H32 B32だと2発耐え21型)',
  ],
  garchomp: [
    'S32=154: メガリザY・メガバシャーモ152、キラフロル151を抜く',
    'A32いじっぱり: 確1が初手17型・ステロ後26型(ようきより4〜5型多い)',
    'H2: 残り。タスキで1発は耐える前提',
  ],
}

export interface BuildMember extends Preset {
  role: string
  /** 能力Pの振り方の意図(素早さライン・確定数・耐える攻撃) */
  spWhy?: string[]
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
      '戦略: カバ or ガブでステロ → アシレ(メガネ)で崩す → レジエレキ(S242)とメガで上から掃除',
      'メガ2体は技・能力Pともユーザー指定。残り4体は対上位50で計算(ステロ後の確定数・素早さライン)',
      'メガネはアシレ(ステロ後の確1 36型)。エレキは珠(メガネと差1型、技固定なし)',
      '弱点の一貫なし。氷はマンダ・ガブ(4倍)・カバの3体 → アシレ・グソクを残す',
    ],
    members: [
      P('メガボーマンダ', 'エース(メガ・物理)', { speciesId: 'salamencemega', nature: 'adamant', sp: { hp: 11, atk: 32, spe: 23 }, item: 'salamencite', ability: 'Aerilate', moves: ['thrash', 'dragondance', 'flamethrower', 'earthquake'], spWhy: WHY.salamence }),
      P('メガグソクムシャ', 'エース(メガ・物理)', { speciesId: 'golisopodmega', nature: 'adamant', sp: { hp: 31, atk: 32, spd: 1, spe: 2 }, item: 'golisopite', ability: 'Tough Claws', moves: ['ironhead', 'firstimpression', 'closecombat', 'drillrun'], spWhy: WHY.golisopod }),
      P('レジエレキ', '掃除(珠・S242)', { speciesId: 'regieleki', nature: 'modest', sp: { hp: 12, spa: 32, spe: 22 }, item: 'lifeorb', ability: 'Transistor', moves: ['thunderbolt', 'voltswitch', 'hyperbeam', 'thunderwave'], spWhy: ['S22=242: スカーフイエッサン241・スカーフポリゴンZ234・メガガブZ/メガルカリオZ223を抜く', 'C32ひかえめ: ステロ後確1 10型(おくびょうだと9型)', 'H12: スカーフマスカーニャのトリックフラワーを耐える(83-98%。H2だと落ちうる)'] }),
      P('アシレーヌ', 'エース(メガネ)', { speciesId: 'primarina', nature: 'modest', sp: { hp: 32, spa: 32, spe: 2 }, item: 'choicespecs', ability: 'Liquid Voice', moves: ['sparklingaria', 'moonblast', 'icebeam', 'energyball'], spWhy: WHY.primarina }),
      P('カバルドン', '起点(ステロ・あくび)', { speciesId: 'hippowdon', nature: 'careful', sp: { hp: 32, def: 10, spd: 24 }, item: 'sitrusberry', ability: 'Sand Stream', moves: ['stealthrock', 'yawn', 'earthquake', 'slackoff'], spWhy: WHY.hippowdon }),
      P('ガブリアス', '起点(タスキ・ステロ)', { speciesId: 'garchomp', nature: 'adamant', sp: { hp: 2, atk: 32, spe: 32 }, item: 'focussash', ability: 'Rough Skin', moves: ['stealthrock', 'earthquake', 'outrage', 'rocktomb'], spWhy: WHY.garchomp }),
    ],
    howTo: [
      '先発カバ(物理相手): ステロ → あくびで交代を強いる → じしん/なまけるで居座り、2回目の起点にする',
      '先発ガブ(特殊相手): タスキで1回耐えてステロ → じしん。ドラゴンにはげきりん、速い相手にはがんせきふうじで後続を助ける',
      '中盤: アシレは引き先から出してムーンフォースが基本(単技で確1 23型)。毒・電気・草技持ちが残っていたら固定を嫌って引く',
      '終盤: ステロで削れた相手をレジエレキ(S242)の10まんボルトで上から倒す。地面にははかいこうせん、速いスカーフにはでんじは',
      'メガは1戦1体: 物理で抜くならマンダ(りゅうのまい1回で全抜き)、鈍足・受け相手はグソク(であいがしら・インファイト)',
    ],
    picks: [
      { vs: '基本(物理多め: ガブ・グソク・ゴリランダー・ドドゲザン)', lead: 'カバルドン', back: 'アシレーヌ+メガボーマンダ', mega: 'ボーマンダ' },
      { vs: '特殊多め(ラティオス・サーフゴー・メガゲッコウガ・リザY)', lead: 'ガブリアス', back: 'レジエレキ+メガボーマンダ', mega: 'ボーマンダ' },
      { vs: '水・飛行多め(ギャラドス・イダイトウ・アーマーガア・ムクホーク)', lead: 'ガブリアス', back: 'レジエレキ+アシレーヌ', mega: 'なし' },
      { vs: '受け・鈍足(カバ・ヘイラッシャ・ブラッキー・グライオン)', lead: 'カバルドン', back: 'メガグソクムシャ+アシレーヌ', mega: 'グソクムシャ' },
    ],
    weak: [
      { vs: '氷技(メガセグレイブ・キュウコンA・ゲッコウガ・ポリゴンZ)', plan: 'マンダ・ガブ・カバが弱点 → アシレ・グソクを残す' },
      { vs: 'スカーフマスカーニャ', plan: 'エレキより速い → エレキはH12で技を耐える(83-98%)、アシレのムーンフォースで確1' },
      { vs: '地面(ガブ・メガラグラージ・グライオン)', plan: 'エレキの電気が無効 → アシレのれいとうビーム/エナジーボール、エレキははかいこうせん' },
    ],
  },
  {
    id: 'm9-sr-gholdengo',
    name: 'ステロ展開・サーフゴー版(メガマンダ・メガグソク指定)',
    style: '展開',
    date: '2026-12-14',
    status: 'レジエレキ→サーフゴー(ユーザー指定)。サーフゴーの能力Pは対上位50で決定',
    source: 'M9_ステロ展開_能力P持ち物_2026-12-13.md',
    axis: 'カバルドン or ガブリアスでステロ → アシレーヌ(メガネ)・サーフゴー(珠)・メガで倒し切る',
    summary: [
      '戦略: ステロで削り、鋼のサーフゴーで氷・ドラゴン・フェアリー技を受けてから珠で反撃。アシレ・メガで締める',
      'サーフゴー: ひかえめ珠 H30 C32 S4。ステロ後の確1 33型(スカーフ20・メガネ無し)。S108でゴリランダー・ロトムを抜く',
      'エレキ版より速さは落ちるが、氷・ドラゴン・フェアリー半減が3体(アシレ・グソク・サーフゴー)になり弱点補完が良い',
      'ゴールドラッシュは特攻が下がるので締めに使う。きあいだまは命中70(バンギラス・ドドゲザン・メガメタグロス用)',
    ],
    members: [
      P('メガボーマンダ', 'エース(メガ・物理)', { speciesId: 'salamencemega', nature: 'adamant', sp: { hp: 11, atk: 32, spe: 23 }, item: 'salamencite', ability: 'Aerilate', moves: ['thrash', 'dragondance', 'flamethrower', 'earthquake'], spWhy: WHY.salamence }),
      P('メガグソクムシャ', 'エース(メガ・物理)', { speciesId: 'golisopodmega', nature: 'adamant', sp: { hp: 31, atk: 32, spd: 1, spe: 2 }, item: 'golisopite', ability: 'Tough Claws', moves: ['ironhead', 'firstimpression', 'closecombat', 'drillrun'], spWhy: WHY.golisopod }),
      P('サーフゴー', '受け出し+エース(珠)', { speciesId: 'gholdengo', nature: 'modest', sp: { hp: 30, spa: 32, spe: 4 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['shadowball', 'makeitrain', 'focusblast', 'thunderbolt'], spWhy: ['C32ひかえめ: ステロ後確1 33/51型(おくびょうだと29型)', 'S4=108: ゴリランダー107・ロトム106を抜く(S30でメガギャラ・カイリュー抜きも可だが被確1が16→25型に増える)', 'H30: 残りを耐久へ。被確1 16型'] }),
      P('アシレーヌ', 'エース(メガネ)', { speciesId: 'primarina', nature: 'modest', sp: { hp: 32, spa: 32, spe: 2 }, item: 'choicespecs', ability: 'Liquid Voice', moves: ['sparklingaria', 'moonblast', 'icebeam', 'energyball'], spWhy: WHY.primarina }),
      P('カバルドン', '起点(ステロ・あくび)', { speciesId: 'hippowdon', nature: 'careful', sp: { hp: 32, def: 10, spd: 24 }, item: 'sitrusberry', ability: 'Sand Stream', moves: ['stealthrock', 'yawn', 'earthquake', 'slackoff'], spWhy: WHY.hippowdon }),
      P('ガブリアス', '起点(タスキ・ステロ)', { speciesId: 'garchomp', nature: 'adamant', sp: { hp: 2, atk: 32, spe: 32 }, item: 'focussash', ability: 'Rough Skin', moves: ['stealthrock', 'earthquake', 'outrage', 'rocktomb'], spWhy: WHY.garchomp }),
    ],
    howTo: [
      '先発カバ(物理相手): ステロ → あくび。カバに来る特殊アタッカー(ラティオス等)にはサーフゴーへ引く',
      '先発ガブ(特殊相手): タスキでステロ → じしん。フェアリー・氷・ドラゴン技を読んだらサーフゴーに引く',
      '中盤: サーフゴーはドラゴン・フェアリー・氷・格闘・ノーマル技に後出し(格闘・ノーマルは無効)。シャドーボールで削り、ゴールドラッシュは倒し切る時',
      'アシレはムーンフォースが基本。炎技の相手(ヒードラン・リザY・バシャーモ)はアシレで受ける',
      'メガは1戦1体: 抜くならマンダ、鈍足・受け相手はグソク',
    ],
    picks: [
      { vs: '基本(物理多め: ガブ・グソク・ゴリランダー・ドドゲザン)', lead: 'カバルドン', back: 'アシレーヌ+メガボーマンダ', mega: 'ボーマンダ' },
      { vs: 'ドラゴン・フェアリー多め(ラティオス・ラティアス・メガガブZ・ミミッキュ・キュウコンA)', lead: 'ガブリアス', back: 'サーフゴー+メガグソクムシャ', mega: 'グソクムシャ' },
      { vs: '特殊多め(サーフゴー・メガゲッコウガ・メガゲンガー・エレキ)', lead: 'ガブリアス', back: 'サーフゴー+メガボーマンダ', mega: 'ボーマンダ' },
      { vs: '受け・鈍足(カバ・ヘイラッシャ・ブラッキー・グライオン)', lead: 'カバルドン', back: 'メガグソクムシャ+アシレーヌ', mega: 'グソクムシャ' },
    ],
    weak: [
      { vs: '炎(ヒードラン・メガリザY・メガバシャーモ)', plan: 'グソク(4倍)・サーフゴーが弱点 → アシレで受けてアリアで返す' },
      { vs: '地面(ガブ・メガラグラージ・カバ)', plan: 'サーフゴー・カバ以外で対応。マンダ(浮く)、アシレのれいとうビーム/エナジーボール' },
      { vs: 'ゴースト・悪(メガゲンガー・ドドゲザン・マスカーニャ)', plan: 'サーフゴーは不利。ドドゲザンにはきあいだま/グソクのインファイト、ゲンガーにはマンダ' },
    ],
  },
]