import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'

function App() {
  const [session, setSession] = useState(null)
  const [role, setRole] = useState<string | null>(null)
  const [journals, setJournals] = useState<any[]>([])
  
  // New state for the login form
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  
  // State for the create journal form
  const [newTitle, setNewTitle] = useState('')
  const [newMood, setNewMood] = useState('')
  const [newContent, setNewContent] = useState('')

  // --- AUTHENTICATION ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) fetchRole(session.user.id)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) fetchRole(session.user.id)
      else {
        setRole(null)
        setJournals([])
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchRole = async (userId: string) => {
    const { data } = await supabase.from('profiles').select('role').eq('id', userId).single()
    setRole(data?.role || 'user')
    fetchJournals(data?.role || 'user') 
  }

  // Updated handleLogin to use the form inputs
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ 
      email: loginEmail, 
      password: loginPassword 
    })
    if (error) alert(error.message)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setLoginEmail('')
    setLoginPassword('')
  }

  // --- ROLE-BASED FETCHING ---
  const fetchJournals = async (currentUserRole: string | null) => {
    let query;

    if (currentUserRole === 'admin') {
      query = supabase.from('journals').select('id, title, content, mood, created_at, profiles(role)');
    } else {
      query = supabase.from('journals').select('id, title, mood, created_at');
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) console.error(error);
    else setJournals(data || []);
  }

  // --- CRUD OPERATIONS ---
  const addJournal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !session) return

    const { error } = await supabase.from('journals').insert({
      title: newTitle,
      mood: newMood,
      content: newContent,
      user_id: session.user.id
    })

    if (error) console.error(error)
    else {
      setNewTitle(''); setNewMood(''); setNewContent('');
      fetchJournals(role)
    }
  }

  const deleteJournal = async (id: number) => {
    const { error } = await supabase.from('journals').delete().eq('id', id)
    if (error) console.error(error)
    else fetchJournals(role)
  }

  // --- UI RENDERING ---
  
  // 1. LOGIN SCREEN
  if (!session) {
    return (
      <div style={{ maxWidth: 400, margin: '80px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
        <h2 style={{ textAlign: 'center' }}>Journal App Login</h2>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input 
            type="email" 
            value={loginEmail} 
            onChange={(e) => setLoginEmail(e.target.value)} 
            placeholder="Email (e.g. admin@test.com)" 
            required 
          />
          <input 
            type="password" 
            value={loginPassword} 
            onChange={(e) => setLoginPassword(e.target.value)} 
            placeholder="Password" 
            required 
          />
          <button type="submit" style={{ padding: '10px', cursor: 'pointer' }}>Log In</button>
        </form>
      </div>
    )
  }

  // 2. LOGGED-IN DASHBOARD
  return (
    <div style={{ maxWidth: 600, margin: '40px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Journal App ({role})</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {/* CREATE FORM - ONLY VISIBLE TO USERS */}
      {role === 'user' && (
        <form onSubmit={addJournal} style={{ margin: '20px 0', padding: 15, border: '1px solid #ccc', borderRadius: 8 }}>
          <h4>Add New Journal</h4>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input style={{flex: 1}} value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title" required />
            <input style={{flex: 1}} value={newMood} onChange={(e) => setNewMood(e.target.value)} placeholder="Mood" />
          </div>
          <input style={{width: '100%', marginBottom: 8}} value={newContent} onChange={(e) => setNewContent(e.target.value)} placeholder="Secret Content..." />
          <button type="submit">Add Journal</button>
        </form>
      )}

      {/* READ LIST */}
      <h4>{role === 'admin' ? 'All User Journals' : 'Your Journals'}</h4>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {journals.map((j) => (
          <li key={j.id} style={{ margin: '10px 0', padding: 15, border: '1px solid #ddd', borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{j.title}</strong> 
              <span>Mood: {j.mood}</span>
            </div>
            
            {/* Admin sees content, User does not (enforced by fetch query, but rendering check here too) */}
            {j.content && <p style={{ margin: '10px 0 0', color: '#555' }}>Content: {j.content}</p>}
            {j.profiles && <small style={{color: 'blue'}}>Written by: {j.profiles.role}</small>}
            
            {/* DELETE BUTTON - ONLY VISIBLE TO USERS */}
            {role === 'user' && (
              <button onClick={() => deleteJournal(j.id)} style={{ marginTop: 10 }}>Delete ✕</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App