import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [slots, setSlots] = useState({});
  const [tickets, setTickets] = useState([]);
  const [carNumber, setCarNumber] = useState('');
  const [exitCar, setExitCar] = useState('');
  const [billDetails, setBillDetails] = useState(null);

  const fetchData = async () => {
    const slotsRes = await axios.get('http://127.0.0.1:5000/slots');
    const ticketsRes = await axios.get('http://127.0.0.1:5000/tickets');
    setSlots(slotsRes.data);
    setTickets(ticketsRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEntry = async () => {
    if (!carNumber) return alert("Please enter car number");
    try {
      await axios.post('http://127.0.0.1:5000/enter', { car_number: carNumber });
      setCarNumber('');
      fetchData();
    } catch (error) {
      alert("Parking Full");
    }
  };

  const handleExit = async () => {
    if (!exitCar) return alert("Please enter car number to exit");
    try {
      const res = await axios.post('http://127.0.0.1:5000/exit', { car_number: exitCar });
      setBillDetails(res.data);
      setExitCar('');
      fetchData();
    } catch (error) {
      alert("Car not found");
    }
  };

  return (
    <div className="App">
      <h1>🚘 Smart Parking System</h1>

      <div>
        <input
          type="text"
          placeholder="Enter Car Number"
          value={carNumber}
          onChange={(e) => setCarNumber(e.target.value)}
        />
        <button onClick={handleEntry}>Enter</button>
      </div>

      <div>
        <input
          type="text"
          placeholder="Exit Car Number"
          value={exitCar}
          onChange={(e) => setExitCar(e.target.value)}
        />
        <button onClick={handleExit}>Exit</button>
      </div>

      {billDetails && (
        <div className="ticket">
          <h3>🧾 Bill Generated</h3>
          <p>Car No: {billDetails.car_number}</p>
          <p>Floor: {billDetails.floor}, Slot: {billDetails.slot}</p>
          <p>Entry: {billDetails.entry_time}</p>
          <p>Exit: {billDetails.exit_time}</p>
          <p>Duration: {billDetails.duration}</p>
          <p><strong>Bill: ₹{billDetails.bill}</strong></p>
        </div>
      )}

      <h2>🎟️ Active Tickets</h2>
      <ul>
        {tickets.map((ticket, index) => (
          <li key={index}>
            {ticket.car_number} - {ticket.floor}, Slot {ticket.slot} <br />
            Entry: {ticket.entry_time}
          </li>
        ))}
      </ul>

      {Object.entries(slots).map(([floor, slotList]) => (
        <div key={floor}>
          <h2>{floor}</h2>
          <div className="slots">
            {slotList.map((slot) => (
              <div key={slot.slot} className={`slot ${slot.occupied ? 'occupied' : 'free'}`}>
                {slot.occupied ? "Occupied" : "Empty"}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
