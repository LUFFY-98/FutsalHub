"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";

// Shows one orange marker for each futsal
export default function VenueMap({ futsals, height = 400 }: any) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = L.map(box.current).setView([27.7, 85.33], 12); // Kathmandu
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    for (const f of futsals) {
      const link = document.createElement("a");
      link.href = "/futsals/" + f.id;
      link.textContent = f.name;
      L.circleMarker([Number(f.lat), Number(f.lng)], { radius: 10, color: "orange", fillOpacity: 0.8 })
        .addTo(map)
        .bindPopup(link);
    }
    if (futsals.length === 1) map.setView([Number(futsals[0].lat), Number(futsals[0].lng)], 14);

    return () => { map.remove(); };
  }, [futsals]);

  return <div ref={box} className="map" style={{ height }} />;
}
