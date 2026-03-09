import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Layout from './components/Layout'
import LoginPage from './pages/Login'
import SignupPage from './pages/Signup'
import RegisterPage from './pages/Register'
import DashboardPage from './pages/Dashboard'
import ProfilePage from './pages/Profile'
import RequestBranchPage from './pages/RequestBranch'
import DirectoryPage from './pages/Directory'
import PersonPage from './pages/Person'
import TreePage from './pages/Tree'
import RelationshipPage from './pages/Relationship'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#d4af37] border-t-transparent rounded-full" />
      </div>
    )
  }
  
  return user ? <>{children}</> : <Navigate to="/login" />
}

function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-3xl mx-auto text-center">
        <div className="mb-8">
          <div className="w-20 h-20 bg-[#d4af37] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-[#0a0f1a] font-bold text-4xl">T</span>
          </div>
          <h1 className="text-5xl font-bold text-[#e8e8e8] mb-4">Thevervelil</h1>
          <p className="text-2xl text-[#9ca3af]">Discover How You Are Connected</p>
        </div>
        
        <p className="text-lg text-[#9ca3af] mb-8">
          Join our digital heritage platform to preserve and explore the generational lineage 
          of the Thevervelil family. Connect with relatives worldwide and discover your ancestry.
        </p>

        <div className="flex gap-4 justify-center">
          <a href="/login" className="px-6 py-3 bg-[#d4af37] text-[#0a0f1a] font-medium rounded-lg hover:bg-[#e8c85a] transition-colors">
            Sign In
          </a>
          <a href="/signup" className="px-6 py-3 border border-[#2d5a8a] text-[#2d5a8a] font-medium rounded-lg hover:bg-[#2d5a8a]/10 transition-colors">
            Join the Family
          </a>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/register" element={<PrivateRoute><RegisterPage /></PrivateRoute>} />
            <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
            <Route path="/request-branch" element={<PrivateRoute><RequestBranchPage /></PrivateRoute>} />
            <Route path="/directory" element={<PrivateRoute><DirectoryPage /></PrivateRoute>} />
            <Route path="/person/:id" element={<PrivateRoute><PersonPage /></PrivateRoute>} />
            <Route path="/tree/:id?" element={<PrivateRoute><TreePage /></PrivateRoute>} />
            <Route path="/relationship" element={<PrivateRoute><RelationshipPage /></PrivateRoute>} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
