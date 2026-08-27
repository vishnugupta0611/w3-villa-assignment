import { useState, useEffect } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [user, setUser] = useState(null);
  const [nameInput, setNameInput] = useState('');
  
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [activeUsage, setActiveUsage] = useState(null);
  const [bill, setBill] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedUserId = sessionStorage.getItem('userId');
    const storedUserName = sessionStorage.getItem('userName');
    if (storedUserId && storedUserName) {
      setUser({ userId: storedUserId, name: storedUserName });
    }
    fetchServices();
  }, []);

  const fetchActiveUsage = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/usage/active/${userId}`);
      if (!res.ok) throw new Error('Failed to fetch active usage');
      const data = await res.json();
      if (data) {
        setActiveUsage({
          serviceId: data.serviceId,
          startTime: data.startTime
        });
        setSelectedServiceId(data.serviceId); // Auto-select if they are already active
      }
    } catch (err) {
      console.error('Error fetching active usage', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchActiveUsage(user.userId);
    }
  }, [user]);

  const fetchServices = async () => {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (!res.ok) throw new Error('Failed to fetch services');
      const data = await res.json();
      setServices(data);
    } catch (err) {
      console.error('Error fetching services', err);
    }
  };

  const handleIdentify = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nameInput })
      });
      if (!res.ok) throw new Error('Failed to create user');
      const newUser = await res.json();
      sessionStorage.setItem('userId', newUser.userId);
      sessionStorage.setItem('userName', newUser.name);
      setUser(newUser);
      setNameInput('');
    } catch (err) {
      console.error('Error creating user', err);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('userName');
    setUser(null);
    setActiveUsage(null);
    setBill(null);
    setError(null);
  };

  const startUsing = async (serviceId) => {
    setError(null);
    setBill(null);
    try {
      const res = await fetch(`${API_BASE}/usage/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.userId, serviceId: serviceId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start usage.');
      
      setActiveUsage({
        serviceId,
        startTime: data.startTime
      });
      fetchServices();
    } catch (err) {
      setError(err.message || 'Failed to start usage.');
    }
  };

  const checkout = async (serviceId) => {
    try {
      const res = await fetch(`${API_BASE}/usage/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.userId, serviceId: serviceId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to checkout.');
      
      setBill(data);
      setActiveUsage(null);
      setSelectedServiceId(null);
      fetchServices();
    } catch (err) {
      setError(err.message || 'Failed to checkout.');
    }
  };

  const selectedService = services.find(s => s.id === selectedServiceId);

  return (
    <div className="layout">
      {/* Left Side: Visuals & Branding */}
      <div className="left-panel">
        <div className="image-wrapper">
          <img src="/Gym_image.jpeg" alt="Facility" className="gym-image" />
        </div>
        <div className="branding">
          <h1>Premium Facility Access</h1>
          <p>
            Welcome! We offer a flexible pay-as-you-go system for our Gym, Parking, and Meeting Rooms. 
            No monthly subscriptions required. Pay only for the time you use.
          </p>
        </div>
      </div>

      {/* Right Side: Action Area */}
      <div className="right-panel">
        {user && (
          <div className="user-header">
            <span>Hey, <strong>{user.name}</strong></span>
          </div>
        )}

        {error && <div className="error-alert">{error}</div>}

        {!selectedService ? (
          <div className="services-selection">
            <h2 class="text">Select a Service</h2>
            <p className="instruction">Choose what you'd like to use today:</p>
            {services.length === 0 && <p>Loading services...</p>}
            <div className="service-cards-grid">
              {services.map(s => (
                <div key={s.id} className="service-card-select" onClick={() => setSelectedServiceId(s.id)}>
                  <h4>{s.name}</h4>
                  <p className={s.activeUsers >= s.capacity ? "full-text" : "avail-text"}>
                    {s.activeUsers >= s.capacity ? 'Full' : 'Available'} ({s.activeUsers}/{s.capacity})
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="service-details">
            {!activeUsage && <button className="back-btn" onClick={() => { setSelectedServiceId(null); setBill(null); setError(null); }}>← Back to Services</button>}
            
            <h2>{selectedService.name}</h2>
            <div className="stats-row">
              <div className="stat-box">
                <span className="label">Capacity</span>
                <span className="value">{selectedService.activeUsers} / {selectedService.capacity}</span>
              </div>
              <div className="stat-box">
                <span className="label">First Hour</span>
                <span className="value">₹{selectedService.firstHourRate}</span>
              </div>
              <div className="stat-box">
                <span className="label">After that</span>
                <span className="value">₹{selectedService.additionalHourRate}/hr</span>
              </div>
            </div>

            <div className="action-area">
              {!user ? (
                <div className="auth-box">
                  <p className="instruction">Ready? Enter your name below so we can keep track of your session time.</p>
                  <form onSubmit={handleIdentify} className="name-form">
                    <input 
                      type="text" 
                      value={nameInput} 
                      onChange={(e) => setNameInput(e.target.value)} 
                      placeholder="e.g. Rahul, Priya..."
                      autoFocus
                    />
                    <button type="submit" className="primary-btn">Proceed</button>
                  </form>
                </div>
              ) : (
                <div className="usage-box">
                  {activeUsage?.serviceId === selectedService.id ? (
                    <div className="active-state">
                      <div className="pulse-indicator"></div>
                      <p>Your session is active.</p>
                      <p className="time-text">Started at {new Date(activeUsage.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      <button onClick={() => checkout(selectedService.id)} className="checkout-btn">
                        Finish & Checkout
                      </button>
                    </div>
                  ) : (
                    <div className="idle-state">
                      <button 
                        onClick={() => startUsing(selectedService.id)}
                        disabled={selectedService.activeUsers >= selectedService.capacity}
                        className="start-btn"
                      >
                        {selectedService.activeUsers >= selectedService.capacity ? 'Service is Full' : 'Start Session'}
                      </button>
                      <p className="subtext">Click above when you are ready to begin.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {bill && (
          <div className="receipt-card">
            <h3>Session Receipt</h3>
            <div className="receipt-details">
              <div className="receipt-row"><span>User:</span> <span>{bill.userName}</span></div>
              <div className="receipt-row"><span>Time:</span> <span>{new Date(bill.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(bill.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span></div>
              <div className="receipt-row"><span>Duration:</span> <span>{bill.billableHours} hr(s)</span></div>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '10px', textAlign: 'center' }}>
              Note: You used the service for {bill.durationMinutes} min(s), but are billed for {bill.billableHours} hr(s) as per our rounding policy.
            </p>

            <div className="receipt-total">
              <span>Total Paid</span>
              <span>₹{bill.totalPrice}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
