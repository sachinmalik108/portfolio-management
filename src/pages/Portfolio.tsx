import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { 
  loadNewData,
  calculateTrailingReturns, 
  calculateDrawdownData,
  type NewData,
  type TrailingReturns,
  type DrawdownData
} from '../utils/dataUtils'
import 'bootstrap/dist/css/bootstrap.min.css'

function Portfolio() {
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [newData, setNewData] = useState<NewData[]>([])
  const [trailingReturnsData, setTrailingReturnsData] = useState<TrailingReturns[]>([])
  const [drawdownData, setDrawdownData] = useState<DrawdownData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const data = await loadNewData()
        setNewData(data)
        
        if (data.length > 0) {
          const sortedData = data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          setFromDate(sortedData[0].date)
          setToDate(sortedData[sortedData.length - 1].date)
        }
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  useEffect(() => {
    if (newData.length > 0) {
      const returns = calculateTrailingReturns(newData, toDate)
      const drawdown = calculateDrawdownData(newData)
      
      setTrailingReturnsData(returns)
      setDrawdownData(drawdown)
    }
  }, [newData, toDate])

  const formatPercentage = (value: number) => {
    const color = value >= 0 ? 'text-success' : 'text-danger'
    return <span className={color}>{value >= 0 ? '+' : ''}{value.toFixed(1)}%</span>
  }

  if (loading) {
    return (
      <div className="container py-5">
        <h1 className="mb-4 fw-bold">Portfolio</h1>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '300px' }}>
          <div className="text-muted">Loading portfolio data...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <h1 className="mb-4 fw-bold">Portfolio</h1>

      {/* Trailing Returns Table */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <h2 className="h5 fw-bold mb-3">Trailing Returns</h2>
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>NAME</th>
                  <th className="text-center">YTD</th>
                  <th className="text-center">1D</th>
                  <th className="text-center">1W</th>
                  <th className="text-center">1M</th>
                  <th className="text-center">3M</th>
                  <th className="text-center">6M</th>
                  <th className="text-center">1Y</th>
                  <th className="text-center">3Y</th>
                  <th className="text-center">SI</th>
                  <th className="text-center">DD</th>
                  <th className="text-center">MAXDD</th>
                </tr>
              </thead>
              <tbody>
                {trailingReturnsData.map((row, idx) => (
                  <tr key={idx}>
                    <td>{row.name}</td>
                    <td className="text-center">{formatPercentage(row.ytd)}</td>
                    <td className="text-center">{formatPercentage(row['1d'])}</td>
                    <td className="text-center">{formatPercentage(row['1w'])}</td>
                    <td className="text-center">{formatPercentage(row['1m'])}</td>
                    <td className="text-center">{formatPercentage(row['3m'])}</td>
                    <td className="text-center">{formatPercentage(row['6m'])}</td>
                    <td className="text-center">{formatPercentage(row['1y'])}</td>
                    <td className="text-center">{formatPercentage(row['3y'])}</td>
                    <td className="text-center">{formatPercentage(row.si)}</td>
                    <td className="text-center">{formatPercentage(row.dd)}</td>
                    <td className="text-center">{formatPercentage(row.maxdd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <small className="text-muted">Note: Returns above 1 year are annualised.</small>
        </div>
      </div>

      {/* Equity Curve Chart */}
      <div className="card mb-4 shadow-sm p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h5 fw-bold">Equity Curve</h2>
          <div className="d-flex gap-2 align-items-center">
            <div className="d-flex flex-column">
              <label className="form-label mb-0 small">From date</label>
              <input type="date" className="form-control form-control-sm" value={fromDate} onChange={e => setFromDate(e.target.value)} />
            </div>
            <div className="d-flex flex-column">
              <label className="form-label mb-0 small">To date</label>
              <input type="date" className="form-control form-control-sm" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
            <button className="btn btn-outline-primary btn-sm">Reset</button>
          </div>
        </div>
        <div style={{ width: '100%', height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={newData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} angle={-45} textAnchor="end" height={60} />
              <YAxis domain={[0, 350]} />
              <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} formatter={(value, name) => [value, name === 'focused' ? 'Focused' : 'NIFTY50']} />
              <Line type="monotone" dataKey="focused" stroke="#10b981" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="nifty50" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Drawdown Chart */}
        <div className="mt-4">
          <h3 className="h6 fw-semibold mb-2">Drawdown</h3>
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={drawdownData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} angle={-45} textAnchor="end" height={60} />
                <YAxis domain={[-40, 0]} />
                <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} formatter={(value) => [`${value}%`, 'Drawdown']} />
                <Area type="monotone" dataKey="drawdown" stroke="#ec4899" fill="#fce7f3" strokeWidth={1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Portfolio
