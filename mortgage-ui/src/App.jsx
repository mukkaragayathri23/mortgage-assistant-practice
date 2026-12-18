import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    loanAmount: "",
    employmentType: "",
  });

  // Store customer enquiries
  const [enquiries, setEnquiries] = useState([]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };
  const API_URL = import.meta.env.VITE_API_URL;
  const submitEnquiry = async (e) => {
    e.preventDefault();

    try {
      const enquiry = {
        id: Date.now(),
        ...formData,
        status: "Pending",
        date: new Date().toLocaleDateString(),
      };

      const response = await fetch("${API_URL}/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(enquiry),
      });

      if (!response.ok) {
        throw new Error("Failed to submit enquiry");
      }

      const data = await response.json();

      console.log(data);
      alert(data.message);

      // Update React state
      setEnquiries((prevEnquiries) => [enquiry, ...prevEnquiries]);

      // Clear form
      setFormData({
        fullName: "",
        email: "",
        loanAmount: "",
        employmentType: "",
      });
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong while submitting.");
    }
  };
  useEffect(() => {
    const fetchEnquiries = async () => {
      try {
        const response = await fetch("${API_URL}/enquiries");
        const data = await response.json();

        setEnquiries(data);
      } catch (error) {
        console.error("Error fetching enquiries:", error);
      }
    };

    fetchEnquiries();
  }, []);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [chatMessages, setChatMessages] = useState([
    {
      role: "ai",
      text: "Hi! 👋 I'm your Mortgage Assistant. How can I help you today?",
    },
  ]);
  const askAI = async (e, customQuestion) => {
    if (e) e.preventDefault();

    const message = (customQuestion || question).trim();

    if (!message || aiLoading) return;

    setChatMessages((prev) => [...prev, { role: "user", text: message }]);

    setQuestion("");
    setAiLoading(true);

    try {
      const response = await fetch("${API_URL}/ask-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: message }),
      });

      if (!response.ok) {
        throw new Error("AI request failed");
      }

      const data = await response.json();

      setChatMessages((prev) => [...prev, { role: "ai", text: data.answer }]);
    } catch (error) {
      console.error(error);

      setChatMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };
  return (
    <div className="app">
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="nav-container">
          <h2>🏠 Mortgage Assistant</h2>
          <span className="nav-label">Customer Dashboard</span>
        </div>
      </nav>

      <main className="container">
        {/* Welcome Section */}
        <section className="welcome-section">
          <h1>Welcome to Mortgage Assistant</h1>
          <p>
            Manage customer enquiries, collect loan details, and simplify your
            mortgage application process.
          </p>
        </section>

        {/* Dashboard Statistics */}
        <section className="stats-section">
          <div className="stat-card">
            <h3>{enquiries.length}</h3>
            <p>Total Enquiries</p>
          </div>

          <div className="stat-card">
            <h3>
              {enquiries.filter((item) => item.status === "Pending").length}
            </h3>
            <p>Pending Enquiries</p>
          </div>
        </section>

        {/* Enquiry Form */}
        <section className="form-section">
          <h2>New Customer Enquiry</h2>
          <p className="section-description">
            Enter customer details to register a new enquiry.
          </p>

          <form onSubmit={submitEnquiry}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                placeholder="Enter full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Loan Amount (₹)</label>
              <input
                type="number"
                name="loanAmount"
                placeholder="Enter loan amount"
                min="1"
                value={formData.loanAmount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Employment Type</label>
              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
                required
              >
                <option value="">Select employment type</option>
                <option value="Salaried">Salaried</option>
                <option value="Self-Employed">Self-Employed</option>
                <option value="Business Owner">Business Owner</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <button type="submit" className="submit-btn">
              Submit Enquiry
            </button>
          </form>
        </section>

        {/* Recent Enquiries */}
        <section className="enquiries-section">
          <div className="section-header">
            <div>
              <h2>Recent Customer Enquiries</h2>
              <p className="section-description">
                View the latest submitted enquiries.
              </p>
            </div>
          </div>

          {enquiries.length === 0 ? (
            <div className="empty-state">
              <span>📋</span>
              <h3>No enquiries yet</h3>
              <p>Customer enquiries will appear here after submission.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email</th>
                    <th>Loan Amount</th>
                    <th>Employment</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {enquiries.map((item) => (
                    <tr key={item.id}>
                      <td>{item.fullName}</td>
                      <td>{item.email}</td>
                      <td>
                        ₹{Number(item.loanAmount).toLocaleString("en-IN")}
                      </td>
                      <td>{item.employmentType}</td>
                      <td>{item.date}</td>
                      <td>
                        <span className="status">{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer>© 2026 Mortgage Assistant. All rights reserved.</footer>
      {/* Floating AI Chatbot */}

      <div className="chat-widget">
        {!isChatOpen && (
          <button className="chat-toggle" onClick={() => setIsChatOpen(true)}>
            💬
          </button>
        )}

        {isChatOpen && (
          <div className="chat-window">
            <div className="chat-header">
              <div>
                <h3>Mortgage Assistant</h3>
                <span>● Online | AI Powered</span>
              </div>

              <button
                className="chat-close"
                onClick={() => setIsChatOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="chat-messages">
              {chatMessages.map((message, index) => (
                <div key={index} className={`message ${message.role}`}>
                  {message.text}
                </div>
              ))}

              {aiLoading && (
                <div className="message ai typing">Thinking...</div>
              )}

              {chatMessages.length === 1 && (
                <div className="suggested-questions">
                  <p>Try asking:</p>

                  {[
                    "What documents are required for a home loan?",
                    "How does loan eligibility work?",
                    "What is a down payment?",
                  ].map((item, index) => (
                    <button
                      key={index}
                      type="button"
                      disabled={aiLoading}
                      onClick={() => askAI(null, item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form className="chat-input" onSubmit={(e) => askAI(e)}>
              <input
                type="text"
                placeholder="Ask your question..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />

              <button type="submit" disabled={aiLoading || !question.trim()}>
                ➤
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
