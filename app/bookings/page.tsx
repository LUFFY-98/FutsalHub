"use client";
import { useEffect, useState } from "react";
import { api, getDate, showHour } from "@/lib/helpers";

export default function MyBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const result = await api("GET", "/api/bookings");
    if (result.error) setMessage(result.error);
    else setBookings(result);
  }

  useEffect(() => { load(); }, []);

  async function cancel(id: number) {
    if (!confirm("Cancel this booking?")) return;
    const result = await api("DELETE", "/api/bookings?id=" + id);
    setMessage(result.error || "Booking cancelled.");
    load();
  }

  const upcoming = bookings.filter((b) => b.play_date >= getDate());
  const past = bookings.filter((b) => b.play_date < getDate());

  return (
    <>
      <h1>My bookings</h1>
      {message && <p className="message">{message}</p>}

      <section>
        <h2>Upcoming</h2>
        {upcoming.length === 0 && <p className="muted">No upcoming bookings.</p>}
        {upcoming.map((b) => (
          <div key={b.id} className="card mb-3 flex items-center justify-between">
            <span>{b.futsal}: {b.play_date}, {showHour(b.start_hour)}, Rs. {b.price}</span>
            <button className="btn-red" onClick={() => cancel(b.id)}>Cancel booking</button>
          </div>
        ))}
      </section>

      <section>
        <h2>Past</h2>
        {past.length === 0 && <p className="muted">No past bookings.</p>}
        {past.map((b) => (
          <p key={b.id} className="card mb-3">{b.futsal}: {b.play_date}, {showHour(b.start_hour)}, Rs. {b.price}</p>
        ))}
      </section>
    </>
  );
}
