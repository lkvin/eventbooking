import EventForm from "./components/EventForm";

function App() {
  return (
    <>
      <nav className="navbar navbar-dark bg-dark">
        <div className="container">
          <span className="navbar-brand">
            Event Booking System
          </span>
        </div>
      </nav>

      <EventForm />
    </>
  );
}

export default App;