"use client";
import { useEffect, useState } from "react";
import Map from "@/components/Map";
import { api, days, showHour } from "@/lib/helpers";

export default function Owner() {
  const [futsal, setFutsal] = useState<any>(null);  // values in the edit form
  const [prices, setPrices] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [mapFutsals, setMapFutsals] = useState<any[]>([]); // saved location
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const result = await api("GET", "/api/futsals?mine=1");
    if (result.error) return setMessage(result.error);
    setFutsal(result.futsal);
    setMapFutsals([result.futsal]);
    setPrices(result.prices);
    setBookings(await api("GET", "/api/bookings"));
  }

  useEffect(() => { load(); }, []);

  async function save(e: any) {
    e.preventDefault();
    const result = await api("PUT", "/api/futsals/" + futsal.id, { ...futsal, prices });
    setMessage(result.error || "Saved.");
    if (!result.error) load();
  }

  async function deleteAccount() {
    if (!confirm("Delete your account, futsal and all its bookings?")) return;
    const result = await api("DELETE", "/api/account", { password });
    if (result.error) setMessage(result.error);
    else window.location.href = "/";
  }

  if (!futsal) return <p>{message || "Loading..."}</p>;

  const total = bookings.reduce((sum, b) => sum + b.price, 0);

  return (
    <>
      <h1>{futsal.name}</h1>
      {message && <p className="message">{message}</p>}

      <form onSubmit={save} className="card space-y-3">
        <h2>Prices and location</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {prices.map((p) => (
            <label key={p.dow}>
              {days[p.dow]}
              <input type="number" value={p.price}
                onChange={(e) => setPrices(prices.map((x) => (x.dow === p.dow ? { ...x, price: e.target.value } : x)))} />
            </label>
          ))}
        </div>
        <label className="block">Address
          <input value={futsal.address || ""} onChange={(e) => setFutsal({ ...futsal, address: e.target.value })} />
        </label>
        <label className="block">Latitude
          <input value={futsal.lat} onChange={(e) => setFutsal({ ...futsal, lat: e.target.value })} />
        </label>
        <label className="block">Longitude
          <input value={futsal.lng} onChange={(e) => setFutsal({ ...futsal, lng: e.target.value })} />
        </label>
        <button className="btn">Save changes</button>
      </form>

      <Map futsals={mapFutsals} height={250} />

      <section className="card">
        <h2>Booking history</h2>
        <p>{bookings.length} bookings, total earned <b>Rs. {total}</b></p>
        <table>
          <thead><tr><th>Player</th><th>Date</th><th>Time</th><th>Price</th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}><td>{b.player}</td><td>{b.play_date}</td><td>{showHour(b.start_hour)}</td><td>Rs. {b.price}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card space-y-3">
        <h2>Delete account</h2>
        <input type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn-red" onClick={deleteAccount}>Delete my account</button>
      </section>
    </>
  );
}
