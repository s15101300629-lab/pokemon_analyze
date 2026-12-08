import { useState } from 'react'
import { calcStat, validateSp } from './engine/stats'

// M0: 雛形。実数値計算だけ動く確認用画面
function App() {
  const [base, setBase] = useState(102)
  const [sp, setSp] = useState(32)
  const [nature, setNature] = useState<1.1 | 1 | 0.9>(1.1)
  const errors = validateSp({ spe: sp })

  return (
    <main style={{ padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <h1>チャンピオンズ ダメ計(開発中)</h1>
      <p>実数値計算(Lv50・能力P)</p>
      <label>
        種族値 <input type="number" value={base} onChange={(e) => setBase(Number(e.target.value))} />
      </label>
      <label>
        能力P <input type="number" value={sp} min={0} max={32} onChange={(e) => setSp(Number(e.target.value))} />
      </label>
      <label>
        性格補正{' '}
        <select value={nature} onChange={(e) => setNature(Number(e.target.value) as 1.1 | 1 | 0.9)}>
          <option value={1.1}>1.1</option>
          <option value={1}>1.0</option>
          <option value={0.9}>0.9</option>
        </select>
      </label>
      <p>
        実数値: <strong>{calcStat('spe', base, sp, nature)}</strong>
      </p>
      {errors.map((e) => (
        <p key={e} style={{ color: 'crimson' }}>{e}</p>
      ))}
    </main>
  )
}

export default App
