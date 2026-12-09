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
    status: 'v4・カバルドン/フラエッテ/ヒードラン要スカウト',
    source: 'M9_展開構築v4_2026-12-09.md',
    axis: 'カバルドン(ステロ・あくび)/ラティオス(おきみやげ) → メガカイリュー / フラエッテ / ヒードラン',
    summary: [
      '壁なし・積み技なし。起点役で削り+無償降臨 → 高火力(メガ・スカーフ・珠)で上から倒す',
      'エース3体は全ポケモンから採点し、組合せで上位20の穴が最も少ない3体',
      '能力Pは全員ダメ計・素早さで調整(根拠は md)',
    ],
    members: [
      P('カバルドン', '起点(ステロ・あくび)', { speciesId: 'hippowdon', nature: 'impish', sp: { hp: 18, def: 16, spd: 32 }, item: 'sitrusberry', ability: 'Sand Stream', moves: ['stealthrock', 'yawn', 'earthquake', 'slackoff'] }),
      P('キラフロル', '起点(どくびし・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['toxicspikes', 'stealthrock', 'memento', 'sludgewave'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガカイリュー', 'エース(特殊・メガ)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 19, spa: 27, spe: 20 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('フラエッテ(えいえんのはな)', 'エース(スカーフ)', { speciesId: 'floetteeternal', nature: 'timid', sp: { hp: 32, spd: 9, spe: 25 }, item: 'choicescarf', ability: 'Flower Veil', moves: ['lightofruin', 'energyball', 'chillingwater', 'alluringvoice'] }),
      P('ヒードラン', 'エース(珠)', { speciesId: 'heatran', nature: 'modest', sp: { hp: 32, spa: 14, spd: 20 }, item: 'lifeorb', ability: 'Flash Fire', moves: ['overheat', 'powergem', 'dragonpulse', 'flashcannon'] }),
    ],
    howTo: [
      'カバ先発: ステロ → あくび(相手が交代 or 眠る間にエースを出す)',
      'ラティ先発: S170で最速ガブより先に でんじは → おきみやげ',
      'キラ先発: どくびし/ステロ → おきみやげ(タスキで最低2回動く)',
      'エースは積まずに即攻撃。ステロ・どくびしで確定数を1つ減らす',
    ],
    picks: [
      { vs: '基本 / ラティグソクドランアシレ', lead: 'カバルドン', back: 'メガカイリュー+ヒードラン', mega: 'カイリュー' },
      { vs: 'ドラゴン(ガブ・マンダ・ラティ)', lead: 'ラティオス', back: 'フラエッテ+メガカイリュー', mega: 'カイリュー' },
      { vs: '鋼・虫(グソク・アーマーガア・ブリジュ)', lead: 'キラフロル', back: 'ヒードラン+メガカイリュー', mega: 'カイリュー' },
      { vs: '受け(カバ・グライオン)', lead: 'キラフロル', back: 'メガカイリュー+ヒードラン', mega: 'カイリュー' },
    ],
    weak: [
      { vs: 'アシレーヌ', plan: 'エース3体で確1が取れない穴。キラ ヘドウェ74%~+ステロで削ってからメガカイリュー' },
      { vs: 'ちょうはつ', plan: 'ラティはメンタルハーブで1回無効。カバ・キラは攻撃技で削る' },
      { vs: '砂', plan: 'カバの砂でメガカイリュー・フラエッテが削れる → 短期決戦' },
    ],
    aces: {
      screens: false,
      list: [{ member: 3 }, { member: 4 }, { member: 5 }],
      why: {
        3: '特殊メガカイリュー(DBは物理型が主流で読まれにくい)。マルスケ+S154で、りゅうせいぐん・ねっぷうがガブ・ラティ・マンダ・グソク・マスカに確1',
        4: 'スカーフでS225(最速メガルカリオZ抜き)。はめつのひかりでガブ・ラティ・マンダ・マスカ・エレキを上から確1',
        5: '珠オーバーヒートでグソク・アーマーガア・マスカ・ゴリ・ブリジュに確1。鋼・虫の受けを崩す',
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
    name: '3起点展開・積みなし(手持ちのみ)',
    style: '展開',
    date: '2026-12-09',
    status: 'v4・全員手持ち',
    source: 'M9_展開構築v4_2026-12-09.md',
    axis: 'ブラッキー(あくび)/ラティオス(おきみやげ) → メガカイリュー / リザードン / アーマーガア',
    summary: [
      '壁なし・積み技なし。エースは手持ちから組合せ採点で最上位の3体',
      '能力Pは全員ダメ計・素早さで調整(根拠は md)',
      'メガは1体(カイリュー)',
    ],
    members: [
      P('ブラッキー', '起点(あくび・ちょうはつ)', { speciesId: 'umbreon', nature: 'calm', sp: { hp: 25, def: 21, spd: 20 }, item: 'leftovers', ability: 'Inner Focus', moves: ['yawn', 'taunt', 'thunderwave', 'foulplay'] }),
      P('キラフロル', '起点(ステロ・おきみやげ)', { speciesId: 'glimmora', nature: 'timid', sp: { hp: 9, spa: 25, spe: 32 }, item: 'focussash', ability: 'Toxic Debris', moves: ['stealthrock', 'memento', 'sludgewave', 'earthpower'] }),
      P('ラティオス', '起点(でんじは・おきみやげ)', { speciesId: 'latios', nature: 'timid', sp: { hp: 8, def: 31, spa: 2, spe: 25 }, item: 'mentalherb', ability: 'Levitate', moves: ['memento', 'thunderwave', 'dracometeor', 'lusterpurge'] }),
      P('メガカイリュー', 'エース(特殊・メガ)', { speciesId: 'dragonitemega', nature: 'timid', sp: { hp: 19, spa: 27, spe: 20 }, item: 'dragoninite', ability: 'Multiscale', moves: ['dracometeor', 'heatwave', 'airslash', 'surf'] }),
      P('リザードン', 'エース(スカーフ)', { speciesId: 'charizard', nature: 'timid', sp: { hp: 28, spa: 21, spe: 17 }, item: 'choicescarf', ability: 'Blaze', moves: ['overheat', 'dragonpulse', 'ancientpower', 'airslash'] }),
      P('アーマーガア', 'エース(珠)', { speciesId: 'corviknight', nature: 'adamant', sp: { hp: 32, atk: 12, def: 11, spd: 11 }, item: 'lifeorb', ability: 'Mirror Armor', moves: ['bravebird', 'payback', 'ironhead', 'bodypress'] }),
    ],
    howTo: [
      'ブラッキー先発: あくび → 交代先に ちょうはつ/でんじは',
      'ラティ先発: S170で最速ガブより先に でんじは → おきみやげ',
      'グソクがいる時はキラ先発(であいがしら1/4)',
      'エースは積まずに即攻撃',
    ],
    picks: [
      { vs: '基本 / 特殊多', lead: 'ブラッキー', back: 'メガカイリュー+リザードン', mega: 'カイリュー' },
      { vs: 'メガグソクあり', lead: 'キラフロル', back: 'リザードン+メガカイリュー', mega: 'カイリュー' },
      { vs: 'ドラゴン(ガブ・マンダ)', lead: 'ラティオス', back: 'メガカイリュー+アーマーガア', mega: 'カイリュー' },
      { vs: 'ゴリ・マスカ・ミミッキュ', lead: 'ブラッキー', back: 'アーマーガア+リザードン', mega: 'なし' },
    ],
    weak: [
      { vs: 'アシレーヌ・ラティ・ブリジュ', plan: '確1が取れない穴 → ステロ+でんじはで削ってから殴る' },
      { vs: 'メガグソク', plan: 'ブラッキーは であいがしら確1 → キラ先発、リザ オバヒ確1' },
      { vs: 'ヒードラン・リザY', plan: '珠アーマーガアはマグスト・かえんほうしゃ確1圏 → 出さない' },
    ],
    aces: {
      screens: false,
      list: [{ member: 3 }, { member: 4 }, { member: 5 }],
      why: {
        3: '特殊メガカイリュー(DBは物理型が主流で読まれにくい)。マルスケ+S154で、りゅうせいぐん・ねっぷうがガブ・ラティ・マンダ・グソク・マスカに確1',
        4: 'スカーフでS225(最速メガルカリオZ抜き)。オーバーヒートでグソク・マスカ・ルカリオZ・アーマーガアに確1',
        5: '高耐久アタッカー。珠ブレイブバード・アイヘでゴリ・マスカ・ミミッキュに確1、ガブ・マンダの物理を2回耐える',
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
    name: '中心構築 読まれない版(手持ち不問)',
    style: 'サイクル',
    date: '2026-12-09',
    status: '12/9・ヘラクロス/ヒスイヌメルゴン要スカウト',
    source: 'M9_中心構築_読まれない版_2026-12-09.md',
    axis: 'アシレーヌ(メガネ)+メガガブZ or メガメタグロス / アーマーガア / ヘラクロス / ヒスイヌメルゴン',
    summary: [
      '制約(種族値の足切り・除外)を外し、守るのは「相手から読めない型」と「メガ2体(選出1)」だけ',
      'メガネ・ハチマキ・チョッキの計算漏れを修正した calc で全ポケモンを採点し直し',
      '6体目: ハチマキヘラクロス(使用率120位)・スカーフ臆病ヒスイヌメルゴン(主流はチョッキ控えめ)。上位20の合計55・穴1(アシレーヌ)',
    ],
    members: [
      P('アシレーヌ', 'メガネ(主流はチョッキ)・ドラン/カバ/グライ/ラティアス/ルカZ処理', { speciesId: 'primarina', nature: 'modest', sp: { hp: 28, def: 1, spa: 22, spd: 15 }, item: 'choicespecs', ability: 'Torrent', moves: ['sparklingaria', 'moonblast', 'energyball', 'flipturn'] }),
      P('メガガブZ', 'メガ候補1(特殊・グソク/マンダ/マスカ/リザY/エレキ処理)', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('メガメタグロス', 'メガ候補2(アイヘ型・ガブ/マンダ/ミミ処理)', { speciesId: 'metagrossmega', nature: 'jolly', sp: { hp: 15, atk: 21, def: 2, spe: 28 }, item: 'metagrossite', ability: 'Tough Claws', moves: ['ironhead', 'icepunch', 'thunderpunch', 'earthquake'] }),
      P('アーマーガア', 'クッション(おだやか たべのこし ちょうはつ。主流はゴツメ)', { speciesId: 'corviknight', nature: 'calm', sp: { hp: 32, def: 3, spd: 31 }, item: 'leftovers', ability: 'Pressure', moves: ['bodypress', 'uturn', 'roost', 'taunt'] }),
      P('ヘラクロス', 'ハチマキ(非メガ)・ゴリ/マスカ/ブリジュ/ギャラ処理', { speciesId: 'heracross', nature: 'jolly', sp: { hp: 5, atk: 25, def: 12, spe: 24 }, item: 'choiceband', ability: 'Guts', moves: ['closecombat', 'knockoff', 'rockslide', 'lunge'] }),
      P('ヒスイヌメルゴン', 'スカーフ(S184)・ラティ/マンダ/グライ/エレキ処理', { speciesId: 'goodrahisui', nature: 'timid', sp: { hp: 12, def: 2, spa: 20, spe: 32 }, item: 'choicescarf', ability: 'Sap Sipper', moves: ['dracometeor', 'flamethrower', 'flashcannon', 'icebeam'] }),
    ],
    howTo: ['見せ合いでメガ2体を見せ、どちらをメガにするか読ませない', 'アシレーヌはメガネ。チョッキ読みの相手に特殊で受けさせない'],
    picks: [
      { vs: '結論パ(アシ/グソク/ドラン/ラティ)', lead: 'アシレーヌ', back: 'メガガブZ+ヒスイヌメルゴン', mega: 'ガブZ' },
      { vs: 'ゴリ・ブリジュ・ギャラ・マスカ', lead: 'ヘラクロス', back: 'アシレーヌ+メガガブZ', mega: 'ガブZ' },
      { vs: 'ミミ・マンダ・ガブ', lead: 'アシレーヌ', back: 'メガメタグロス+ヒスイヌメルゴン', mega: 'グロス' },
      { vs: '受け・サイクル', lead: 'アーマーガア', back: 'アシレーヌ+メガガブZ', mega: 'ガブZ' },
    ],
    weak: [
      { vs: 'アシレーヌ', plan: '全員△以下 → メガネ ムーンフォースで先に削る/グロス アイヘ' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'アシレーヌ', rules: [] },
  },
  {
    id: 'm9-center-d',
    name: '中心構築 読まれない版(手持ちのみ)',
    style: 'サイクル',
    date: '2026-12-09',
    status: '12/9・全員手持ち',
    source: 'M9_中心構築_読まれない版_2026-12-09.md',
    axis: 'アシレーヌ(メガネ)+メガガブZ or メガメタグロス / アーマーガア / リザードン / ルカリオ',
    summary: [
      '制約(種族値の足切り・除外)を外し、守るのは「相手から読めない型」と「メガ2体(選出1)」だけ',
      'メガネ・ハチマキ・チョッキの計算漏れを修正した calc で全ポケモンを採点し直し',
      '6体目: スカーフリザードン(主流はメガ)・珠ルカリオ(主流はメガZ)。上位20の合計53・穴2(アシレーヌ・ラティオス)',
    ],
    members: [
      P('アシレーヌ', 'メガネ(主流はチョッキ)・ドラン/カバ/グライ/ラティアス/ルカZ処理', { speciesId: 'primarina', nature: 'modest', sp: { hp: 28, def: 1, spa: 22, spd: 15 }, item: 'choicespecs', ability: 'Torrent', moves: ['sparklingaria', 'moonblast', 'energyball', 'flipturn'] }),
      P('メガガブZ', 'メガ候補1(特殊・グソク/マンダ/マスカ/リザY/エレキ処理)', { speciesId: 'garchompmegaz', nature: 'timid', sp: { hp: 1, def: 30, spa: 27, spe: 8 }, item: 'garchompitez', ability: 'Levitate', moves: ['dracometeor', 'flamethrower', 'powergem', 'surf'] }),
      P('メガメタグロス', 'メガ候補2(アイヘ型・ガブ/マンダ/ミミ処理)', { speciesId: 'metagrossmega', nature: 'jolly', sp: { hp: 15, atk: 21, def: 2, spe: 28 }, item: 'metagrossite', ability: 'Tough Claws', moves: ['ironhead', 'icepunch', 'thunderpunch', 'earthquake'] }),
      P('アーマーガア', 'クッション(おだやか たべのこし ちょうはつ。主流はゴツメ)', { speciesId: 'corviknight', nature: 'calm', sp: { hp: 32, def: 3, spd: 31 }, item: 'leftovers', ability: 'Pressure', moves: ['bodypress', 'uturn', 'roost', 'taunt'] }),
      P('リザードン', 'スカーフ(S225・非メガ)・グソク/ゴリ/アマガ/ルカZ処理', { speciesId: 'charizard', nature: 'timid', sp: { hp: 21, def: 7, spa: 21, spe: 17 }, item: 'choicescarf', ability: 'Blaze', moves: ['overheat', 'dragonpulse', 'ancientpower', 'airslash'] }),
      P('ルカリオ', '珠(非メガ)・マスカ/ブリジュ処理', { speciesId: 'lucario', nature: 'jolly', sp: { hp: 14, atk: 30, def: 22 }, item: 'lifeorb', ability: 'Steadfast', moves: ['highjumpkick', 'icepunch', 'payback', 'meteormash'] }),
    ],
    howTo: ['見せ合いでメガ2体を見せ、どちらをメガにするか読ませない', 'アシレーヌはメガネ。チョッキ読みの相手に特殊で受けさせない'],
    picks: [
      { vs: '結論パ(アシ/グソク/ドラン/ゴリ)', lead: 'アシレーヌ', back: 'メガガブZ+リザードン', mega: 'ガブZ' },
      { vs: 'ブリジュ・マスカ', lead: 'アシレーヌ', back: 'メガガブZ+ルカリオ', mega: 'ガブZ' },
      { vs: 'ミミ・マンダ・ガブ', lead: 'アシレーヌ', back: 'メガメタグロス+リザードン', mega: 'グロス' },
      { vs: '受け・サイクル', lead: 'アーマーガア', back: 'アシレーヌ+メガガブZ', mega: 'ガブZ' },
    ],
    weak: [
      { vs: 'アシレーヌ', plan: '全員△以下 → メガネ ムーンフォースで先に削る' },
      { vs: 'ラティオス', plan: '全員△以下 → アシレ/ガブZで削り、グロスは出さない' },
    ],
    aces: { screens: false, list: [0, 1, 2, 3, 4, 5].map((member) => ({ member })), why: {} },
    leads: { default: 'アシレーヌ', rules: [] },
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
