
import { useState, useEffect } from "react";
import "./App.css";

function getToday() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

function getMinimumTime() {
  const now = new Date();

  // Appointment must be at least 1 hour later
  now.setHours(now.getHours() + 1);

  return now.getHours() * 60 + now.getMinutes();
}

// Convert 24-hour time to AM/PM
function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;

  return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}

// Generate time slots in 15-minute intervals
function getTimeOptions(date) {
  const options = [];
  const today = getToday();

  let minimumMinutes = 0;

  if (date === today) {
    minimumMinutes = getMinimumTime();
  }

  for (let minutes = 0; minutes < 1440; minutes += 15) {
    if (minutes < minimumMinutes) {
      continue;
    }

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    const value =
      String(hours).padStart(2, "0") +
      ":" +
      String(mins).padStart(2, "0");

    options.push({
      value,
      label: formatTime(value),
    });
  }

  return options;
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date + "T00:00:00").toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

// Appointment Form
function AppointmentForm({
  onAdd,
  onUpdate,
  editingAppointment,
  onCancelEdit,
}) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("Confirmed");
  const [error, setError] = useState("");

  const today = getToday();
  const timeOptions = getTimeOptions(date);

  useEffect(() => {
    if (editingAppointment) {
      setName(editingAppointment.name);
      setDate(editingAppointment.date);
      setTime(editingAppointment.time);
      setReason(editingAppointment.reason);
      setStatus(editingAppointment.status);
    } else {
      setName("");
      setDate("");
      setTime("");
      setReason("");
      setStatus("Confirmed");
    }

    setError("");
  }, [editingAppointment]);

  function handleSubmit(event) {
    event.preventDefault();

    const currentDate = getToday();
    const currentMinimumTime = getMinimumTime();

    if (date < currentDate) {
      setError("Please select today or a future date.");
      return;
    }

    if (date === currentDate) {
      const [hours, minutes] = time.split(":").map(Number);
      const selectedMinutes = hours * 60 + minutes;

      if (selectedMinutes < currentMinimumTime) {
        setError(
          "Please select a time at least 1 hour from now."
        );
        return;
      }
    }

    const appointmentData = {
      name: name.trim(),
      date,
      time,
      reason: reason.trim(),
      status,
    };

    if (editingAppointment) {
      onUpdate({
        ...editingAppointment,
        ...appointmentData,
      });
    } else {
      onAdd(appointmentData);
    }

    setName("");
    setDate("");
    setTime("");
    setReason("");
    setStatus("Confirmed");
    setError("");
  }

  return (
    <section className="form-panel">
      <div className="section-heading">
        <div className="heading-icon">✚</div>

        <div>
          <h2>
            {editingAppointment
              ? "Edit Appointment"
              : "New Appointment"}
          </h2>

          <p>Enter patient appointment details</p>
        </div>
      </div>

      <form className="appointment-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="patientName">Patient Name</label>

          <input
            id="patientName"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter patient name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="appointmentDate">Date</label>

          <input
            id="appointmentDate"
            type="date"
            min={today}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setTime("");
              setError("");
            }}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="appointmentTime">
            Appointment Time
          </label>

          <select
            id="appointmentTime"
            value={time}
            onChange={(event) => {
              setTime(event.target.value);
              setError("");
            }}
            required
            disabled={!date}
          >
            <option value="">
              {date ? "Select time" : "Select date first"}
            </option>

            {timeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {date === today && (
            <small className="input-hint">
              Available times start at least 1 hour from now.
            </small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="appointmentReason">
            Reason for Visit
          </label>

          <textarea
            id="appointmentReason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Enter reason for appointment"
            rows="3"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="appointmentStatus">Status</label>

          <select
            id="appointmentStatus"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="Confirmed">Confirmed</option>
            <option value="Pending">Pending</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {error && (
          <div className="error-message" role="alert">
            ⚠ {error}
          </div>
        )}

        <button type="submit" className="primary-button">
          {editingAppointment
            ? "Update Appointment"
            : "＋ Add Appointment"}
        </button>

        {editingAppointment && (
          <button
            type="button"
            className="secondary-button"
            onClick={onCancelEdit}
          >
            Cancel Editing
          </button>
        )}
      </form>
    </section>
  );
}

// Appointment Card
function AppointmentCard({ appointment, onEdit, onCancel }) {
  const isCancelled = appointment.status === "Cancelled";

  return (
    <article className="appointment-card">
      <div className="appointment-top">
        <div className="patient-avatar">
          {appointment.name.charAt(0).toUpperCase()}
        </div>

        <div className="patient-info">
          <h3>{appointment.name}</h3>
          <small>
            Appointment #{appointment.id.slice(0, 6)}
          </small>
        </div>

        <span
          className={`status-badge status-${appointment.status.toLowerCase()}`}
        >
          {appointment.status}
        </span>
      </div>

      <div className="appointment-details">
        <p>📅 {formatDate(appointment.date)}</p>
        <p>🕒 {formatTime(appointment.time)}</p>
      </div>

      <div className="reason-box">
        <small>Reason for visit</small>
        <p>{appointment.reason}</p>
      </div>

      <div className="card-actions">
        <button
          className="edit-button"
          onClick={() => onEdit(appointment)}
        >
          ✎ Edit
        </button>

        {!isCancelled && (
          <button
            className="cancel-button"
            onClick={() => onCancel(appointment.id)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}

// Appointment List with Filters
function AppointmentList({
  appointments,
  onEdit,
  onCancel,
}) {
  const [filter, setFilter] = useState("All");

  const filters = [
    "All",
    "Confirmed",
    "Pending",
    "Cancelled",
  ];

  const filteredAppointments =
    filter === "All"
      ? appointments
      : appointments.filter(
          (appointment) => appointment.status === filter
        );

  return (
    <section className="list-panel">
      <div className="list-heading">
        <div>
          <h2>Appointments</h2>
          <p>Manage patient visits</p>
        </div>

        <span className="total-badge">
          {appointments.length} Total
        </span>
      </div>

      <div className="filter-tabs">
        {filters.map((item) => (
          <button
            key={item}
            className={filter === item ? "active-filter" : ""}
            onClick={() => setFilter(item)}
          >
            {item}
            <span>
              {item === "All"
                ? appointments.length
                : appointments.filter(
                    (appointment) => appointment.status === item
                  ).length}
            </span>
          </button>
        ))}
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <h3>No {filter.toLowerCase()} appointments</h3>
          <p>Appointments will appear here.</p>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onEdit={onEdit}
              onCancel={onCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// Main App
function App() {
  const [appointments, setAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem("appointments");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [editingAppointment, setEditingAppointment] =
    useState(null);

  useEffect(() => {
    localStorage.setItem(
      "appointments",
      JSON.stringify(appointments)
    );
  }, [appointments]);

  function addAppointment(appointment) {
    setAppointments((previous) => [
      ...previous,
      {
        ...appointment,
        id: crypto.randomUUID(),
      },
    ]);
  }

  function updateAppointment(updatedAppointment) {
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === updatedAppointment.id
          ? updatedAppointment
          : appointment
      )
    );

    setEditingAppointment(null);
  }

  function cancelAppointment(id) {
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === id
          ? { ...appointment, status: "Cancelled" }
          : appointment
      )
    );
  }

  return (
    <div className="app">
      <header className="main-header">
        <div className="header-content">
          <div className="brand">
            <span className="brand-icon">✚</span>
            <span>CarePoint</span>
          </div>

          <div className="header-text">
            <h1>Appointment Management</h1>
            <p>Simple and organized patient scheduling</p>
          </div>

          <div className="header-date">
            <small>Today</small>
            <strong>
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </strong>
          </div>
        </div>
      </header>

      <main className="main-container">
        <AppointmentForm
          onAdd={addAppointment}
          onUpdate={updateAppointment}
          editingAppointment={editingAppointment}
          onCancelEdit={() => setEditingAppointment(null)}
        />

        <AppointmentList
          appointments={appointments}
          onEdit={setEditingAppointment}
          onCancel={cancelAppointment}
        />
      </main>

      <footer className="app-footer">
        CarePoint • Appointment Management System
      </footer>
    </div>
  );
}

export default App;
