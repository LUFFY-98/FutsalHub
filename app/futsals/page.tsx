"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/helpers";

export default function Futsals() {
  const [futsals, setFutsals] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api("GET", "/api/futsals").then(setFutsals);
  }, []);

  const found = futsals.filter((f) =>
    (f.name + " " + f.address).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <h1>Futsals</h1>
      <input placeholder="Search by name or address" value={search} onChange={(e) => setSearch(e.target.value)} />
      {found.length === 0 && <p>No futsals match.</p>}
      <div className="grid gap-4 md:grid-cols-3">
        {found.map((f) => (
          <Link key={f.id} href={"/futsals/" + f.id} className="card hover:border-orange-500">
            <b>{f.name}</b>
            <p className="muted">{f.address}</p>
            <p>Weekday Rs. {f.weekday_price}</p>
            <p>Weekend Rs. {f.weekend_price}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
