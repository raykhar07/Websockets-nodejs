import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server as WebSocketServer } from 'socket.io';
import http from 'http';
import { v4 as uuid } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let notes = []

const app = express();
const server = http.createServer(app);
const io = new WebSocketServer(server);
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  console.log('nueva conexion: ', socket.id);

  socket.emit('server:loadnotes', notes)

  socket.on('client:newNote', (newNote) => {
    const note = {...newNote, id: uuid() }
    notes.push(note)
    io.emit('server:newnote', note)
  })

  socket.on('client:deleteNote', (noteId) => {
    notes = notes.filter(note => note.id !== noteId)
    io.emit('server:loadnotes', notes)
  })

  socket.on('client:getNote', (noteId) => {
    const note = notes.find(note => note.id === noteId)
    socket.emit('server:selectedNote', note)
  })

  socket.on('client:updateNote', (updateNote) => {
    notes = notes.map(note => {
      if (note.id === updateNote.id) {
        note.title = updateNote.title
        note.description = updateNote.description
      }

      return note
    })
    io.emit('server:loadnotes', notes)
  })
});

server.listen(3000, () => {
  console.log('Server is running on port http://localhost:3000');
});