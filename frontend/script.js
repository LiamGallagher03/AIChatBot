//sends message to the backend and displays the response
async function sendMessage() {
    const input = document.getElementById("user-input");
    const message = input.value.trim();

    if (!message) return;

    input.value = "";
    //adds user message to chat window
    addMessage("You", message);

    const response = await fetch("/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
    });
    const data = await response.json();
    //adds bot response to chat window
    addMessage("Mark the Movie Machine", data.reply);
}
//adds a message to the chat window
function addMessage(sender, text) {
    const chatBox = document.getElementById("chat-box");
    const msg = document.createElement("div");

    const senderLabel = document.createElement("strong");
    senderLabel.textContent = `${sender}: `;

    const messageText = document.createElement("span");
    messageText.textContent = text;

    msg.appendChild(senderLabel);
    msg.appendChild(messageText);
    chatBox.appendChild(msg);
}

function showStartupMessage() {
    //displays the initial greeting from the bot when the page loads
    addMessage("Mark the Movie Machine", "Hi! I'm your movie recommendation assistant. Tell me your favorite genres, actors, directors, or movies and I’ll suggest films you'll love.");
}

window.addEventListener("DOMContentLoaded", showStartupMessage);