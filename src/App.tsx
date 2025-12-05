import { useEffect, useMemo, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import type { ChartOptions, TooltipItem } from 'chart.js'
import { Line } from 'react-chartjs-2'
import './App.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
)

type Scenario = {
  id: string
  name: string
  tone: 'real' | 'absurd'
  color: string
  description: string
  compute: (monthlyContribution: number, years: number) => number[]
}

const projectCompound = (
  monthlyContribution: number,
  years: number,
  annualRate: number,
) => {
  const months = Math.max(0, Math.floor(years * 12))
  const monthlyRate = annualRate / 12
  const yearly: number[] = [0]
  let balance = 0

  for (let month = 1; month <= months; month += 1) {
    balance = (balance + monthlyContribution) * (1 + monthlyRate)
    if (month % 12 === 0) {
      yearly.push(Number(balance.toFixed(2)))
    }
  }

  return yearly
}

const rouletteStreak = (monthlyContribution: number, years: number) => {
  const yearly: number[] = [0]
  if (monthlyContribution <= 0) {
    for (let y = 1; y <= years; y += 1) yearly.push(0)
    return yearly
  }

  const days = Math.max(1, Math.floor(years * 365))
  const dailyStake = monthlyContribution / 30 // assume they split monthly budget across days
  let balance = 0

  for (let day = 1; day <= days; day += 1) {
    balance = (balance + dailyStake) * 36 // stake returned + 35x profit
    if (day % 365 === 0) {
      yearly.push(Number(Math.min(balance, 1e12).toFixed(2)))
    }
  }

  // If years was fractional, ensure we still provide that final value
  if (yearly.length < years + 1) {
    yearly.push(Number(Math.min(balance, 1e12).toFixed(2)))
  }

  return yearly
}

const csgoChaos = (monthlyContribution: number, years: number) => {
  const yearly: number[] = [0]
  let balance = 0

  for (let year = 1; year <= years; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      const wave = Math.sin((year * 12 + month) / 3) * 0.35 - 0.1
      const rate = Math.max(-0.6, wave)
      balance = Math.max(0, (balance + monthlyContribution) * (1 + rate))
    }
    yearly.push(Number(balance.toFixed(2)))
  }

  return yearly
}

const nvidiaRide = (monthlyContribution: number, years: number) => {
  const yearly: number[] = [0]
  let balance = 0

  for (let year = 1; year <= years; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      const baseRate = 0.22 / 12
      const hypeWave = Math.sin((year * 12 + month) / 4) * 0.06
      const monthlyRate = baseRate + hypeWave
      balance = (balance + monthlyContribution) * (1 + monthlyRate)
    }
    // Occasional correction years
    if (year % 4 === 0) {
      balance *= 0.78
    }
    yearly.push(Number(balance.toFixed(2)))
  }

  return yearly
}

const SCENARIOS: Scenario[] = [
  {
    id: 'sp500',
    name: 'S&P 500-ish Index',
    tone: 'real',
    color: '#6366f1',
    description: 'Historical average ~8% annually, not guaranteed but boringly solid.',
    compute: (m, y) => projectCompound(m, y, 0.08),
  },
  {
    id: 'treasury',
    name: 'Treasury Bonds (chill)',
    tone: 'real',
    color: '#22c55e',
    description: 'Sleep-friendly ~4.5% annual coupon vibe.',
    compute: (m, y) => projectCompound(m, y, 0.045),
  },
  {
    id: 'savings',
    name: 'High-Yield Savings',
    tone: 'real',
    color: '#0ea5e9',
    description: 'Rainy-day fund at ~3%. Not exciting, but so is keeping your money.',
    compute: (m, y) => projectCompound(m, y, 0.03),
  },
  {
    id: 'balanced',
    name: 'Balanced ETF',
    tone: 'real',
    color: '#f97316',
    description: 'Mix of stocks/bonds around 6% with smoother bumps.',
    compute: (m, y) => projectCompound(m, y, 0.06),
  },
  {
    id: 'roulette',
    name: 'Roulette: 30 Reds in a Row',
    tone: 'absurd',
    color: '#ef4444',
    description:
      'Win every day for your whole horizon. Congrats, you broke the chart and probably math.',
    compute: rouletteStreak,
  },
  {
    id: 'csgo',
    name: 'CS:GO Skin Gambling',
    tone: 'absurd',
    color: '#a855f7',
    description: 'Volatility cosplay. Your “portfolio” smells like Doritos and regret.',
    compute: csgoChaos,
  },
  {
    id: 'nvidia',
    name: 'NVIDIA Laser Eyes',
    tone: 'absurd',
    color: '#94a3b8',
    description:
      'Single-stock rocket ride with AI hype, then the occasional face-melting dip.',
    compute: nvidiaRide,
  },
]

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: value > 1_000_000 ? 'compact' : 'standard',
    maximumFractionDigits: value >= 100_000 ? 1 : 2,
  }).format(value)

const buildLabels = (years: number) =>
  Array.from({ length: years + 1 }, (_, i) => (i === 0 ? 'Now' : `Year ${i}`))

const redNumbers = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
])

function App() {
  const [inputs, setInputs] = useState({
    gambling: 250,
    alcohol: 150,
    other: 100,
  })
  const [years, setYears] = useState(10)
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    SCENARIOS.reduce(
      (acc, scenario) => ({ ...acc, [scenario.id]: true }),
      {} as Record<string, boolean>,
    ),
  )
  const [gamblerPath, setGamblerPath] = useState<number[] | null>(null)
  const [showGambler, setShowGambler] = useState(true)
  const [rouletteBank, setRouletteBank] = useState(200)
  const [rouletteBet, setRouletteBet] = useState(20)
  const [rouletteChoice, setRouletteChoice] = useState<'red' | 'black' | 'green'>('red')
  const [rouletteResult, setRouletteResult] = useState<{
    number: number
    color: 'red' | 'black' | 'green'
  } | null>(null)
  const [rouletteMessage, setRouletteMessage] = useState('')
  const [rouletteHistory, setRouletteHistory] = useState<
    { number: number; color: 'red' | 'black' | 'green'; delta: number; balance: number }[]
  >([])

  const totalMonthly = Object.values(inputs).reduce((sum, v) => sum + (isNaN(v) ? 0 : v), 0)
  const totalSpent = totalMonthly * 12 * years

  const projections = useMemo(
    () =>
      SCENARIOS.map((scenario) => ({
        ...scenario,
        values: scenario.compute(totalMonthly, years),
      })),
    [totalMonthly, years],
  )

  const chartData = useMemo(
    () => {
      const datasets = projections
        .filter((scenario) => scenario.id !== 'roulette' && enabled[scenario.id])
        .map((scenario) => ({
          label: scenario.name,
          data: scenario.values,
          borderColor: scenario.color,
          backgroundColor: `${scenario.color}33`,
          borderWidth: 3,
          fill: scenario.tone === 'real',
          tension: 0.32,
          pointRadius: 0,
          hoverRadius: 5,
        }))

      if (gamblerPath && showGambler) {
        datasets.push({
          label: 'Your gamble run',
          data: gamblerPath,
          borderColor: '#111827',
          backgroundColor: '#11182722',
          borderWidth: 3,
          fill: false,
          tension: 0.32,
          pointRadius: 0,
          hoverRadius: 5,
        })
      }

      return {
        labels: buildLabels(years),
        datasets,
      }
    },
    [enabled, gamblerPath, projections, showGambler, years],
  )

  const chartOptions: ChartOptions<'line'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: 'easeOutQuart',
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            boxWidth: 10,
          },
        },
        tooltip: {
          backgroundColor: '#0f172a',
          callbacks: {
            label: (ctx: TooltipItem<'line'>) =>
              `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y ?? 0)}`,
          },
        },
      },
      scales: {
        y: {
          ticks: {
            callback: (value: number | string) =>
              typeof value === 'number' ? formatCurrency(value) : value,
          },
          grid: { color: 'rgba(148, 163, 184, 0.2)' },
        },
        x: {
          grid: { display: false },
        },
      },
    }),
    [],
  )

  const handleInputChange = (key: keyof typeof inputs, value: string) => {
    const numeric = Number(value)
    setInputs((prev) => ({ ...prev, [key]: isNaN(numeric) ? 0 : Math.max(0, numeric) }))
  }

  const toggleScenario = (id: string) => {
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  useEffect(() => {
    const seed = Math.max(20, Math.round(totalSpent) || 0)
    setRouletteBank(seed)
    setRouletteBet(Math.max(5, Math.round(seed * 0.05)))
    setRouletteHistory([])
    setRouletteResult(null)
    setRouletteMessage('')
  }, [totalSpent])

  useEffect(() => {
    const path = Array.from({ length: years + 1 }, (_, i) =>
      i === 0 ? 0 : Number(Math.max(rouletteBank, 0).toFixed(2)),
    )
    setGamblerPath(path)
  }, [rouletteBank, years])

  const spinRoulette = () => {
    if (rouletteBet <= 0) {
      setRouletteMessage('Enter a bet above $0.')
      return
    }
    if (rouletteBet > rouletteBank) {
      setRouletteMessage('Bet is larger than your bank. Refill or lower it.')
      return
    }

    const number = Math.floor(Math.random() * 37) // 0-36
    const color: 'red' | 'black' | 'green' =
      number === 0 ? 'green' : redNumbers.has(number) ? 'red' : 'black'

    let delta = -rouletteBet
    if (rouletteChoice === 'green' && color === 'green') {
      delta = rouletteBet * 35
    } else if (rouletteChoice === color) {
      delta = rouletteBet
    }

    const nextBalance = Math.max(0, rouletteBank + delta)
    setRouletteBank(nextBalance)
    setRouletteResult({ number, color })
    setRouletteMessage(
      delta >= 0
        ? `You hit ${color} ${number}. Won ${formatCurrency(delta)}.`
        : `You hit ${color} ${number}. Lost ${formatCurrency(Math.abs(delta))}.`,
    )
    setRouletteHistory((prev) => [
      { number, color, delta, balance: nextBalance },
      ...prev.slice(0, 6),
    ])
  }

  const refillRoulette = () => {
    const seed = Math.max(20, Math.round(totalSpent)) || 200
    setRouletteBank(seed)
    setRouletteBet(Math.max(5, Math.round(seed * 0.05)))
    setRouletteHistory([])
    setRouletteResult(null)
    setRouletteMessage('Refilled with your whole time-horizon bankroll.')
  }

  const headlineMessage =
    totalMonthly > 0
      ? `Redirecting $${totalMonthly.toLocaleString()} each month for ${years} years means $${Math.round(
          totalSpent,
        ).toLocaleString()} not donated to the House.`
      : 'Tell me what you drop on vices and watch the alternate timelines.'

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Gamble? Nah.</p>
          <h1>
            Reroute vice money into <span className="highlight">better timelines</span>.
          </h1>
          <p className="lede">
            Type your monthly damage. Watch it grow in sane investments—or in ridiculous,
            universe-bending scenarios.
          </p>
          <div className="headline-box">{headlineMessage}</div>
        </div>
      </header>

      <section className="panel inputs">
        <div className="inputs-grid">
          {(['gambling', 'alcohol', 'other'] as const).map((key) => (
            <label key={key} className="input-card">
              <span className="label">
                {key === 'gambling'
                  ? 'Gambling'
                  : key === 'alcohol'
                  ? 'Alcohol'
                  : 'Other vices'}
              </span>
              <div className="input-row">
                <span className="prefix">$</span>
                <input
                  type="number"
                  min={0}
                  value={inputs[key]}
                  onChange={(e) => handleInputChange(key, e.target.value)}
                />
                <span className="suffix">/mo</span>
              </div>
            </label>
          ))}
          <label className="input-card">
            <span className="label">Time horizon</span>
            <div className="slider-row">
              <input
                type="range"
                min={1}
                max={30}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
              />
              <span className="slider-value">{years} years</span>
            </div>
          </label>
        </div>
        <div className="totals">
          <div className="total-chip">
            Monthly redirected: <strong>{formatCurrency(totalMonthly)}</strong>
          </div>
          <div className="total-chip muted">
            Lifetime spend at this pace: <strong>{formatCurrency(totalSpent)}</strong>
          </div>
        </div>
      </section>

      <section className="panel toggles">
        <div className="toggle-header">
          <div>
            <p className="eyebrow">Choose your timelines</p>
            <h2>Realistic vs. ridiculous</h2>
          </div>
          <p className="hint">Toggle to compare. Absurd ones are just for laughs.</p>
        </div>
        <div className="scenario-grid">
          {SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              className={`scenario-card ${enabled[scenario.id] ? 'active' : ''}`}
              onClick={() => toggleScenario(scenario.id)}
              type="button"
            >
              <div className="scenario-title">
                <span
                  className="dot"
                  style={{ backgroundColor: scenario.color }}
                  aria-hidden
                />
                <span>{scenario.name}</span>
                <span className={`pill ${scenario.tone}`}>{scenario.tone}</span>
              </div>
              <p className="scenario-copy">{scenario.description}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="panel gamble-panel">
        <div className="toggle-header">
          <div>
            <p className="eyebrow">Live roulette bankroll</p>
            <h2>Let the chart follow your spins</h2>
            <p className="hint">
              Bankroll = your entire time-horizon spend. Every spin updates the “Your roulette
              bankroll” line against the other scenarios.
            </p>
          </div>
          <div className="button-row">
            <button
              className="btn ghost"
              type="button"
              onClick={() => setShowGambler((v) => !v)}
            >
              {showGambler ? 'Hide from chart' : 'Show on chart'}
            </button>
          </div>
        </div>
        <div className="gamble-body">
          <p className="hint">
            This is why the house smiles—stacking tiny edges over endless spins.
          </p>
          <div className="roulette-play">
            <div className="roulette-controls">
              <div className="control-row">
                <label className="label">Bankroll</label>
                <div className="bank-display">{formatCurrency(rouletteBank)}</div>
              </div>
              <div className="control-row">
                <label className="label">Bet amount</label>
                <div className="input-row">
                  <span className="prefix">$</span>
                  <input
                    type="number"
                    min={1}
                    value={rouletteBet}
                    onChange={(e) => setRouletteBet(Math.max(0, Number(e.target.value)))}
                  />
                </div>
              </div>
              <div className="control-row">
                <label className="label">Pick a color</label>
                <div className="choice-row">
                  {(['red', 'black', 'green'] as const).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      className={`chip ${rouletteChoice === choice ? 'active' : ''} ${choice}`}
                      onClick={() => setRouletteChoice(choice)}
                    >
                      {choice.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="button-row">
                <button className="btn primary" type="button" onClick={spinRoulette}>
                  Spin the wheel
                </button>
                <button className="btn ghost" type="button" onClick={refillRoulette}>
                  Refill from monthly spend
                </button>
              </div>
              {rouletteMessage && <p className="hint" style={{ marginTop: 8 }}>{rouletteMessage}</p>}
              {rouletteResult && (
                <div className="result-pill">
                  Hit: {rouletteResult.color.toUpperCase()} {rouletteResult.number}
                </div>
              )}
            </div>
            <div className="roulette-history">
              <p className="label">Recent spins</p>
              {rouletteHistory.length === 0 ? (
                <p className="hint">No spins yet. Try your luck.</p>
              ) : (
                <ul>
                  {rouletteHistory.map((h, idx) => (
                    <li key={`${h.number}-${idx}`}>
                      <span className={`dot dot-${h.color}`} aria-hidden />
                      <span className="roll">
                        {h.color.toUpperCase()} {h.number}
                      </span>
                      <span className={`delta ${h.delta >= 0 ? 'win' : 'lose'}`}>
                        {h.delta >= 0 ? '+' : '-'}
                        {formatCurrency(Math.abs(h.delta))}
                      </span>
                      <span className="balance">{formatCurrency(h.balance)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {gamblerPath ? (
            <div className="totals" style={{ marginTop: 12 }}>
              <div className="total-chip">
                Your roulette bankroll:{' '}
                <strong>{formatCurrency(gamblerPath[gamblerPath.length - 1])}</strong>
              </div>
              <div className="total-chip muted">House edge says this line drifts down over time.</div>
            </div>
          ) : (
            <p className="hint" style={{ marginTop: 10 }}>
              Spin to drop a “Your roulette bankroll” line onto the chart.
            </p>
          )}
        </div>
      </section>

      <section className="panel chart-panel">
        <div className="panel-head">
          <p className="eyebrow">Animated projections</p>
          <h2>Where the money goes instead</h2>
        </div>
        <div className="chart-shell">
          <Line data={chartData} options={chartOptions} />
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          Roulette streak excluded from the graph—its “value” is too bonkers to plot. Imagine
          a rocket leaving the chart.
        </p>
      </section>

      <section className="panel summary">
        <div className="panel-head">
          <p className="eyebrow">Final tallies</p>
          <h2>Year {years} snapshot</h2>
        </div>
        <div className="summary-grid">
          {projections.map((scenario) => (
            <div key={scenario.id} className="summary-card">
              <div className="summary-title">
                <span
                  className="dot"
                  style={{ backgroundColor: scenario.color }}
                  aria-hidden
                />
                <div>
                  <p className="scenario-name">{scenario.name}</p>
                  <span className={`pill ${scenario.tone}`}>{scenario.tone}</span>
                </div>
              </div>
              <p className="final-value">
                {formatCurrency(scenario.values[scenario.values.length - 1] ?? 0)}
              </p>
              <p className="tiny">
                Assumptions: {scenario.description.replace(/\\.$/, '')}.
              </p>
            </div>
          ))}
          {gamblerPath && (
            <div className="summary-card">
              <div className="summary-title">
                <span className="dot" style={{ backgroundColor: '#111827' }} aria-hidden />
                <div>
                  <p className="scenario-name">Your roulette bankroll</p>
                  <span className="pill absurd">absurd</span>
                </div>
              </div>
              <p className="final-value">
                {formatCurrency(gamblerPath[gamblerPath.length - 1] ?? 0)}
              </p>
              <p className="tiny">
                Live spins feed this line. House edge means it trends down in expectation.
              </p>
            </div>
          )}
        </div>
      </section>

      <footer className="footer">
        <p>
          This is a playful PSA. Not investment advice. If you hit 30 reds in a row, buy a
          mathematician a coffee.
        </p>
      </footer>
    </div>
  )
}

export default App
