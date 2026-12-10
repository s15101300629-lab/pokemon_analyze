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
    status: 'v6・オオニューラのみ要スカウト',
    source: 'M9_展開構築v6_2026-12-09.md',
    axis: 'ギャラドス(いかく・でんじは)/ラティオス(おきみやげ) → メガカイリュー / オオニューラ / サーフゴー',
    summary: [
      '壁なし・積み技なし。v4 からカバルドン・フラエッテ・ヒードランを外して再構築(12/9)',
      '代わりは全ポケモンから採点。種族値の条件(合計500以上・攻撃側100以上・S80以上)つき',
      'エースはメガカイリューと組んで上位20の穴が最少の2体(穴はガブのみ)',
      '能力Pは全員ダメ計・素早さで総当たり調整(根拠は md)',
    ],
    members: [
      P('ギャラドス', '起点(いかく・でんじは・ちょうはつ)', { speciesId: 'gyarados', nature: 'bold', sp: { hp: 32, def: 14, spd: 20 }, item: 'sitrusberry', ability: 'Intimidate', moves: ['thunderwave', 'taunt', 'dragontail', 'waterfall'] }),
      P('キラフロル', '起点(どくびし・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['toxicspikes', 'stealthrock', 'memento', 'sludgewave'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガカイリュー', 'エース(特殊・メガ)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 19, spa: 27, spe: 20 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('オオニューラ', 'エース(たつじんのおび)', { speciesId: 'sneasler', nature: 'jolly', sp: { hp: 32, atk: 30, def: 4 }, item: 'expertbelt', ability: 'Poison Touch', moves: ['closecombat', 'direclaw', 'rockslide', 'xscissor'] }),
      P('サーフゴー', 'エース(珠)', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 12, spa: 22, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['shadowball', 'thunderbolt', 'surf', 'makeitrain'] }),
    ],
    howTo: [
      'ギャラドス先発: いかくで物理を削ぎ でんじは/ちょうはつ → ドラゴンテールで流して削る',
      'ラティ先発: S170で最速ガブより先に でんじは → おきみやげ',
      'キラ先発: どくびし/ステロ → おきみやげ(タスキで最低2回動く)',
      'エースは積まずに即攻撃。ステロ・どくびしで確定数を1つ減らす',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'ギャラドス', back: 'オオニューラ+サーフゴー', mega: 'なし' },
      { vs: 'ガブ・マンダ・ドラゴン', lead: 'ラティオス', back: 'メガカイリュー+サーフゴー', mega: 'カイリュー' },
      { vs: 'メガグソク・ルカリオZ', lead: 'ギャラドス', back: 'メガカイリュー+オオニューラ', mega: 'カイリュー' },
      { vs: '受け(カバ・グライオン・アーマーガア)', lead: 'キラフロル', back: 'メガカイリュー+サーフゴー', mega: 'カイリュー' },
    ],
    weak: [
      { vs: 'ガブリアス', plan: 'エースで確1が取れない穴。ラティオス でんじは → メガカイリュー りゅうせいぐん(146%~)で確1' },
      { vs: 'メガボーマンダ・メガカイリュー', plan: 'オオニューラ・サーフゴーは不利 → メガカイリュー りゅうせいぐん、ギャラドスのいかく' },
      { vs: 'レジエレキ', plan: 'ギャラドス・ラティは不利 → オオニューラ インファイト確1' },
    ],
    aces: {
      screens: false,
      list: [{ member: 3 }, { member: 4 }, { member: 5 }],
      why: {
        3: '特殊メガカイリュー(DBは物理型が主流で読まれにくい)。マルスケ+S154で、りゅうせいぐん・ねっぷうがガブ・ラティ・マンダ・グソク・ルカリオZに確1',
        4: 'たつじんのおび。フェイタルクローでアシレーヌ確1、インファイトでヒードラン・マスカ・ブリジュ・エレキ確1、いわなだれでリザY確1',
        5: '珠シャドーボールでラティオス確1、ゴールドラッシュでミミッキュ確1。ラティアス・アーマーガア・エレキにも有利',
      },
    },
    leads: {
      default: 'ギャラドス',
      rules: [
        { ids: ['garchomp', 'salamencemega'], lead: 'ラティオス', why: 'S170で先に でんじは/おきみやげ' },
        { ids: ['hippowdon', 'gliscor', 'corviknight'], lead: 'キラフロル', why: '受けに どくびし+おきみやげ' },
      ],
    },
  },
  {
    id: 'm9-tenkai-b',
    name: '3起点展開・積みなし(手持ちのみ)',
    style: '展開',
    date: '2026-12-09',
    status: 'v6・全員手持ち',
    source: 'M9_展開構築v6_2026-12-09.md',
    axis: 'ブラッキー(あくび)/ラティオス(おきみやげ) → メガカイリュー / ブリジュラス / サーフゴー',
    summary: [
      '壁なし・積み技なし。v4 からリザードン・アーマーガアを外して再構築(12/9)',
      'エースは手持ちから採点(種族値の条件つき)。メガカイリューと組んで上位20の穴が最少の2体',
      '能力Pは全員ダメ計・素早さで総当たり調整(根拠は md)',
    ],
    members: [
      P('ブラッキー', '起点(あくび・ちょうはつ)', { speciesId: 'umbreon', nature: 'calm', sp: { hp: 25, def: 21, spd: 20 }, item: 'leftovers', ability: 'Inner Focus', moves: ['yawn', 'taunt', 'thunderwave', 'foulplay'] }),
      P('キラフロル', '起点(ステロ・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'memento', 'sludgewave', 'earthpower'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガカイリュー', 'エース(特殊・メガ)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 19, spa: 27, spe: 20 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('ブリジュラス', 'エース(たつじんのおび)', { speciesId: 'archaludon', nature: 'modest', sp: { hp: 32, spa: 26, spe: 3, spd: 5 }, item: 'expertbelt', ability: 'Stamina', moves: ['dracometeor', 'flashcannon', 'thunderbolt', 'aurasphere'] }),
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
      { vs: 'ミミッキュ・マスカ・ラティアス', lead: 'ブラッキー', back: 'サーフゴー+ブリジュラス', mega: 'なし' },
    ],
    weak: [
      { vs: 'アシレーヌ', plan: 'エースで確1が取れない穴。でんじは+ステロ → サーフゴー 10まんボルト(61%~)2発' },
      { vs: 'ガブリアス', plan: '確1が取れない穴。ラティオス でんじは → メガカイリュー りゅうせいぐん(146%~)' },
      { vs: 'ヒードラン', plan: 'サーフゴー・ブリジュは不利 → メガカイリュー なみのり ○' },
      { vs: 'メガギャラドス', plan: 'ブリジュは削りきれない → メガカイリュー りゅうせいぐん+ステロ' },
    ],
    aces: {
      screens: false,
      list: [{ member: 3 }, { member: 4 }, { member: 5 }],
      why: {
        3: '特殊メガカイリュー(DBは物理型が主流で読まれにくい)。マルスケ+S154で、りゅうせいぐん・ねっぷうがガブ・ラティ・マンダ・グソク・ルカリオZに確1',
        4: 'たつじんのおび・ひかえめ。りゅうせいぐんでマスカ・エレキ確1、ラスターカノンでミミッキュ確1。H32+じきゅうりょくで居座れる',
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
    id: 'm9-center-a',
    name: '中心構築 クッション入り(手持ち不問)',
    style: 'サイクル',
    date: '2026-12-09',
    status: 'v4・エルレイド/ヒートロトム要スカウト',
    source: 'M9_中心構築_2026-12-09.md',
    axis: 'カイリュー(クッション)→ アシレーヌ + メガガブZ or メガメタグロス / エルレイド / ヒートロトム',
    summary: [
      'v3: クッション役を全ポケモンから耐久で採点 → マルスケ・ずぶといカイリュー(土台と合わせて上位20全員を半分未満で受けられる)',
      'v4: ドラゴン過多のためラティオスを外し、ドラゴン以外の採点1位スカーフヒートロトムに。上位20の穴なし',
      '能力Pは素早さライン→確1を保つ最小火力→残りを耐久に総当たり(根拠は md)',
    ],
    members: [
      P('アシレーヌ', 'チョッキ・ドラン/グライ処理', { speciesId: 'primarina', nature: 'modest', sp: { hp: 32, def: 7, spa: 27 }, item: 'assaultvest', ability: 'Torrent', moves: ['sparklingaria', 'moonblast', 'energyball', 'flipturn'] }),
      P('メガガブZ', 'メガ候補1(特殊・S196)', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('メガメタグロス', 'メガ候補2(ドラゴン・ミミ処理)', { speciesId: 'metagrossmega', nature: 'jolly', sp: { hp: 15, atk: 21, def: 2, spe: 28 }, item: 'metagrossite', ability: 'Tough Claws', moves: ['ironhead', 'icepunch', 'thunderpunch', 'earthquake'] }),
      P('カイリュー', 'クッション(でんじは・はねやすめ)', { speciesId: 'dragonite', nature: 'bold', sp: { hp: 32, def: 26, spd: 8 }, item: 'rockyhelmet', ability: 'Multiscale', moves: ['thunderwave', 'roost', 'dragontail', 'extremespeed'] }),
      P('エルレイド', '珠・ドラン/ブリジュ/ギャラ処理', { speciesId: 'gallade', nature: 'jolly', sp: { hp: 6, atk: 24, def: 14, spe: 22 }, item: 'lifeorb', ability: 'Steadfast', moves: ['closecombat', 'icepunch', 'leafblade', 'rockslide'] }),
      P('ヒートロトム', 'スカーフ(S225)・グソク/ゴリ/アマガ/ルカリオZ処理', { speciesId: 'rotomheat', nature: 'timid', sp: { hp: 10, spa: 25, spe: 31 }, item: 'choicescarf', ability: 'Levitate', moves: ['overheat', 'thunderbolt', 'darkpulse', 'voltswitch'] }),
    ],
    howTo: [
      'カイリュー先発 → でんじは/ドラゴンテールで場を整える → アタッカーを安全に出す',
      'マルスケが切れたら はねやすめ。メガネりゅうせいぐんはマルスケ無しだと確1',
      'メガは選出で1体だけ(ガブZ or グロス)',
    ],
    picks: [
      { vs: '結論パ(ラティグソクドランアシレ)', lead: 'カイリュー', back: 'メガメタグロス+ヒートロトム', mega: 'グロス' },
      { vs: 'ドラゴン多(ガブ・マンダ・ラティ兄妹)', lead: 'カイリュー', back: 'メガメタグロス+エルレイド', mega: 'グロス' },
      { vs: '受け・サイクル(カバ・アマガ・グライ)', lead: 'カイリュー', back: 'アシレーヌ+メガメタグロス', mega: 'グロス' },
      { vs: '速攻(マスカ・イダイ・エレキ・リザY)', lead: 'カイリュー', back: 'メガガブZ+ヒートロトム', mega: 'ガブZ' },
    ],
    weak: [
      { vs: '相手のラティオス', plan: '◎なし → グロス れいパン87.9%~+カイリュー しんそく' },
      { vs: 'メガネりゅうせいぐん', plan: 'マルスケ無しのカイリューは確1 → グロスで受ける' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'カイリュー', rules: [] },
  },
  {
    id: 'm9-center-b',
    name: '中心構築 クッション入り(手持ちのみ)',
    style: 'サイクル',
    date: '2026-12-09',
    status: 'v5・採用候補(12/9)・全員手持ち',
    source: 'M9_中心構築_2026-12-09.md',
    axis: 'カイリュー(クッション)→ アシレーヌ + メガガブZ or メガメタグロス / サーフゴー / マスカーニャ',
    summary: [
      'v3: クッション役を全ポケモンから耐久で採点 → マルスケ・ずぶといカイリュー(土台と合わせて上位20全員を半分未満で受けられる)',
      'v5: 6体目はユーザー選択でスカーフマスカーニャ(S280でエレキ抜き、イダイ確1)。上位20の穴なし',
      '能力Pは素早さライン→確1を保つ最小火力→残りを耐久に総当たり(根拠は md)',
    ],
    members: [
      P('アシレーヌ', 'チョッキ・ドラン/グライ処理', { speciesId: 'primarina', nature: 'modest', sp: { hp: 32, def: 7, spa: 27 }, item: 'assaultvest', ability: 'Torrent', moves: ['sparklingaria', 'moonblast', 'energyball', 'flipturn'] }),
      P('メガガブZ', 'メガ候補1(特殊・S196)', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('メガメタグロス', 'メガ候補2(ドラゴン・ミミ処理)', { speciesId: 'metagrossmega', nature: 'jolly', sp: { hp: 15, atk: 21, def: 2, spe: 28 }, item: 'metagrossite', ability: 'Tough Claws', moves: ['ironhead', 'icepunch', 'thunderpunch', 'earthquake'] }),
      P('カイリュー', 'クッション(でんじは・はねやすめ)', { speciesId: 'dragonite', nature: 'bold', sp: { hp: 32, def: 26, spd: 8 }, item: 'rockyhelmet', ability: 'Multiscale', moves: ['thunderwave', 'roost', 'dragontail', 'extremespeed'] }),
      P('サーフゴー', '珠・ラティ/ミミ/ブリジュ処理', { speciesId: 'gholdengo', nature: 'timid', sp: { hp: 9, def: 4, spa: 21, spe: 32 }, item: 'lifeorb', ability: 'Good as Gold', moves: ['makeitrain', 'shadowball', 'thunderbolt', 'surf'] }),
      P('マスカーニャ', 'スカーフ(S280)・イダイ/ラティ/アシレ処理', { speciesId: 'meowscarada', nature: 'jolly', sp: { def: 14, atk: 25, spe: 27 }, item: 'choicescarf', ability: 'Protean', moves: ['flowertrick', 'playrough', 'thunderpunch', 'uturn'] }),
    ],
    howTo: [
      'カイリュー先発 → でんじは/ドラゴンテールで場を整える → アタッカーを安全に出す',
      'マルスケが切れたら はねやすめ。メガネりゅうせいぐんはマルスケ無しだと確1',
      'メガは選出で1体だけ(ガブZ or グロス)',
    ],
    picks: [
      { vs: '結論パ', lead: 'カイリュー', back: 'アシレーヌ+メガガブZ', mega: 'ガブZ' },
      { vs: 'ドラゴン多', lead: 'カイリュー', back: 'メガメタグロス+サーフゴー', mega: 'グロス' },
      { vs: '受け・サイクル', lead: 'カイリュー', back: 'アシレーヌ+サーフゴー', mega: 'なし' },
      { vs: '速攻', lead: 'カイリュー', back: 'アシレーヌ+メガガブZ', mega: 'ガブZ' },
    ],
    weak: [
      { vs: 'ヒードラン・メガギャラ', plan: '○止まり → ドラン=アシレ、ギャラ=カイリュー でんじは+ガブZ' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'カイリュー', rules: [] },
  },
  {
    id: 'm9-center-c',
    name: '中心構築 メガ読ませない(手持ち不問)',
    style: 'サイクル',
    date: '2026-12-09',
    status: 'v2・12/9・カビゴン/レジスチル/フラエッテ要スカウト',
    source: 'M9_中心構築_読まれない版_2026-12-09.md',
    axis: 'アシレーヌ + メガガブZ or メガカイリュー / カビゴン / レジスチル / フラエッテ',
    summary: [
      'メガ候補は「非メガ型も多い」ガブリアス・カイリュー。見せ合いでどちらがメガか(メガがいるか)読めない',
      '型は採点で一番強いものを採用(無理にずらさない)。ダメ計はメガネ/ハチマキ/チョッキ修正後',
      '上位20の合計52・穴0',
    ],
    members: [
      P('アシレーヌ', 'メガネ・ドラン/カバ/ラティアス/グライ/ルカZ処理', { speciesId: 'primarina', nature: 'modest', sp: { hp: 28, def: 1, spa: 22, spd: 15 }, item: 'choicespecs', ability: 'Torrent', moves: ['sparklingaria', 'moonblast', 'energyball', 'flipturn'] }),
      P('メガガブZ', 'メガ候補1(ガブはメガ34%・タスキ/スカーフ/オボンもある)', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('メガカイリュー', 'メガ候補2(カイリューはメガ28%・ほけん42%/ハチマキ16%)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 21, spa: 21, spe: 24 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('カビゴン', 'クッション(あくび・アンコール)', { speciesId: 'snorlax', nature: 'careful', sp: { hp: 32, def: 32, spd: 2 }, item: 'leftovers', ability: 'Immunity', moves: ['bodyslam', 'highhorsepower', 'yawn', 'encore'] }),
      P('レジスチル', 'ハチマキ・マスカ/エレキ/ミミ/ラティ/ブリジュ処理', { speciesId: 'registeel', nature: 'adamant', sp: { hp: 32, atk: 13, def: 21 }, item: 'choiceband', ability: 'Clear Body', moves: ['icespinner', 'superpower', 'thunderpunch', 'earthquake'] }),
      P('フラエッテ(えいえんのはな)', 'スカーフ(S237)・ガブ/ラティアス/ルカZ/ギャラ処理', { speciesId: 'floetteeternal', nature: 'timid', sp: { hp: 10, spa: 24, spe: 32 }, item: 'choicescarf', ability: 'Flower Veil', moves: ['lightofruin', 'chillingwater', 'alluringvoice', 'dazzlinggleam'] }),
    ],
    howTo: ['メガは選出で1体(ガブZ or カイリュー)', 'ガブ・カイリューは非メガ型も多いので、出すまでメガ枠がばれない'],
    picks: [
      { vs: '基本(穴なし)', lead: 'レジスチル', back: 'メガカイリュー+フラエッテ', mega: 'カイリュー' },
      { vs: '結論パ(アシ/グソク/ドラン/カバ)', lead: 'アシレーヌ', back: 'メガガブZ+レジスチル', mega: 'ガブZ' },
      { vs: 'ドラン・カバ・グライ', lead: 'アシレーヌ', back: 'メガカイリュー+レジスチル', mega: 'カイリュー' },
      { vs: '受け・サイクル', lead: 'カビゴン', back: 'アシレーヌ+メガガブZ', mega: 'ガブZ' },
    ],
    weak: [
      { vs: 'アシレーヌ', plan: '他は△以下 → レジスチルで対応(○)' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'レジスチル', rules: [] },
  },
  {
    id: 'm9-center-d',
    name: '中心構築 メガ読ませない(手持ちのみ)',
    style: 'サイクル',
    date: '2026-12-09',
    status: 'v2・12/9・全員手持ち',
    source: 'M9_中心構築_読まれない版_2026-12-09.md',
    axis: 'アシレーヌ + メガガブZ or メガカイリュー / アーマーガア / ルカリオ / ヘイラッシャ',
    summary: [
      'メガ候補は「非メガ型も多い」ガブリアス・カイリュー。見せ合いでどちらがメガか(メガがいるか)読めない',
      '型は採点で一番強いものを採用(無理にずらさない)。ダメ計はメガネ/ハチマキ/チョッキ修正後',
      '上位20の合計51・穴2(アシレーヌ・ラティオス)',
    ],
    members: [
      P('アシレーヌ', 'メガネ・ドラン/カバ/ラティアス/グライ/ルカZ処理', { speciesId: 'primarina', nature: 'modest', sp: { hp: 28, def: 1, spa: 22, spd: 15 }, item: 'choicespecs', ability: 'Torrent', moves: ['sparklingaria', 'moonblast', 'energyball', 'flipturn'] }),
      P('メガガブZ', 'メガ候補1(ガブはメガ34%・タスキ/スカーフ/オボンもある)', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('メガカイリュー', 'メガ候補2(カイリューはメガ28%・ほけん42%/ハチマキ16%)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 21, spa: 21, spe: 24 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('アーマーガア', 'クッション(はねやすめ・ちょうはつ)', { speciesId: 'corviknight', nature: 'calm', sp: { hp: 32, def: 3, spd: 31 }, item: 'leftovers', ability: 'Pressure', moves: ['bodypress', 'uturn', 'roost', 'taunt'] }),
      P('ルカリオ', '珠(非メガ)・マスカ/ブリジュ処理', { speciesId: 'lucario', nature: 'jolly', sp: { hp: 14, atk: 30, def: 22 }, item: 'lifeorb', ability: 'Steadfast', moves: ['highjumpkick', 'icepunch', 'payback', 'meteormash'] }),
      P('ヘイラッシャ', 'ハチマキ・ガブ/ドラン/ミミ/ルカZ処理', { speciesId: 'dondozo', nature: 'adamant', sp: { hp: 21, atk: 13, spd: 32 }, item: 'choiceband', ability: 'Unaware', moves: ['wavecrash', 'icefang', 'earthquake', 'crunch'] }),
    ],
    howTo: ['メガは選出で1体(ガブZ or カイリュー)', 'ガブ・カイリューは非メガ型も多いので、出すまでメガ枠がばれない'],
    picks: [
      { vs: '基本', lead: 'アシレーヌ', back: 'メガガブZ+ヘイラッシャ', mega: 'ガブZ' },
      { vs: 'ブリジュ・マスカ', lead: 'アシレーヌ', back: 'メガガブZ+ルカリオ', mega: 'ガブZ' },
      { vs: 'ルカZ・ドラン・ガブ', lead: 'ヘイラッシャ', back: 'メガカイリュー+ルカリオ', mega: 'カイリュー' },
      { vs: '受け・サイクル', lead: 'アーマーガア', back: 'アシレーヌ+メガガブZ', mega: 'ガブZ' },
    ],
    weak: [
      { vs: 'アシレーヌ', plan: '全員△ → メガネ ムーンフォースで先に削る' },
      { vs: 'ラティオス', plan: '全員△以下 → アシレ/ガブZ/カイリューで削る' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'アシレーヌ', rules: [] },
  },
  {
    id: 'm9-kira-a',
    name: '削り構築(手持ち不問)',
    style: '展開',
    date: '2026-12-10',
    status: 'v2・12/10・レジスチル/シャワーズ要スカウト',
    source: 'M9_削り構築_2026-12-10.md',
    axis: 'キラフロル(ステロ+どくびし)→ゴツメカイリュー→ ガブZ / レジスチル / シャワーズ / ミミロップ',
    summary: [
      'キラフロルがステロ+どくびし → ゴツメカイリューで削る → 物理/特殊アタッカーで倒し切る',
      'メガミミロップ・キラフロル・ゴツメカイリューは固定。残り3体を全ポケモンから、削り後のHPで採点',
      'v2: アシレーヌ・ラティオスをレジスチルで○に。仕上げ4体で上位20の穴なし(合計50)。ステロ+毒後のHPで計算',
    ],
    members: [
      P('メガミミロップ', 'メガ候補1(ねこだまし・先制)', { speciesId: 'lopunnymega', nature: 'jolly', sp: { hp: 19, atk: 26, spe: 21 }, item: 'lopunnite', ability: 'Scrappy', moves: ['fakeout', 'closecombat', 'tripleaxel', 'firepunch'] }),
      P('キラフロル', 'タスキ先発・ステロ+どくびし', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'toxicspikes', 'powergem', 'sludgewave'] }),
      P('カイリュー', 'ゴツメ・削り役(でんじは・ドラゴンテール)', { speciesId: 'dragonite', nature: 'bold', sp: { hp: 32, def: 26, spd: 8 }, item: 'rockyhelmet', ability: 'Multiscale', moves: ['thunderwave', 'roost', 'dragontail', 'extremespeed'] }),
      P('メガガブZ', 'メガ候補2(ガブはメガ34%・タスキ/スカーフもある)・特殊', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('シャワーズ', 'スカーフ(S186)・ガブ/グライ/ヒードラン/カイリュー処理', { speciesId: 'vaporeon', nature: 'timid', sp: { hp: 8, def: 14, spd: 2, spa: 14, spe: 28 }, item: 'choicescarf', ability: 'Water Absorb', moves: ['icebeam', 'surf', 'shadowball', 'alluringvoice'] }),
      P('レジスチル', 'ハチマキ・アシレ/ラティ/マスカ/エレキ処理', { speciesId: 'registeel', nature: 'adamant', sp: { hp: 32, atk: 18, def: 15, spd: 1 }, item: 'choiceband', ability: 'Clear Body', moves: ['icespinner', 'superpower', 'earthquake', 'thunderpunch'] }),
    ],
    howTo: ['キラフロル先発でステロ+どくびし → カイリューで削る/でんじは → 仕上げ役', 'メガは選出で1体(ミミロップ or ガブZ)。ガブZはミミロップと同時には出さない', '仕上げは1体だけ。アシレ・ラティ・ミミッキュ・ブリジュ→レジスチル、グソク・マンダ・マスカ・カイリュー・リザY→ガブZ、ガブ・グライ・ヒードラン→シャワーズ'],
    picks: [
      { vs: 'アシレ・ラティオス・ミミッキュ・ブリジュ', lead: 'キラフロル', back: 'カイリュー+レジスチル', mega: 'なし' },
      { vs: 'グソク・マンダ・マスカ・カイリュー・リザY', lead: 'キラフロル', back: 'カイリュー+ガブZ', mega: 'ガブZ' },
      { vs: 'ガブ・グライ・ヒードラン', lead: 'キラフロル', back: 'カイリュー+シャワーズ', mega: 'なし' },
      { vs: 'ギャラ', lead: 'キラフロル', back: 'カイリュー+ミミロップ', mega: 'ミミロップ' },
    ],
    weak: [
      { vs: 'アシレーヌ・ラティオス', plan: 'レジスチル ○ 止まり(◎ではない)。ステロ+毒+ゴツメで削ってから出す' },
      { vs: '1戦に出せる仕上げは1体', plan: '穴なしは6体全員を見た時の話。選出で仕上げ役を読み違えないこと' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'キラフロル', rules: [] },
  },
  {
    id: 'm9-kira-b',
    name: '削り構築(手持ちのみ)',
    style: '展開',
    date: '2026-12-10',
    status: '12/10・全員手持ち(アシレ・ラティが△止まりで不可。案Aを推奨)',
    source: 'M9_削り構築_2026-12-10.md',
    axis: 'キラフロル(ステロ+どくびし)→ゴツメカイリュー→ ガブZ / リザードン / アーマーガア / ミミロップ',
    summary: [
      'キラフロルがステロ+どくびし → ゴツメカイリューで削る → 物理/特殊アタッカーで倒し切る',
      'メガミミロップ・キラフロル・ゴツメカイリューは固定。残り3体を全ポケモンから、削り後のHPで採点',
      '仕上げ4体の合計52・穴2(アシレーヌ・ラティオス)',
    ],
    members: [
      P('メガミミロップ', 'メガ候補1(ねこだまし・先制)', { speciesId: 'lopunnymega', nature: 'jolly', sp: { hp: 19, atk: 26, spe: 21 }, item: 'lopunnite', ability: 'Scrappy', moves: ['fakeout', 'closecombat', 'tripleaxel', 'firepunch'] }),
      P('キラフロル', 'タスキ先発・ステロ+どくびし', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'toxicspikes', 'powergem', 'sludgewave'] }),
      P('カイリュー', 'ゴツメ・削り役(でんじは・ドラゴンテール)', { speciesId: 'dragonite', nature: 'bold', sp: { hp: 32, def: 26, spd: 8 }, item: 'rockyhelmet', ability: 'Multiscale', moves: ['thunderwave', 'roost', 'dragontail', 'extremespeed'] }),
      P('メガガブZ', 'メガ候補2(ガブはメガ34%・タスキ/スカーフもある)・特殊', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('リザードン', 'メガネ(非メガ)・仕上げ特殊', { speciesId: 'charizard', nature: 'timid', sp: { hp: 9, def: 1, spa: 32, spe: 24 }, item: 'choicespecs', ability: 'Blaze', moves: ['overheat', 'dragonpulse', 'ancientpower', 'airslash'] }),
      P('アーマーガア', 'ハチマキ・ガブ/ミミ/ゴリ/マスカ処理', { speciesId: 'corviknight', nature: 'adamant', sp: { hp: 22, atk: 30, spd: 14 }, item: 'choiceband', ability: 'Pressure', moves: ['bravebird', 'payback', 'bodypress', 'doubleedge'] }),
    ],
    howTo: ['キラフロル先発でステロ+どくびし → カイリューで削る/でんじは → 仕上げ役', 'メガは選出で1体(ミミロップ or ガブZ)。ガブZはミミロップと同時には出さない', 'リザードンはステロ4倍弱点。相手のステロ(ガブ等)に注意'],
    picks: [
      { vs: '結論パ(アシ/グソク/ドラン)', lead: 'キラフロル', back: 'カイリュー+ガブZ', mega: 'ガブZ' },
      { vs: 'ミミッキュ・ブリジュ・ルカZ', lead: 'キラフロル', back: 'カイリュー+リザードン', mega: 'なし' },
      { vs: 'ガブ・ゴリ・マスカ', lead: 'キラフロル', back: 'カイリュー+アーマーガア', mega: 'なし' },
      { vs: 'ドラン・ギャラ', lead: 'キラフロル', back: 'カイリュー+ミミロップ', mega: 'ミミロップ' },
    ],
    weak: [
      { vs: 'アシレーヌ・ラティオス', plan: '全員△以下(穴) → ステロ+毒で削ってからガブZ/アーマーガア' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'キラフロル', rules: [] },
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
