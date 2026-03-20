import { useState, useEffect, useRef } from 'react';
import { loadNotesFromDrive, saveNotesToDrive } from '../services/googleDrive';

export function useNotes(user) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Throttle saves so we don't spam Google Drive API
  const saveTimeoutRef = useRef(null);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (!user) return;

    const fetchNotes = async () => {
        setLoading(true);
        try {
            const data = await loadNotesFromDrive();
            // Ensure dates are parsed
            const parsedNotes = data.map(n => ({
                ...n,
                updatedAt: new Date(n.updatedAt)
            }));
            // Sort by latest
            parsedNotes.sort((a,b) => b.updatedAt - a.updatedAt);
            setNotes(parsedNotes);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
            isInitialLoad.current = false;
        }
    };
    
    fetchNotes();
  }, [user]);

  // Unified save handler
  const triggerSave = (newNotes) => {
      if (isInitialLoad.current) return;
      
      if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
      }
      
      saveTimeoutRef.current = setTimeout(async () => {
          try {
              // Serialize dates before saving
              const serializedNotes = newNotes.map(n => ({
                 ...n,
                 updatedAt: n.updatedAt.toISOString() 
              }));
              await saveNotesToDrive(serializedNotes);
          } catch(err) {
              console.error(err);
              setError("Failed to sync to Google Drive. " + err.message);
          }
      }, 1000); // 1 second debounce
  }

  const addNote = async () => {
    const id = Date.now().toString();
    const newNote = {
      id,
      title: 'Untitled Note',
      content: '',
      updatedAt: new Date()
    };
    
    setNotes(prev => {
        const next = [newNote, ...prev];
        triggerSave(next);
        return next;
    });
    
    return id;
  };

  const updateNote = async (id, title, content) => {
    setNotes(prev => {
        const next = prev.map(note => note.id === id ? { ...note, title, content, updatedAt: new Date() } : note);
        // Sort after update to bubble it to top
        next.sort((a,b) => b.updatedAt - a.updatedAt);
        triggerSave(next);
        return next;
    });
  };

  const deleteNote = async (id) => {
    setNotes(prev => {
        const next = prev.filter(note => note.id !== id);
        triggerSave(next);
        return next;
    });
  };

  return { notes, loading, error, addNote, updateNote, deleteNote };
}
