"use client";
import dynamic from "next/dynamic";

// Leaflet works only in the browser, so the map is not rendered on the server
export default dynamic(() => import("./VenueMap"), { ssr: false });
