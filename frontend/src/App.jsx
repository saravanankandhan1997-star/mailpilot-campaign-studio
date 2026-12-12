import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Send,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  Plus,
  RefreshCw,
  Menu,
  X,
  ArrowUpRight,
  Inbox,
  FileText
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/history`);

      if (!response.ok) {
        throw new Error("Unable to fetch email history");
      }

      const data = await response.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("History Error:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const sendEmail = async (e) => {
    e.preventDefault();

    const recipientList = recipients
      .split(/[,;\n]+/)
      .map((email) => email.trim())
      .filter(Boolean);

    if (recipientList.length === 0 || !subject.trim() || !body.trim()) {
      setMessage("Please fill in all the fields.");
      setMessageType("error");
      return;
    }

    setSending(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          recipients: recipientList,
          subject: subject.trim(),
          body: body.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Email sending failed.");
      }

      setMessage("Campaign sent successfully!");
      setMessageType("success");

      setRecipients("");
      setSubject("");
      setBody("");

      await fetchHistory();
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setSending(false);
    }
  };

  const totalEmails = history.length;
  const sentEmails = history.filter(
    (email) => email.status === "Sent"
  ).length;
  const failedEmails = history.filter(
    (email) => email.status === "Failed"
  ).length;

  const totalRecipients = history.reduce(
    (total, email) => total + (email.recipients?.length || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const navigate = (page) => {
    setActivePage(page);
    setMobileMenu(false);
    setMessage("");
  };

  return (
    <div className="app-container">
      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Send size={22} />
          </div>

          <div>
            <h2>MailPilot</h2>
            <p>CAMPAIGN STUDIO</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <button
            className={`nav-item ${
              activePage === "dashboard" ? "active" : ""
            }`}
            onClick={() => navigate("dashboard")}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className={`nav-item ${
              activePage === "compose" ? "active" : ""
            }`}
            onClick={() => navigate("compose")}
          >
            <Plus size={19} />
            <span>Compose Campaign</span>
          </button>

          <button
            className={`nav-item ${
              activePage === "history" ? "active" : ""
            }`}
            onClick={() => navigate("history")}
          >
            <Clock size={19} />
            <span>Email History</span>
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">
              <Mail size={20} />
            </div>
            <h4>Ready to connect?</h4>
            <p>Your campaigns, all in one place.</p>
          </div>

          <p className="sidebar-footer">MAILPILOT © 2026</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="topbar-small">WELCOME TO MAILPILOT</p>
              <h2>
                {activePage === "dashboard" && "Dashboard"}
                {activePage === "compose" && "Create Campaign"}
                {activePage === "history" && "Email History"}
              </h2>
            </div>
          </div>

          <div className="topbar-right">
            <div className="online-indicator">
              <span />
              Workspace Active
            </div>
            <div className="profile-avatar">MP</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "dashboard" && (
            <>
              <section className="welcome-section">
                <div>
                  <p className="section-eyebrow">YOUR WORKSPACE</p>
                  <h1>Good to see you!</h1>
                  <p>
                    Manage your email campaigns and track your
                    communication in one place.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => navigate("compose")}
                >
                  <Plus size={18} />
                  Create Campaign
                  <ArrowUpRight size={17} />
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon green-icon">
                    <Mail size={22} />
                  </div>
                  <p>Total Campaigns</p>
                  <h2>{totalEmails}</h2>
                  <span>All email campaigns</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon success-icon">
                    <CheckCircle size={22} />
                  </div>
                  <p>Successful Campaigns</p>
                  <h2>{sentEmails}</h2>
                  <span>Emails sent successfully</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon danger-icon">
                    <XCircle size={22} />
                  </div>
                  <p>Failed Campaigns</p>
                  <h2>{failedEmails}</h2>
                  <span>Unsuccessful attempts</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon mint-icon">
                    <Users size={22} />
                  </div>
                  <p>Total Recipients</p>
                  <h2>{totalRecipients}</h2>
                  <span>Recipients across campaigns</span>
                </div>
              </section>

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Recent Campaigns</h3>
                    <p>Your latest email activity</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => navigate("history")}
                  >
                    View all <ArrowUpRight size={16} />
                  </button>
                </div>

                {loading ? (
                  <div className="empty-state">
                    <RefreshCw className="spin" size={25} />
                    <p>Loading campaigns...</p>
                  </div>
                ) : history.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <Inbox size={30} />
                    </div>
                    <h3>No campaigns yet</h3>
                    <p>
                      Your sent email campaigns will appear here.
                    </p>
                    <button
                      className="primary-button"
                      onClick={() => navigate("compose")}
                    >
                      <Plus size={17} />
                      Create your first campaign
                    </button>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="campaign-table">
                      <thead>
                        <tr>
                          <th>SUBJECT</th>
                          <th>RECIPIENTS</th>
                          <th>DATE</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>

                      <tbody>
                        {history.slice(0, 5).map((email) => (
                          <tr key={email._id}>
                            <td>
                              <div className="subject-cell">
                                <div className="table-icon">
                                  <Mail size={17} />
                                </div>
                                <span>{email.subject}</span>
                              </div>
                            </td>
                            <td>
                              {email.recipients?.length || 0} recipients
                            </td>
                            <td>{formatDate(email.createdAt)}</td>
                            <td>
                              <span
                                className={`status-badge ${
                                  email.status === "Sent"
                                    ? "status-sent"
                                    : "status-failed"
                                }`}
                              >
                                {email.status === "Sent" ? (
                                  <CheckCircle size={13} />
                                ) : (
                                  <XCircle size={13} />
                                )}
                                {email.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {activePage === "compose" && (
            <section className="compose-section">
              <div className="page-intro">
                <p className="section-eyebrow">NEW CAMPAIGN</p>
                <h1>Create an email campaign</h1>
                <p>
                  Write your message, add recipients, and send your
                  campaign.
                </p>
              </div>

              <div className="compose-layout">
                <div className="content-card compose-card">
                  <div className="card-heading">
                    <div>
                      <h3>Campaign Details</h3>
                      <p>Enter the details of your email</p>
                    </div>
                    <div className="compose-heading-icon">
                      <FileText size={21} />
                    </div>
                  </div>

                  {message && (
                    <div className={`alert-message ${messageType}`}>
                      {messageType === "success" ? (
                        <CheckCircle size={18} />
                      ) : (
                        <XCircle size={18} />
                      )}
                      {message}
                    </div>
                  )}

                  <form onSubmit={sendEmail}>
                    <div className="form-group">
                      <label htmlFor="recipients">
                        Recipients <span>*</span>
                      </label>
                      <textarea
                        id="recipients"
                        value={recipients}
                        onChange={(e) => setRecipients(e.target.value)}
                        placeholder="Enter email addresses separated by commas"
                        rows={3}
                        required
                      />
                      <small>
                        You can add multiple email addresses separated
                        by commas.
                      </small>
                    </div>

                    <div className="form-group">
                      <label htmlFor="subject">
                        Email Subject <span>*</span>
                      </label>
                      <input
                        id="subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Enter your email subject"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="body">
                        Email Message <span>*</span>
                      </label>
                      <textarea
                        id="body"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Write your email message here..."
                        rows={9}
                        required
                      />
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => {
                          setRecipients("");
                          setSubject("");
                          setBody("");
                          setMessage("");
                        }}
                      >
                        Clear
                      </button>

                      <button
                        type="submit"
                        className="primary-button"
                        disabled={sending}
                      >
                        {sending ? (
                          <>
                            <RefreshCw size={17} className="spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send size={17} />
                            Send Campaign
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                <div className="compose-info-card">
                  <div className="info-icon">
                    <Send size={22} />
                  </div>
                  <h3>Campaign Tips</h3>
                  <ul>
                    <li>Double-check recipient email addresses.</li>
                    <li>Keep your subject clear and meaningful.</li>
                    <li>Review your message before sending.</li>
                    <li>Use recipients who have agreed to receive your email.</li>
                  </ul>
                </div>
              </div>
            </section>
          )}

          {activePage === "history" && (
            <section className="history-section">
              <div className="page-intro">
                <p className="section-eyebrow">CAMPAIGN ACTIVITY</p>
                <h1>Email History</h1>
                <p>
                  Review all your previous email campaigns and their
                  delivery status.
                </p>
              </div>

              <div className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>All Campaigns</h3>
                    <p>{totalEmails} campaigns recorded</p>
                  </div>

                  <button
                    className="secondary-button refresh-button"
                    onClick={fetchHistory}
                    disabled={loading}
                  >
                    <RefreshCw
                      size={16}
                      className={loading ? "spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {loading ? (
                  <div className="empty-state">
                    <RefreshCw className="spin" size={25} />
                    <p>Loading email history...</p>
                  </div>
                ) : history.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <Inbox size={30} />
                    </div>
                    <h3>No email history</h3>
                    <p>Send your first campaign to see it here.</p>
                    <button
                      className="primary-button"
                      onClick={() => navigate("compose")}
                    >
                      <Plus size={17} />
                      Create Campaign
                    </button>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="campaign-table">
                      <thead>
                        <tr>
                          <th>SUBJECT</th>
                          <th>RECIPIENTS</th>
                          <th>DATE</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>

                      <tbody>
                        {history.map((email) => (
                          <tr key={email._id}>
                            <td>
                              <div className="subject-cell">
                                <div className="table-icon">
                                  <Mail size={17} />
                                </div>
                                <span>{email.subject}</span>
                              </div>
                            </td>
                            <td>
                              <div className="recipient-list">
                                {email.recipients?.map((recipient, index) => (
                                  <span key={index}>{recipient}</span>
                                ))}
                              </div>
                            </td>
                            <td>{formatDate(email.createdAt)}</td>
                            <td>
                              <span
                                className={`status-badge ${
                                  email.status === "Sent"
                                    ? "status-sent"
                                    : "status-failed"
                                }`}
                              >
                                {email.status === "Sent" ? (
                                  <CheckCircle size={13} />
                                ) : (
                                  <XCircle size={13} />
                                )}
                                {email.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        <footer className="main-footer">
          <p>© 2026 MailPilot. Campaign management made simple.</p>
          <p>Built for better communication.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
