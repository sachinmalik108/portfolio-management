// components/Sidebar.tsx
import { NavLink } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'

function Sidebar() {
  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Portfolios', href: '/portfolio' },
    { name: 'Experimentals', href: '/experimentals' },
    { name: 'Slack Archives', href: '/slack' },
    { name: 'Refer a friend', href: '/refer' },
    { name: 'Gift a subscription', href: '/gift' },
    { name: 'Account', href: '/account' },
  ]

  return (
    <div
      className="d-flex flex-column bg-light border-end position-fixed"
      style={{ width: '250px', height: '100vh', padding: '1rem' }}
    >
      <h4 className="fw-bold mb-4">Capitalmind Premium</h4>
      <nav className="nav flex-column mb-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `nav-link mb-2 ${isActive ? 'fw-bold text-primary' : 'text-dark'}`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto d-flex align-items-center">
        <div className="bg-success text-white rounded-circle d-flex justify-content-center align-items-center me-2" style={{ width: '40px', height: '40px' }}>
          RN
        </div>
        <div>
          <div>CMP1Y</div>
          <small>Valid till Apr 19, 2025</small>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
