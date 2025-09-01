const express = require('express')
const path = require('path');

 const app = express()
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));



const chatRoutes = require('./routes/chat')


app.use('/chat',chatRoutes)
const PORT=4000

let server =app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


let socketsConnected = new Set()
const io =require('socket.io')(server)

io.on('connection',onConnected)

function onConnected(socket){


   
 console.log('socket connected',socket.id)
 socketsConnected.add(socket.id)


 socket.on('disconnect',()=>{
    console.log('socket disconnected', socket.id)
    socketsConnected.delete(socket.id)
 })

 socket.on('message',(data)=>{
    console.log(data)
    socket.broadcast.emit('chat-messages',data)
    
})
}