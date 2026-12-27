import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiSend, FiAtSign, FiPaperclip, FiX, FiFile, FiDownload } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

function renderMessageBody(body) {
  if (!body) return null;
  const parts = body.split(/(@\w+)/g);
  return parts.map((part, i) =>
    part.startsWith("@") ? (
      <span key={i} className="mention-tag">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function isImageFile(filename = "") {
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(filename);
}

export default function TeamChatPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/teams/")
      .then(({ data }) => {
        if (cancelled) return;
        const list = data.results || data;
        setTeams(list);
        if (list.length) setSelectedTeamId(String(list[0].id));
      })
      .catch(() => toast.error("Failed to load teams"));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedTeamId) return;
    let cancelled = false;

    const loadChat = () => {
      api
        .get("/messages/", { params: { team: selectedTeamId } })
        .then(({ data }) => {
          if (!cancelled) setMessages(data.results || data);
        })
        .catch(() => {});
    };

    api
      .get(`/teams/${selectedTeamId}/`)
      .then(({ data }) => {
        if (!cancelled) setMembers(data.members || []);
      })
      .catch(() => {});

    loadChat();
    const interval = setInterval(loadChat, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [selectedTeamId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File must be under 10 MB");
      return;
    }
    setAttachment(file);
  };

  const clearAttachment = () => {
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!body.trim() && !attachment) || !selectedTeamId) return;
    setSending(true);
    try {
      const formData = new FormData();
      formData.append("team", selectedTeamId);
      formData.append("body", body.trim());
      if (attachment) {
        formData.append("attachment", attachment);
      }
      const { data } = await api.post("/messages/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessages((prev) => [...prev, data]);
      setBody("");
      clearAttachment();
    } catch {
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const insertMention = (username) => {
    setBody((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${username} `);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Team Chat</h1>
          <p>Message your squad, share files, and tag teammates using @username</p>
        </div>
        {teams.length > 0 && (
          <select
            style={{ width: "auto", minWidth: 200 }}
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
          >
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {teams.length === 0 ? (
        <div className="card">
          <p style={{ color: "var(--muted)" }}>
            Create or join a team first to use Team Chat.
          </p>
        </div>
      ) : (
        <div className="chat-layout">
          <div className="chat-window">
            <div className="chat-messages">
              {messages.length === 0 ? (
                <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                  No messages yet. Say hello, attach a file, or tag a teammate with @username.
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender?.id === user?.id;
                  const fileUrl = msg.attachment;
                  const fileName = msg.attachment_name || fileUrl?.split("/").pop();

                  return (
                    <div
                      key={msg.id}
                      className={`chat-bubble ${isMine ? "chat-mine" : ""}`}
                    >
                      <div className="chat-meta">
                        <strong>{msg.sender?.username}</strong>
                        <span>{new Date(msg.created_at).toLocaleTimeString()}</span>
                      </div>

                      {msg.body && (
                        <div className="chat-text">{renderMessageBody(msg.body)}</div>
                      )}

                      {fileUrl && (
                        <div className="chat-attachment">
                          {isImageFile(fileName) ? (
                            <a href={fileUrl} target="_blank" rel="noreferrer">
                              <img
                                src={fileUrl}
                                alt={fileName}
                                className="chat-image-preview"
                              />
                            </a>
                          ) : (
                            <a
                              href={fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              download
                              className="chat-file-card"
                            >
                              <FiFile size={16} />
                              <span className="chat-file-name">{fileName}</span>
                              <FiDownload size={14} />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {attachment && (
              <div className="chat-pending-file">
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                  <FiFile size={14} /> {attachment.name}
                </span>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={clearAttachment}
                  style={{ padding: "0.15rem" }}
                  title="Remove attachment"
                >
                  <FiX size={15} />
                </button>
              </div>
            )}

            <form className="chat-input-bar" onSubmit={handleSend}>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                title="Attach file or image"
                style={{ padding: "0.55rem 0.7rem" }}
              >
                <FiPaperclip size={16} />
              </button>
              <input
                type="text"
                placeholder="Write a message... (use @username to tag)"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
              <button type="submit" className="btn-primary" disabled={sending}>
                <FiSend /> Send
              </button>
            </form>
          </div>

          <div className="card chat-members">
            <h3>
              <FiAtSign /> Quick Tag
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              Click a member to insert their tag
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {members.map((m) => (
                <button
                  key={m.user.id}
                  type="button"
                  className="btn-secondary"
                  style={{ justifyContent: "space-between" }}
                  onClick={() => insertMention(m.user.username)}
                >
                  <span>@{m.user.username}</span>
                  <span className="badge badge-task">{m.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}