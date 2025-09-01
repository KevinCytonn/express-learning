const socket = io();
const usernameInput = document.getElementById('current-username');
const currentUser = { username: usernameInput.value, token: document.cookie.replace(/(?:(?:^|.*;\s*)token\s*\=\s*([^;]*).*$)|^.*$/, "$1") };

const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messageContainer = document.getElementById('message-container');
const fileInput = document.getElementById('file-input');

// Authenticate socket
socket.emit('auth', currentUser.token);

// Receive chat history
socket.on('chat-history', (messages) => {
  messages.forEach(msg => addMessageToUi(msg));
});

// Receive messages
socket.on('chat-message', (msg) => addMessageToUi(msg));
socket.on('file-message', (msg) => addMessageToUi(msg, true));

// Online users
socket.on('online-users', (users) => console.log('Online:', users));

// Send message
messageForm.addEventListener('submit', async e => {
  e.preventDefault();
  const message = messageInput.value;
  if (!message && !fileInput.files.length) return;

  // Send text
  if (message) {
    socket.emit('message', { message });
    addMessageToUi({ username: currentUser.username, message, created_at: new Date() });
    messageInput.value = '';
  }

  // Send file
  if (fileInput.files.length) {
    const formData = new FormData();
    formData.append('file', fileInput.files[0]);
    const res = await fetch('/upload', { method: 'POST', body: formData });
    const data = await res.json();
    socket.emit('file-message', { fileUrl: data.fileUrl, fileName: fileInput.files[0].name });
    addMessageToUi({ username: currentUser.username, fileUrl: data.fileUrl, fileName: fileInput.files[0].name, created_at: new Date() }, true);
    fileInput.value = '';
  }
});

// Add message to UI
function addMessageToUi(data, isFile=false) {
  const li = document.createElement('li');
  li.classList.add(data.username === currentUser.username ? 'message-right' : 'message-left');
  li.innerHTML = isFile
    ? `<p><a href="${data.fileUrl}" target="_blank">${data.fileName}</a></p><span>${data.username} • ${new Date(data.created_at).toLocaleTimeString()}</span>`
    : `<p>${data.message}</p><span>${data.username} • ${new Date(data.created_at).toLocaleTimeString()}</span>`;
  messageContainer.appendChild(li);
  messageContainer.scrollTo(0, messageContainer.scrollHeight);
}
