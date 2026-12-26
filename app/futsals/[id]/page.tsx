"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, dayOfWeek, days, getDate, showHour } from "@/lib/helpers";

const hours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const nextSevenDays = [0, 1, 2, 3, 4, 5, 6];

export default function FutsalPage() {
  const { id } = useParams();
  const [date, setDate] = useState(getDate());
  const [data, setData] = useState<any>(null); // futsal, prices, booked
  const [user, setUser] = useState<any>(null);
  const [message, setMessage] = useState("");

  async function loadSlots() {
    setData(await api("GET", `/api/futsals/${id}?date=${date}`));
  }

  useEffect(() => { loadSlots(); }, [date]);
  useEffect(() => { api("GET", "/api/me").then(setUser); }, []);

  async function book(hour: number) {
    if (!confirm("Book " + showHour(hour) + " on " + date + "?")) return;
    const result = await api("POST", "/api/bookings", { futsalId: id, date, hour });
    setMessage(result.error || "Slot booked.");
    loadSlots();
  }

  async function cancel(bookingId: number) {
    if (!confirm("Cancel this booking?")) return;
    const result = await api("DELETE", "/api/bookings?id=" + bookingId);
    setMessage(result.error || "Booking cancelled.");
    loadSlots();
  }

  if (!data) return <p>Loading...</p>;
  if (data.error) return <p>{data.error}. <Link href="/" className="underline">Back to home</Link></p>;

  const price = data.prices.find((p: any) => p.dow === dayOfWeek(date))?.price;

  return (
    <>
      <h1>{data.futsal.name}</h1>
      <p className="muted">{data.futsal.address}</p>

      <div className="flex flex-wrap gap-2">
        {nextSevenDays.map((n) => {
          const d = getDate(n);
          return (
            <button key={d} className={d === date ? "btn" : "card cursor-pointer"} onClick={() => { setDate(d); setMessage(""); }}>
              {days[dayOfWeek(d)].slice(0, 3)} {d.slice(5)}
            </button>
          );
        })}
      </div>

      <p>Price on {days[dayOfWeek(date)]}: <b>Rs. {price}</b> per hour</p>
      {message && <p className="message">{message}</p>}

      <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
        {hours.map((hour) => {
          const booking = data.booked.find((b: any) => b.start_hour === hour);
          if (!booking)
            return <button key={hour} className="free" onClick={() => book(hour)}>{showHour(hour)}<br />Available</button>;
          if (booking.user_id === user?.id)
            return <button key={hour} className="booked cursor-pointer" onClick={() => cancel(booking.id)}>{showHour(hour)}<br />Yours (cancel)</button>;
          return <button key={hour} className="booked" disabled>{showHour(hour)}<br />Booked</button>;
        })}
      </div>
    </>
  );
}
