const socket = io();

// Set up both sender and receiver
setupForm('sender');
setupForm('receiver');

function setupForm(role) {
  const form = document.getElementById(`${role}-form`);
  const input = document.getElementById(`${role}-input`);
  const fileInput = document.getElementById(`${role}-file`);
  const chatBox = document.getElementById(`${role}-chat`);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = input.value.trim();
    const file = fileInput.files[0];

    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        socket.emit('chat', {
          from: role,
          text: message || null,
          file: reader.result,
          fileName: file.name,
          fileType: file.type
        });
      };
      reader.readAsDataURL(file);
      fileInput.value = "";
      input.value = "";
    } else if (message) {
      socket.emit('chat', { from: role, text: message });
      input.value = "";
    }
  });
}

socket.on('chat', (data) => {
  const senderBox = document.getElementById('sender-chat');
  const receiverBox = document.getElementById('receiver-chat');

  appendMessage(senderBox, data, data.from === 'sender');
  appendMessage(receiverBox, data, data.from === 'receiver');
});

function appendMessage(chatBox, data, isSender) {
  const div = document.createElement('div');
  div.classList.add('message', isSender ? 'sent' : 'received');

  if (data.text) {
    const text = document.createElement('div');
    text.textContent = data.text;
    div.appendChild(text);
  }

  if (data.file) {
    if (data.fileType.startsWith('image/')) {
      const img = document.createElement('img');
      img.src = data.file;
      div.appendChild(img);
    } else if (data.fileType.startsWith('video/')) {
      const vid = document.createElement('video');
      vid.src = data.file;
      vid.controls = true;
      div.appendChild(vid);
    } else {
      const link = document.createElement('a');
      link.href = data.file;
      link.download = data.fileName;
      link.textContent = `📎 ${data.fileName}`;
      link.target = "_blank";
      div.appendChild(link);
    }
  }

  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}
