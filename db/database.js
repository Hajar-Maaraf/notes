import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

let db = null;
const STORAGE_KEY = 'notes_db';
const isWeb = Platform.OS === 'web';

// Ouvrir la base 
export const openDB = async () => { 
  if (isWeb) return; // Pas de DB pour le web
  try {
    db = await SQLite.openDatabaseAsync('notes.db'); 
  } catch (error) {
    console.error('Error opening database:', error);
  }
}; 

// Initialiser la table 
export const initDB = async () => { 
  if (isWeb) {
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    }
    return;
  }
  
  try {
    if (!db) await openDB(); 
    if (db) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT
        );
      `);
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}; 

// Ajouter une note 
export const addNote = async (text) => { 
  if (isWeb) {
    const notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newNote = {
      id: notes.length > 0 ? Math.max(...notes.map(n => n.id)) + 1 : 1,
      text: text
    };
    notes.push(newNote);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return;
  }
  
  try {
    if (!db) await openDB();
    if (db) {
      await db.runAsync(
        'INSERT INTO notes (text) VALUES (?);',
        [text]
      );
    }
  } catch (error) {
    console.error('Error adding note:', error);
  }
}; 

// Récupérer toutes les notes 
export const getNotes = async () => { 
  if (isWeb) {
    const notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return notes;
  }
  
  try {
    if (!db) await openDB();
    if (db) {
      const result = await db.getAllAsync('SELECT * FROM notes;');
      return result;
    }
    return [];
  } catch (error) {
    console.error('Error getting notes:', error);
    return [];
  }
}; 

// Modifier une note 
export const updateNote = async (id, newText) => { 
  if (isWeb) {
    const notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const index = notes.findIndex(note => note.id === id);
    if (index !== -1) {
      notes[index].text = newText;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
    return;
  }
  
  try {
    if (!db) await openDB();
    if (db) {
      await db.runAsync(
        'UPDATE notes SET text = ? WHERE id = ?;',
        [newText, id]
      );
    }
  } catch (error) {
    console.error('Error updating note:', error);
  }
}; 

// Supprimer une note 
export const deleteNote = async (id) => { 
  if (isWeb) {
    const notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const filteredNotes = notes.filter(note => note.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredNotes));
    return;
  }
  
  try {
    if (!db) await openDB();
    if (db) {
      await db.runAsync(
        'DELETE FROM notes WHERE id = ?;',
        [id]
      );
    }
  } catch (error) {
    console.error('Error deleting note:', error);
  }
};
