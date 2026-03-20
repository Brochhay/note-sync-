import React, { useState, useEffect } from 'react';
import { Trash2, X, Maximize2 } from 'lucide-react';

export default function NoteEditor({ note, onUpdate, onDelete, onClose }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
    }
  }, [note]);

  useEffect(() => {
    if (!note) return;
    if (title === note.title && content === note.content) return;

    const timeoutId = setTimeout(() => {
      onUpdate(note.id, title, content);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [title, content, note, onUpdate]);

  if (!note) return null;

  return (
    <div className="flex flex-col h-full bg-zinc-900/40 backdrop-blur-xl border-l border-white/5 animate-fade-in shadow-2xl">
      <div className="flex items-center justify-between px-8 py-5 border-b border-white/5 bg-transparent">
        <div className="flex items-center space-x-3">
           <button 
             onClick={onClose}
             className="p-2 -ml-2 text-zinc-500 hover:text-zinc-200 hover:bg-white/5 rounded-xl transition-all md:hidden"
           >
             <X className="w-5 h-5" />
           </button>
           <span className="text-xs font-semibold tracking-widest uppercase text-primary/80">Drafting</span>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to delete this note?")) {
                onDelete(note.id);
              }
            }}
            className="p-2.5 text-zinc-500 hover:text-accent hover:bg-accent/10 rounded-xl transition-all group"
            title="Delete Note"
          >
            <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col px-8 md:px-12 py-8 space-y-6">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title"
          className="w-full bg-transparent text-4xl md:text-5xl font-extrabold tracking-tight text-white placeholder:text-zinc-700 outline-none transition-all focus:placeholder:opacity-50"
        />
        
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full flex-1 bg-transparent text-lg md:text-xl text-zinc-300 font-light placeholder:text-zinc-700 outline-none resize-none leading-relaxed focus:placeholder:opacity-50"
        />
      </div>
    </div>
  );
}
