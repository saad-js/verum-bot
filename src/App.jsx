import { useEffect, useRef, useState } from "react";
import { Client } from "@gradio/client";
import { Bot, Sparkles, Send, Plus, Github, Cpu, Wifi, AlertCircle } from "lucide-react";

const SPACE_ID = import.meta.env.VITE_GRADIO_SPACE_ID || "saadotjs/gpt2-medium-chatbot";

const starterPrompts = [
  "Explain machine learning in simple terms.",
  "Write a Python function to check if a number is prime.",
  "What is the difference between AI and machine learning?"
];

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm powered by an instruction-finetuned GPT-2 Medium model— verumGPT. Ask me a question to get started."
    }
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [connection, setConnection] = useState("idle");
  const clientRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function getClient() {
    if (clientRef.current) return clientRef.current;
    setConnection("connecting");
    const client = await Client.connect(SPACE_ID);
    clientRef.current = client;
    setConnection("connected");
    return client;
  }

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || busy) return;

    setInput("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    setBusy(true);

    try {
      const client = await getClient();
      const result = await client.predict("/chat", [message]);
      const answer = result?.data?.[0] ?? "The model returned an empty response.";
      setMessages((current) => [...current, { role: "assistant", content: String(answer) }]);
    } catch (error) {
      setConnection("error");
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: `I couldn't reach the model Space yet. It may not have been created or started. Details: ${error?.message || "Connection failed"}`
        }
      ]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function clearChat() {
    setMessages([{
      role: "assistant",
      content: "New chat started. What would you like to explore?"
    }]);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Bot size={21} /></div>
          <div>
            <div className="brand-name">verum<span>GPT</span></div>
            <div className="brand-caption">INSTRUCTION FINETUNED MODEL</div>
          </div>
        </div>

        <button className="new-chat" onClick={clearChat}>
          <Plus size={17} /> New conversation
        </button>

        <div className="side-note">
          <div className="side-note-icon"><Cpu size={17} /></div>
          <div>
            <strong>Our own model</strong>
            <p>Real model, zero wrappers. Skip the generic API clones—this runs on our own 355M parameters, built from scratch.</p>
            <p>Actual weights, not a rented API.</p>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className={`connection ${connection}`}>
            <span className="connection-dot" />
            {connection === "connected" ? "Model connected" :
             connection === "connecting" ? "Connecting to model" :
             connection === "error" ? "Model unavailable" : "Waiting for first message"}
          </div>
          <div className="sidebar-foot">A personal model demo</div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-label">
            {/* <span className="eyebrow">YOUR AI WORKSPACE</span> */}
            <h1>Your verumGPT <span>Chat</span></h1>
          </div>
          {/*<div className="model-pill"><span /> Instruction fine-tuned</div>  */}
        </header>

        <div className="conversation">
          {messages.length <= 1 && (
            <div className="welcome">
              <div className="welcome-icon"><Sparkles size={25} /></div>
              <p className="welcome-kicker">A MODEL BUILT FOR YOUR PRIVACY</p>
              <h2>What can I help you<br /><em>figure out today?</em></h2>
              <p className="welcome-copy">Ask a question, explore an idea, or get help with code.</p>
              <div className="prompt-grid">
                {starterPrompts.map((prompt) => (
                  <button key={prompt} className="prompt-card" onClick={() => sendMessage(prompt)}>
                    <span>{prompt}</span><Send size={15} />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="messages">
            {messages.map((message, index) => (
              <div className={`message-row ${message.role}`} key={index}>
                {message.role === "assistant" && <div className="avatar"><Bot size={17} /></div>}
                <div className={`message-bubble ${message.role}`}>
                  {message.content}
                </div>
                {message.role === "user" && <div className="user-avatar">You</div>}
              </div>
            ))}
            {busy && (
              <div className="message-row assistant">
                <div className="avatar"><Bot size={17} /></div>
                <div className="message-bubble assistant typing">
                  <span /><span /><span />
                  <small>Generating with GPT-2 Medium…</small>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <footer className="composer-area">
          {connection === "error" && (
            <div className="error-hint"><AlertCircle size={14} /> The inference Space must be deployed before chat can work.</div>
          )}
          <form className="composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Message our GPT-2 Medium model…"
              rows={1}
              disabled={busy}
            />
            <button className="send-button" type="submit" disabled={!input.trim() || busy} aria-label="Send message">
              <Send size={18} />
            </button>
          </form>
          <div className="composer-caption">No billion-dollar APIs backing this up—just our fine-tuned model doing its best. It may make mistakes.</div>
        </footer>
      </section>
    </main>
  );
}
