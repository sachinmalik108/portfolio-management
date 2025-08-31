// App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Home from './pages/Home'
import Portfolio from './pages/Portfolio'

function App() {
  return (
    <Router>
      <div className="d-flex">
        <Sidebar />
        <div className="flex-grow-1 p-3" style={{ marginLeft: '250px' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/experimentals" element={<div className="p-3">Experimentals Page</div>} />
            <Route path="/slack" element={<div className="p-3">Slack Archives Page</div>} />
            <Route path="/refer" element={<div className="p-3">Refer a Friend Page</div>} />
            <Route path="/gift" element={<div className="p-3">Gift a Subscription Page</div>} />
            <Route path="/account" element={<div className="p-3">Account Page</div>} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App
