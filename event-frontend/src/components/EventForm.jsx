
import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API_URL = "http://localhost:3000/api/events";

function EventForm() {

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    venueID: "",
    date: "",
    startTime: "",
    status: "upcoming",
  });

  const [image, setImage] = useState(null);
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fileRef = useRef(null);

  // ==================================
  // READ: GET ALL EVENTS
  // ==================================

  const fetchEvents = async () => {
    try {
      const response = await axios.get(API_URL);

      console.log("FULL RESPONSE:", response.data);

      // Backend response wrapper
      const result = response.data.respone;

      console.log("EVENT DATA:", result.data);

      // Get events array
      const list = result.data.events;

      setEvents(Array.isArray(list) ? list : []);

      console.log("EVENT LIST:", list);

    } catch (error) {
      console.log(
        "GET ERROR:",
        error.response?.data || error.message
      );

      setMessage("Cannot load events");
    }
  };

  // Load events when page opens
    useEffect(() => {
      let ignore = false;

      const loadEvents = async () => {
          try {
              const response = await axios.get(API_URL);

              const result = response.data.respone;
              const list = result.data.events;

              if (!ignore) {
                  setEvents(Array.isArray(list) ? list : []);
              }

          } catch (error) {
              console.log(
                  "GET ERROR:",
                  error.response?.data || error.message
              );

              if (!ignore) {
                  setMessage("Cannot load events");
              }
          }
      };

      loadEvents();

      return () => {
          ignore = true;
      };
    }, []);

  // ==================================
  // HANDLE INPUT CHANGE
  // ==================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ==================================
  // RESET FORM
  // ==================================

  const resetForm = () => {

    setFormData({
      name: "",
      venueID: "",
      date: "",
      startTime: "",
      status: "upcoming",
    });

    setImage(null);
    setEditingId(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  // ==================================
  // CREATE AND UPDATE EVENT
  // ==================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (image) {
        data.append("image", image);
      }

      let response;

      if (editingId) {

        // UPDATE EVENT
        response = await axios.put(
          `${API_URL}/${editingId}`,
          data
        );

        setMessage(
          response.data.respone?.message ||
          response.data.message ||
          "Event updated successfully!"
        );

      } else {

        // CREATE EVENT
        response = await axios.post(
          API_URL,
          data
        );

        setMessage(
          response.data.respone?.message ||
          response.data.message ||
          "Event created successfully!"
        );
      }

      resetForm();

      // Refresh event list
      await fetchEvents();

    } catch (error) {

      console.log("STATUS:", error.response?.status);
      console.log("ERROR DATA:", error.response?.data);
      console.log("ERROR MESSAGE:", error.message);

      setMessage(
        error.response?.data?.respone?.message ||
        error.response?.data?.message ||
        error.message
      );

    } finally {
      setLoading(false);
    }
  };

  // ==================================
  // EDIT EVENT
  // ==================================

  const handleEdit = (event) => {

    setEditingId(event.id);

    setFormData({
      name: event.name || "",
      venueID: event.venue_id || event.venueID || "",
      date: event.date
        ? String(event.date).slice(0, 10)
        : "",
      startTime: event.start_time || event.startTime || "",
      status: event.status || "upcoming",
    });

    setImage(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==================================
  // DELETE EVENT
  // ==================================

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {

      const response = await axios.delete(
        `${API_URL}/${id}`
      );

      setMessage(
        response.data.respone?.message ||
        response.data.message ||
        "Event deleted successfully!"
      );

      if (editingId === id) {
        resetForm();
      }

      // Refresh event list
      await fetchEvents();

    } catch (error) {

      console.log(
        "DELETE ERROR:",
        error.response?.data || error.message
      );

      setMessage(
        error.response?.data?.respone?.message ||
        error.response?.data?.message ||
        error.message
      );
    }
  };

  // ==================================
  // FRONTEND UI
  // ==================================

  return (

    <div className="container mt-4 mb-5">

      {/* ==============================
          CREATE / UPDATE FORM
      ============================== */}

      <div className="card shadow mb-4">

        <div className="card-header bg-primary text-white">

          <h4 className="mb-0">
            {editingId
              ? "Update Event"
              : "Create New Event"}
          </h4>

        </div>

        <div className="card-body">

          {message && (
            <div className="alert alert-info">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Event Name */}

            <div className="mb-3">

              <label className="form-label">
                Event Name
              </label>

              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="Enter event name"
                value={formData.name}
                onChange={handleChange}
                required
              />

            </div>

            {/* Venue ID */}

            <div className="mb-3">

              <label className="form-label">
                Venue ID
              </label>

              <input
                type="text"
                name="venueID"
                className="form-control"
                placeholder="Enter existing Venue UUID"
                value={formData.venueID}
                onChange={handleChange}
                required
              />

            </div>

            {/* Date and Time */}

            <div className="row">

              <div className="col-md-6 mb-3">

                <label className="form-label">
                  Event Date
                </label>

                <input
                  type="date"
                  name="date"
                  className="form-control"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="col-md-6 mb-3">

                <label className="form-label">
                  Start Time
                </label>

                <input
                  type="time"
                  name="startTime"
                  className="form-control"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

            {/* Status */}

            <div className="mb-3">

              <label className="form-label">
                Status
              </label>

              <select
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >

                <option value="upcoming">
                  Upcoming
                </option>

                <option value="ongoing">
                  Ongoing
                </option>

                <option value="completed">
                  Completed
                </option>

                <option value="cancelled">
                  Cancelled
                </option>

              </select>

            </div>

            {/* Event Image */}

            <div className="mb-3">

              <label className="form-label">
                Event Image
              </label>

              <input
                ref={fileRef}
                type="file"
                className="form-control"
                accept="image/*"
                onChange={(e) => {

                  const file = e.target.files[0];

                  if (
                    file &&
                    file.size > 5 * 1024 * 1024
                  ) {

                    setMessage(
                      "Image must be smaller than 5MB"
                    );

                    e.target.value = "";
                    setImage(null);

                    return;
                  }

                  setImage(file || null);
                  setMessage("");

                }}
              />

              <small className="text-muted">
                Maximum image size: 5MB
              </small>

            </div>

            {/* Buttons */}

            <button
              type="submit"
              className="btn btn-primary me-2"
              disabled={loading}
            >

              {loading
                ? "Please wait..."
                : editingId
                ? "Update Event"
                : "Create Event"}

            </button>

            {editingId && (

              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>

            )}

          </form>

        </div>

      </div>

      {/* ==============================
          EVENT LIST
      ============================== */}

      <div className="card shadow">

        <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">

          <h4 className="mb-0">
            Event List
          </h4>

          <span className="badge bg-primary">
            Total: {events.length}
          </span>

        </div>

        <div className="card-body">

          <div className="table-responsive">

            <table className="table table-bordered table-hover align-middle">

              <thead className="table-light">

                <tr>
                  <th>No.</th>
                  <th>Event Name</th>
                  <th>Venue ID</th>
                  <th>Date</th>
                  <th>Start Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {events.length > 0 ? (

                  events.map((event, index) => (

                    <tr key={event.id}>

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        {event.name}
                      </td>

                      <td>
                        <small>
                          {event.venue_id || event.venueID}
                        </small>
                      </td>

                      <td>
                        {event.date
                          ? String(event.date).slice(0, 10)
                          : ""}
                      </td>

                      <td>
                        {event.start_time || event.startTime}
                      </td>

                      <td>

                        <span
                          className={`badge ${
                            event.status === "completed"
                              ? "bg-success"
                              : event.status === "cancelled"
                              ? "bg-danger"
                              : event.status === "ongoing"
                              ? "bg-warning text-dark"
                              : "bg-info text-dark"
                          }`}
                        >
                          {event.status}
                        </span>

                      </td>

                      <td>

                        <button
                          type="button"
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(event)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(event.id)}
                        >
                          Delete
                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>

                    <td
                      colSpan="7"
                      className="text-center text-muted py-4"
                    >
                      No events found
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </div>

      </div>

    </div>

  );

}

export default EventForm;
