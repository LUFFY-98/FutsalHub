"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/helpers";

export default function Nav() {
  const path = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    api("GET", "/api/me").then(setUser);
  }, [path]);

  async function logout() {
    await api("POST", "/api/auth", { action: "logout" });
    window.location.href = "/";
  }

  const link = (href: string, text: string) => (
    <Link href={href} className={path === href ? "text-orange-400 underline" : ""}>{text}</Link>
  );

  return (
    <nav className="flex flex-wrap items-center gap-5 border-b border-neutral-800 p-4">
      <b className="text-xl text-orange-500">FutsalHub</b>
      {link("/", "Home")}
      {link("/futsals", "Futsals")}
      {link("/map", "Map")}
      {user?.role === "player" && link("/bookings", "My bookings")}
      {user?.role === "owner" && link("/owner", "My futsal")}
      <span className="ml-auto">{user?.name}</span>
      {user ? <button className="btn" onClick={logout}>Log out</button> : link("/login", "Log in")}
    </nav>
  );
}
