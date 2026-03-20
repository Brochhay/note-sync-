import React from 'react';
import { PenTool, Calendar } from 'lucide-react';

export default function NoteGrid({ notes, selectedNoteId, onSelectNote }) {
  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-zinc-600 animate-fade-in">
        <PenTool className="w-12 h-12 mb-4 opacity-20" />
        <p className="font-medium">It's quiet here...</p>
        <p className="text-sm mt-1 opacity-60">Create a note to start writing</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-6 overflow-y-auto">
      {notes.map((note, index) => (
        <div
          key={note.id}
          onClick={() => onSelectNote(note.id)}
          style={{ animationDelay: `${index * 50}ms` }}
          className={`group flex flex-col p-5 rounded-3xl cursor-pointer transition-all duration-300 animate-slide-up border backdrop-blur-md ${
            selectedNoteId === note.id
              ? 'bg-zinc-800/80 border-primary/50 shadow-[0_8px_30px_rgb(0,0,0,0.12)] ring-1 ring-primary/20 scale-[1.02]'
              : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/60 hover:-translate-y-1 hover:shadow-xl'
          }`}
        >
          <div className="flex-1">
            <h3 className={`font-semibold text-lg truncate mb-3 transition-colors ${selectedNoteId === note.id ? 'text-primary' : 'text-zinc-100 group-hover:text-zinc-50'}`}>
              {note.title || 'Untitled Note'}
            </h3>
            <p className="text-zinc-400 text-sm line-clamp-4 leading-relaxed tracking-wide font-light">
              {note.content || 'Start a new thought...'}
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-zinc-800/50 flex items-center text-xs text-zinc-500 font-medium tracking-wider">
            <Calendar className="w-3.5 h-3.5 mr-2 opacity-70" />
            {note.updatedAt?.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} 
            <span className="mx-1.5 opacity-50">•</span>
            {note.updatedAt?.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </div>
        </div>
      ))}
    </div>
  );
}
