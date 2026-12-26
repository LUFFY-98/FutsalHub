"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Map from "@/components/Map";
import { api, getDate, showHour } from "@/lib/helpers";

export default function Home() {
  const [futsals, setFutsals] = useState<any[]>([]);
  const [upcoming, setUpcoming] = useState<any[]>([]);

  useEffect(() => {
    api("GET", "/api/futsals").then(setFutsals);
    api("GET", "/api/me").then(async (user) => {
      if (user?.role !== "player") return;
      const bookings = await api("GET", "/api/bookings");
      setUpcoming(bookings.filter((b: any) => b.play_date >= getDate()));
    });
  }, []);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <section className="space-y-3 md:col-span-2">
        <h1>Available futsals</h1>
        {futsals.length === 0 && <p>No futsals are listed yet.</p>}
        {futsals.map((f) => (
          <Link key={f.id} href={"/futsals/" + f.id} className="card hover:border-orange-500">
            <b>{f.name}</b>
            <p className="muted">{f.address}</p>
            <p>Weekday Rs. {f.weekday_price} | Weekend Rs. {f.weekend_price}</p>
          </Link>
        ))}
      </section>

      <aside className="space-y-6">
        <div className="card">
          <h2>Upcoming bookings</h2>
          {upcoming.length === 0 && <p className="muted">No upcoming bookings.</p>}
          {upcoming.map((b) => (
            <p key={b.id}>{b.futsal}: {b.play_date}, {showHour(b.start_hour)}</p>
          ))}
        </div>
        <Link href="/map" className="block" aria-label="Open the full map">
          <div className="pointer-events-none"><Map futsals={futsals} height={220} /></div>
        </Link>
      </aside>
    </div>
  );
}
