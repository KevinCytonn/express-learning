const socket = io()

const messageContainer = document.getElementById('message-container')
const test = document.getElementById('test')
const nameInput = document.getElementById('name-input')
const currentUser = { username: nameInput.value, token: document.cookie.replace(/(?:(?:^|.*;\s*)token\s*\=\s*([^;]*).*$)|^.*$/, "$1") };

const messageForm = document.getElementById('message-form')
const messageInput = document.getElementById('message-input')

 messageForm.addEventListener('submit',(e)=>{
    e.preventDefault()
    sendMessage()

})
// Authenticate socket
socket.emit('auth', currentUser.token);

// // Receive chat history
socket.on('chat-history', (messages) => messages.forEach(msg => addMessageToUi(msg)));

// // Receive messages
socket.on('chat-message', msg => addMessageToUi(msg));
function  sendMessage(){
 if (messageInput.value) {
    socket.emit('message', { message: messageInput.value });
    // addMessageToUi({ username: currentUser.username, message: messageInput.value, created_at: new Date() });
    messageInput.value = '';
     
}
}

// socket.on('chat-messages',(data)=>{
//         addMessageToUi(false,data)
//      })

messageInput.addEventListener('focus',()=>{
  socket.emit('feedback',{feedback:'is typing ...'})
})
messageInput.addEventListener('keypress',()=>{
  socket.emit('feedback',{feedback:'is typing ...'})
})
messageInput.addEventListener('blur',()=>{
  socket.emit('feedback',{feedback:''})
})
socket.on('feedback',(data)=>{
   test.textContent= data.feedback
})
function  addMessageToUi(data){
   const li = document.createElement('li');
    li.classList.add(data.username === currentUser.username ? 'message-right' : 'message-left');
    
     li.innerHTML = `<p>${data.message}</p>
                    <span>${new Date(data.created_at).toLocaleTimeString()}</span>`;
messageContainer.appendChild(li)
scrollToBottom()
}

function scrollToBottom(){
    messageContainer.scrollTo(0,messageContainer.scrollHeight)
}


