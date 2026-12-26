(function () {
    const script = document.currentScript;

    const chatbotId = script.dataset.chatbotId;
    const apiUrl = script.dataset.apiUrl;

    if (!chatbotId || !apiUrl) {
        console.error("Chatbot ID or API URL is missing.");
        return;
    }

    // Load widget CSS
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = new URL("style.css", script.src).href;
    document.head.appendChild(css);

    const sessionId =
        "visitor_" + Math.random().toString(36).slice(2);

    // Create widget
    const widget = document.createElement("div");
    widget.id = "ai-chat-widget";

    widget.innerHTML = `
        <div id="ai-chat-window">
            <div id="ai-chat-header">
                <span>AI Assistant</span>
                <button id="ai-chat-close">×</button>
            </div>

            <div id="ai-chat-messages">
                <div class="ai-message ai-bot">
                    <p>Hello! How can I help you today?</p>
                </div>
            </div>

            <div id="ai-chat-input-area">
                <input
                    id="ai-chat-input"
                    type="text"
                    placeholder="Type your question..."
                >
                <button id="ai-chat-send">Send</button>
            </div>
        </div>

        <button id="ai-chat-toggle">💬</button>
    `;

    document.body.appendChild(widget);

    const chatWindow = document.getElementById("ai-chat-window");
    const toggle = document.getElementById("ai-chat-toggle");
    const close = document.getElementById("ai-chat-close");
    const messages = document.getElementById("ai-chat-messages");
    const input = document.getElementById("ai-chat-input");
    const send = document.getElementById("ai-chat-send");

    toggle.addEventListener("click", () => {
        chatWindow.style.display = "flex";
        toggle.style.display = "none";
    });

    close.addEventListener("click", () => {
        chatWindow.style.display = "none";
        toggle.style.display = "block";
    });

    function addMessage(text, type) {
        const message = document.createElement("div");
        message.className = `ai-message ai-${type}`;
        message.textContent = text;

        messages.appendChild(message);
        messages.scrollTop = messages.scrollHeight;

        return message;
    }

    async function sendMessage() {
        const question = input.value.trim();

        if (!question || send.disabled) return;

        addMessage(question, "user");
        input.value = "";
        send.disabled = true;

        const loading = addMessage("Thinking...", "bot");

        try {
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    chatbot_id: chatbotId,
                    question: question,
                    session_id: sessionId
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Request failed.");
            }

            loading.textContent =
                data.answer || "I couldn't generate an answer.";

        } catch (error) {
            loading.textContent =
                "Sorry, something went wrong. Please try again.";

            console.error("Chatbot error:", error);

        } finally {
            send.disabled = false;
            input.focus();
        }
    }

    send.addEventListener("click", sendMessage);

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            sendMessage();
        }
    });
})();