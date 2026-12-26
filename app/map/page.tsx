"use client";
import { useEffect, useState } from "react";
import Map from "@/components/Map";
import { api } from "@/lib/helpers";

export default function MapPage() {
  const [futsals, setFutsals] = useState<any[]>([]);

  useEffect(() => {
    api("GET", "/api/futsals").then(setFutsals);
  }, []);

  return (
    <>
      <h1>Futsals on the map</h1>
      <Map futsals={futsals} height={550} />
    </>
  );
}
