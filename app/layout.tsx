import "./globals.css";
import Nav from "@/components/Nav";

export const metadata = { title: "FutsalHub" };

export default function Layout({ children }: any) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}
