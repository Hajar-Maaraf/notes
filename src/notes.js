import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { initDB, getNotes, addNote, updateNote, deleteNote } from '../db/database.js';

export default function NotesScreen() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    (async () => {
      await initDB();
      const data = await getNotes();
      setNotes(data);
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notes</Text>

      <View style={{ flexDirection: 'row', marginBottom: 20 }}>
        <TextInput
          style={styles.input}
          placeholder="Nouvelle note..."
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity
          style={styles.addBtn}
          onPress={async () => {
            if (text.trim()) {
              await addNote(text);
              setText('');
              setNotes(await getNotes());
            }
          }}
        >
          <Text style={{ color: '#fff', fontSize: 24 }}>+</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        {notes.map(note => (
          <View key={note.id} style={styles.note}>
            {editId === note.id ? (
              <View>
                <TextInput
                  style={styles.input}
                  value={editText}
                  onChangeText={setEditText}
                />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    onPress={async () => {
                      await updateNote(note.id, editText);
                      setEditId(null);
                      setNotes(await getNotes());
                    }}
                  >
                    <Text>Sauver</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setEditId(null)}>
                    <Text>Annuler</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View>
                <Text style={{ fontSize: 16, marginBottom: 10 }}>{note.text}</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditId(note.id);
                      setEditText(note.text);
                    }}
                  >
                    <Text>Modifier</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      await deleteNote(note.id);
                      setNotes(await getNotes());
                    }}
                  >
                    <Text>Supprimer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    fontSize: 16,
  },
  addBtn: {
    backgroundColor: '#000',
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  note: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 15,
  },
}); 