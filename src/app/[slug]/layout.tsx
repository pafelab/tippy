import "./donate.css";

export default function DonateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dp min-h-screen">
      {children}
    </div>
  );
}
