import React, { useState, useEffect } from 'react';
import NoteGrid from './components/NoteGrid';
import NoteEditor from './components/NoteEditor';
import { useNotes } from './hooks/useNotes';
import { Plus, Notebook, Search, LogOut, CheckCircle2 } from 'lucide-react';
import { initGoogleAuth, signIn, signOut } from './services/googleDrive';

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  
  const { notes, loading, error, addNote, updateNote, deleteNote } = useNotes(user);

  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    initGoogleAuth(
      (profile) => {
        setUser(profile);
        setAuthLoading(false);
      },
      (err) => {
        setAuthError(err.message || 'Login failed');
        setAuthLoading(false);
      }
    );
  }, []);

  const handleSignIn = () => {
    setAuthLoading(true);
    setAuthError(null);
    signIn();
  };

  const handleSignOut = () => {
    signOut();
    setUser(null);
  };

  if (authLoading && !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-transparent">
        <div className="animate-pulse flex flex-col items-center">
          <Notebook className="w-12 h-12 text-zinc-500 mb-4" />
          <p className="text-zinc-500 tracking-widest uppercase text-sm font-semibold">Loading Workspace</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-transparent relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[100px]" />
        
        <div className="relative z-10 flex flex-col items-center p-12 bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl shadow-[0_8px_40px_rgb(0,0,0,0.5)] animate-slide-up max-w-md text-center">
          <div className="bg-white/5 p-4 rounded-2xl mb-6 shadow-inner">
            <Notebook className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-3">Note Sync</h1>
          <p className="text-zinc-400 mb-10 text-lg font-light">Securely sync your thoughts across all devices using your own Google Drive.</p>
          
          {authError && <p className="text-red-400 mb-6 bg-red-400/10 p-3 rounded-xl border border-red-400/20 text-sm">{authError}</p>}
          
          <button
            onClick={handleSignIn}
            className="flex items-center space-x-3 bg-white text-zinc-950 px-8 py-4 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] w-full justify-center group"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>Sign in with Google</span>
          </button>
          
          <div className="mt-8 flex items-center space-x-2 text-xs text-zinc-500 font-medium">
             <CheckCircle2 className="w-4 h-4 text-green-500/80" />
             <span>100% Private to your Drive</span>
          </div>
        </div>
      </div>
    );
  }

  const selectedNote = notes?.find(n => n.id === selectedNoteId) || null;
  const filteredNotes = notes?.filter(n => 
    (n.title?.toLowerCase().includes(searchQuery.toLowerCase())) || 
    (n.content?.toLowerCase().includes(searchQuery.toLowerCase()))
  ) || [];

  const handleAddNote = async () => {
    const id = await addNote();
    if (id) {
      setSelectedNoteId(id);
      setSearchQuery('');
    }
  };

  const handleDeleteNote = async (id) => {
    await deleteNote(id);
    if (selectedNoteId === id) {
      setSelectedNoteId(null);
    }
  };

  return (
    <div className="flex h-screen bg-transparent text-zinc-100 overflow-hidden font-sans select-none animate-fade-in">
      
      {/* Main Content Area */}
      <div className={`flex flex-col h-full transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${selectedNoteId ? 'hidden md:flex md:w-[45%] lg:w-[40%] xl:w-[30%]' : 'w-full'} border-r border-white/5`}>
        
        {/* Header */}
        <header className="flex flex-col md:px-8 px-6 pt-8 pb-6 z-10 sticky top-0">
          <div className="flex items-center justify-between space-x-3 mb-8">
            <div className="flex items-center space-x-3 group">
              <div className="bg-primary/10 p-2.5 rounded-2xl border border-primary/20 group-hover:bg-primary/20 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3">
                <Notebook className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white/90">
                Notes
              </h1>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex flex-col text-right mr-2">
                 <span className="text-xs font-bold text-zinc-200">{user.name}</span>
                 <span className="text-[10px] text-zinc-500">{user.email}</span>
              </div>
              {user.picture ? (
                 <img src={user.picture} alt="Profile" className="w-8 h-8 rounded-full border border-white/10" />
              ) : (
                 <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs font-bold">
                   {user.name?.charAt(0) || 'U'}
                 </div>
              )}
              <button onClick={handleSignOut} title="Sign Out" className="p-2 ml-2 text-zinc-500 hover:text-red-400 rounded-full transition-colors hover:bg-red-400/10">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="relative group animate-fade-in">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 pr-4 py-3 bg-zinc-900/50 backdrop-blur-md border border-white/5 rounded-2xl text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all w-full text-zinc-300 placeholder:text-zinc-600 shadow-inner"
            />
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-hidden px-2 pb-24 relative select-auto">
          {error && (
            <div className="m-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm flex items-center shadow-lg">
              <span className="font-semibold mr-2">Error:</span> {error}
            </div>
          )}
          
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <NoteGrid 
              notes={filteredNotes} 
              selectedNoteId={selectedNoteId} 
              onSelectNote={(id) => setSelectedNoteId(id)} 
            />
          )}

          {/* Floating Action Button */}
          <div className="absolute bottom-8 right-8 z-50">
            <button
              onClick={handleAddNote}
              className="flex items-center justify-center w-14 h-14 bg-white hover:bg-zinc-200 text-zinc-950 rounded-2xl shadow-[0_8px_30px_rgb(255,255,255,0.2)] hover:shadow-[0_8px_40px_rgb(255,255,255,0.3)] transition-all duration-300 hover:-translate-y-1 hover:scale-105 active:scale-95 group"
            >
              <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Editor Panel */}
      <div className={`flex flex-col h-full bg-transparent transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${selectedNoteId ? 'w-full md:w-[55%] lg:w-[60%] xl:w-[70%]' : 'hidden w-0 overflow-hidden opacity-0'}`}>
        {selectedNote ? (
          <NoteEditor
            note={selectedNote}
            onUpdate={updateNote}
            onDelete={handleDeleteNote}
            onClose={() => setSelectedNoteId(null)}
          />
        ) : (
           <div className="hidden md:flex flex-col items-center justify-center h-full text-zinc-600 bg-zinc-900/20 backdrop-blur-3xl animate-fade-in select-none">
             <div className="flex relative">
               <Notebook className="w-16 h-16 mb-6 opacity-10" />
               <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent blur-2xl rounded-full" />
             </div>
             <p className="font-medium tracking-wide">Select a note</p>
           </div>
        )}
      </div>
      
    </div>
  );
}

export default App;
