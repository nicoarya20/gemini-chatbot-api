const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// History of messages for context
const messages = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI and history
  appendMessage('user', userMessage);
  messages.push({ role: 'user', content: userMessage });
  input.value = '';

  // Create a placeholder for the bot's response and show "thinking" state
  const botMessageEl = appendMessage('bot', 'Thinking...');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Send the entire message history for context
      body: JSON.stringify({ messages }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null); // Try to parse error from backend
      throw new Error(errorData?.error || 'Failed to get response from server.');
    }

    const data = await res.json();

    if (data.result) {
      // Update bot message with actual response
      botMessageEl.textContent = data.result;
      // Add bot response to history
      messages.push({ role: 'model', content: data.result });
    } else {
      botMessageEl.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    botMessageEl.textContent = error.message;
  }
});

/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The message element that was appended.
 */
function appendMessage(sender, text) {
  // Create a wrapper for the entire message line for proper alignment
  const messageWrapper = document.createElement('div');
  messageWrapper.classList.add('message-wrapper', `${sender}-wrapper`);

  // Create the message bubble itself
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;

  // Append the bubble to the wrapper, and the wrapper to the chat box
  messageWrapper.appendChild(msg);
  chatBox.appendChild(messageWrapper);

  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the message element so it can be updated
}
