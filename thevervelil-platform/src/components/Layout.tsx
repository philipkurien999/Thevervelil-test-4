import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/ui'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/directory', label: 'Directory' },
    { path: '/tree', label: 'Tree' },
    { path: '/relationship', label: 'Relationship' },
    { path: '/profile', label: 'Profile' },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-[#0a0f1a] border-b border-[#2d3a4d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#d4af37] rounded-lg flex items-center justify-center">
                  <span className="text-[#0a0f1a] font-bold text-lg">T</span>
                </div>
                <span className="text-xl font-bold text-[#e8e8e8]">Thevervelil</span>
              </Link>
              
              {user && (
                <nav className="hidden md:flex items-center gap-1">
                  {navLinks.map(link => (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        location.pathname === link.path
                          ? 'text-[#d4af37] bg-[#d4af37]/10'
                          : 'text-[#9ca3af] hover:text-[#e8e8e8] hover:bg-[#141d2b]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              )}
            </div>

            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <Button variant="ghost" size="sm" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">Sign In</Button>
                  </Link>
                  <Link to="/signup">
                    <Button size="sm">Sign Up</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-[#0a0f1a] border-t border-[#2d3a4d] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-[#6b7280]">
            Thevervelil Digital Heritage Platform - Preserving our family legacy
          </p>
        </div>
      </footer>
    </div>
  )
}
