import { Link, useLocation } from '@tanstack/react-router'

export function Navigation() {
  const currentRoute = useLocation({ select: (l) => l.pathname })

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-white shadow-lg rounded-full px-6 py-3 flex gap-4">
        <NavButton to="/linkedin-integration" isActive={currentRoute === '/linkedin-integration'}>
          Linkedin Integration
        </NavButton>
        <NavButton to="/jobs" isActive={currentRoute === '/jobs'}>
          Jobs
        </NavButton>
        <NavButton to="/post" isActive={currentRoute === '/post'}>
          Post
        </NavButton>
        <NavButton to="/kanban" isActive={currentRoute === '/kanban'}>
          Kanban
        </NavButton>
      </div>
    </nav>
  )
}

function NavButton({ children, to, isActive }: { children: React.ReactNode; to: string; isActive: boolean }) {
  return (
    <Link
      to={to}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      {children}
    </Link>
  )
}
