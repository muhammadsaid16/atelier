import { ImageResponse } from "next/og";

export const alt = "atelier.os booking and client management workspace";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          padding: "54px 64px 42px",
          backgroundColor: "#f4f7f5",
          color: "#17251d",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ position: "absolute", top: -240, right: -80, width: 520, height: 520, borderRadius: 260, backgroundColor: "#e4f5ed" }} />
        <div style={{ position: "absolute", bottom: -300, left: 310, width: 480, height: 480, borderRadius: 240, backgroundColor: "#edf5ef" }} />

        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: "#79d7b1" }}>
            <div style={{ position: "relative", display: "flex", width: 23, height: 23, alignItems: "center", justifyContent: "center", border: "5px solid #102017", borderRadius: 12 }}>
              <div style={{ position: "absolute", right: -5, bottom: -5, width: 7, height: 12, backgroundColor: "#102017" }} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 25, fontWeight: 700, letterSpacing: -1.2 }}>
            <span>atelier</span><span style={{ color: "#36a77f" }}>.os</span>
          </div>
          <div style={{ marginLeft: 12, padding: "7px 12px", border: "1px solid #c8d6cd", borderRadius: 18, color: "#52685a", fontSize: 11, fontWeight: 600, letterSpacing: 1.1 }}>LOCAL-FIRST BUSINESS SOFTWARE</div>
        </div>

        <div style={{ position: "relative", display: "flex", flex: 1, alignItems: "center", gap: 48 }}>
          <div style={{ display: "flex", flex: 1, flexDirection: "column", maxWidth: 590 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 19, color: "#278b68", fontSize: 13, fontWeight: 700, letterSpacing: 2.1 }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#42c99c" }} /> BOOKINGS AND CLIENTS
            </div>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 59, fontWeight: 700, lineHeight: 1.03, letterSpacing: -3.4 }}>
              <span>Run your business</span>
              <span>from one clear</span>
              <span style={{ color: "#49bd91" }}>workspace.</span>
            </div>
            <div style={{ maxWidth: 520, marginTop: 20, color: "#52685a", fontSize: 19, lineHeight: 1.45 }}>
              Manage appointments, client records, services, and working hours in one place.
            </div>
            <div style={{ display: "flex", gap: 9, marginTop: 24 }}>
              {["Schedule", "Client records", "Services"].map((item) => (
                <div key={item} style={{ padding: "8px 12px", border: "1px solid #d8e3dc", borderRadius: 16, backgroundColor: "rgba(255,255,255,.72)", color: "#344a3c", fontSize: 12, fontWeight: 600 }}>{item}</div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", width: 390, flexDirection: "column", padding: 23, border: "1px solid #d7e2db", borderRadius: 25, backgroundColor: "rgba(255,255,255,.94)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ color: "#708176", fontSize: 10, fontWeight: 700, letterSpacing: 1.5 }}>SCHEDULE</span>
                <span style={{ marginTop: 4, fontSize: 19, fontWeight: 700, letterSpacing: -0.5 }}>Today</span>
              </div>
              <div style={{ padding: "7px 10px", borderRadius: 14, backgroundColor: "#e8f5ee", color: "#287e5c", fontSize: 11, fontWeight: 700 }}>3 bookings</div>
            </div>
            {[{ time: "09:00", title: "Consultation", caption: "45 minutes", color: "#79d7b1" }, { time: "11:30", title: "Follow-up", caption: "30 minutes", color: "#86b9e8" }, { time: "14:00", title: "Project review", caption: "60 minutes", color: "#c2a1df" }].map((booking) => (
              <div key={booking.time} style={{ display: "flex", alignItems: "center", minHeight: 67, gap: 11, borderTop: "1px solid #e6ede8" }}>
                <span style={{ width: 43, color: "#718276", fontSize: 12, fontWeight: 600 }}>{booking.time}</span>
                <div style={{ width: 4, height: 34, borderRadius: 4, backgroundColor: booking.color }} />
                <div style={{ display: "flex", flex: 1, flexDirection: "column" }}>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>{booking.title}</span>
                  <span style={{ marginTop: 3, color: "#708176", fontSize: 11 }}>{booking.caption}</span>
                </div>
                <div style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: "#42bd8e" }} />
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 13, paddingTop: 13, borderTop: "1px solid #e6ede8", color: "#708176", fontSize: 11 }}>
              <span>Stored on your device</span><span style={{ color: "#287e5c", fontWeight: 700 }}>PRIVATE</span>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", paddingTop: 16, borderTop: "1px solid #dbe5de", color: "#687a6e", fontSize: 11 }}>
          <span>atelier.os</span><span>Booking and client management for service businesses</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
