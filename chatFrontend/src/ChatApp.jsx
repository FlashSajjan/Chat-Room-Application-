import React, { useState, useEffect, useRef } from "react";
import SockJS from "sockjs-client";
import { over } from "stompjs";
import "bootstrap/dist/css/bootstrap.min.css";

export default function ChatApp() {
  const [sender, setSender] = useState("");           
  const [username, setUsername] = useState("");      
  const [content, setContent] = useState("");
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  const stompClientRef = useRef(null);
  const chatBoxRef = useRef(null);

  
  useEffect(() => {
    if (!username) {
      setIsConnected(false);
      return;
    }

    const socket = new SockJS("http://localhost:8080/chat");
    const stompClient = over(socket);
    stompClientRef.current = stompClient;

    stompClient.connect(
      {},
      () => {
        console.log("WebSocket connected");
        setIsConnected(true);

        stompClient.subscribe("/topic/messages", (message) => {
          const incoming = JSON.parse(message.body);

          
          const newMsg = {
            ...incoming,
            timestamp: incoming.timestamp || new Date().toISOString(),
          };

          setMessages((prev) => {
            const alreadyExists = prev.some(
              (m) =>
                m.sender === newMsg.sender &&
                m.content === newMsg.content &&
                Math.abs(new Date(m.timestamp) - new Date(newMsg.timestamp)) < 2000
            );
            if (alreadyExists) return prev;
            return [...prev, newMsg];
          });
        });
      },
      (err) => {
        console.error("Connection error", err);
        setIsConnected(false);
      }
    );

    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.disconnect();
      }
      setIsConnected(false);
    };
  }, [username]); 

  useEffect(() => {
    chatBoxRef.current?.scrollTo(0, chatBoxRef.current.scrollHeight);
  }, [messages]);

  const joinChat = () => {
    const trimmed = sender.trim();
    if (trimmed && trimmed.length >= 1) {
      setUsername(trimmed);   
      setSender("");         
    }
  };

  const sendMessage = () => {
    const text = content.trim();
    if (!text || !stompClientRef.current?.connected) return;

    const chatMessage = {
      sender: username,
      content: text,
      timestamp: new Date().toISOString(),
    };

    
    setMessages((prev) => [...prev, chatMessage]);

    
    stompClientRef.current.send("/app/sendMessage", {}, JSON.stringify(chatMessage));

    setContent("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  
  if (!username) {
    return (
      <div className="container d-flex flex-column justify-content-center align-items-center vh-100">
        <div className="card shadow p-5" style={{ maxWidth: "420px", width: "100%" }}>
          <h2 className="text-center mb-4">Welcome to Chat!</h2>
          <div className="input-group">
            <input
              type="text"
              className="form-control form-control-lg"
              placeholder="Enter your name"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && joinChat()}
              autoFocus
            />
            <button className="btn btn-success btn-lg" onClick={joinChat}>
              Join
            </button>
          </div>
          <small className="text-muted d-block mt-2 text-center">
            Any name works (even long ones!)
          </small>
        </div>
      </div>
    );
  }

  
  return (
    <div className="container mt-4">
      <div className="card shadow">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Chat Room</h4>
          <div>
            <span className="badge bg-light text-dark me-2">{username}</span>
            <span className={`badge ${isConnected ? "bg-success" : "bg-danger"}`}>
              {isConnected ? "Online" : "Connecting..."}
            </span>
          </div>
        </div>

        <div
          ref={chatBoxRef}
          className="card-body"
          style={{ height: "520px", overflowY: "auto" }}
        >
          {messages.length === 0 ? (
            <p className="text-center text-muted mt-4">No messages yet. Say hi!</p>
          ) : (
            messages.map((msg, i) => (
              <div
                key={`${msg.timestamp}-${i}`}
                className={`mb-3 d-flex flex-column ${
                  msg.sender === username ? "align-items-end" : "align-items-start"
                }`}
              >
                <div
                  className={`rounded-3 px-3 py-2 ${
                    msg.sender === username
                      ? "bg-primary text-white"
                      : "bg-light text-dark border"
                  }`}
                  style={{ maxWidth: "75%" }}
                >
                  {msg.sender !== username && (
                    <small className="d-block fw-bold opacity-75">{msg.sender}</small>
                  )}
                  <div>{msg.content}</div>
                  <small className="opacity-75 d-block text-end">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </small>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card-footer bg-white p-3">
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder="Type a message..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={!isConnected}
            />
            <button
              className="btn btn-primary"
              onClick={sendMessage}
              disabled={!isConnected || !content.trim()}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}