import { navigate } from '../../router'

/** トップ: ダメ計・パーティ構築への入口 */
export function HomePage() {
  return (
    <div className="home">
      <img className="home-logo" src={`${import.meta.env.BASE_URL}logo.png`} alt="POKE ANALYTICS" />
      <div className="home-main">
        <button type="button" className="home-btn calc" onClick={() => navigate('/calc')}>
          <span className="home-ico" aria-hidden>
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="4" y="2.5" width="16" height="19" rx="3" />
              <path d="M8 7h8M8 12h2M14 12h2M8 16.5h2M14 16.5h2" />
            </svg>
          </span>
          <span className="home-txt">
            <b>ダメージ計算</b>
            <small>攻撃側・防御側を選んで1技ずつ計算</small>
          </span>
        </button>
        <button type="button" className="home-btn party" onClick={() => navigate('/party')}>
          <span className="home-ico" aria-hidden>
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h6M15 12h6" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </span>
          <span className="home-txt">
            <b>パーティ構築</b>
            <small>6体を登録。カードを押すと個別調整</small>
          </span>
        </button>
      </div>
      <div className="home-sub">
        <button type="button" onClick={() => navigate('/builds')}>
          構築資料
        </button>
        <button type="button" onClick={() => navigate('/analysis')}>
          分析
        </button>
      </div>
    </div>
  )
}
