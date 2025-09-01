const express = require('express');
const path = require('path');
const http = require('http');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const db = require('./config/db')

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
app.use('/auth', authRoutes);
app.use('/chat', chatRoutes);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// File upload
// const storage = multer.diskStorage({
//   destination: './uploads/',
//   filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
// });
// const upload = multer({ storage });

// app.post('/upload', upload.single('file'), (req, res) => {
//   if (!req.file) return res.status(400).send('No file uploaded');
//   res.json({ fileUrl: `/uploads/${req.file.filename}` });
// });

// Server + socket.io
const server = http.createServer(app);
const io = require('socket.io')(server);

let onlineUsers = {};
const SECRET = 'supersecretkey';

io.on('connection', socket => {
    console.log('connected',socket.id)
  socket.on('auth', token => {
    console.log('token is empty',token)
    try {
      const decoded = jwt.verify(token, SECRET);
      socket.user = decoded;
      onlineUsers[socket.id] = decoded.username;
      db.query('SELECT m.*, u.username FROM messages m JOIN users u ON m.user_id=u.id ORDER BY created_at DESC LIMIT 20')
        .then(([rows]) => socket.emit('chat-history', rows.reverse()));
    } catch {
      socket.disconnect();
    }
  });

  socket.on('message', async data => {
    console.log('data here',data)
    if (!socket.user) return;
    await db.query('INSERT INTO messages (user_id, message) VALUES (?, ?)', [socket.user.id, data.message]);
    io.emit('chat-message', { username: socket.user.username, message: data.message, created_at: new Date() });
  });

  // socket.on('file-message', async data => {
  //   if (!socket.user) return;
  //   await db.query('INSERT INTO messages (user_id, fileUrl, message) VALUES (?, ?, ?)', [socket.user.id, data.fileUrl, data.fileName]);
  //   io.emit('file-message', { username: socket.user.username, fileUrl: data.fileUrl, fileName: data.fileName, created_at: new Date() });
  // });

  socket.on('disconnect', () => {
    io.emit('online-users', Object.values(onlineUsers));
  });

  socket.on('feedback',(data)=>{
    socket.broadcast.emit('feedback',data)
  })
});

server.listen(4000, () => console.log('Server running on port 4000'));
