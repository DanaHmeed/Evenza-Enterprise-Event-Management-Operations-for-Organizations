// app/(root)/events/EventsLoadingSkeleton.tsx
export default function EventsLoadingSkeleton() {
  return (
    <section
      style={{
        minHeight: "100vh",
        background: "#fafaf8",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div style={{ background: "#fff", borderBottom: "1px solid #eee" }}>
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "96px clamp(16px, 5vw, 48px) 48px",
          }}
        >
          <div
            className="flex items-center"
            style={{ gap: "12px", marginBottom: "24px" }}
          >
            <div
              className="animate-pulse"
              style={{ width: "32px", height: "2px", background: "#f0f0ec" }}
            />
            <div
              className="animate-pulse"
              style={{
                width: "60px",
                height: "10px",
                background: "#f0f0ec",
                borderRadius: "2px",
              }}
            />
          </div>
          <div
            className="animate-pulse"
            style={{
              height: "40px",
              width: "min(100%, 280px)",
              background: "#f0f0ec",
              borderRadius: "4px",
              marginBottom: "12px",
            }}
          />
          <div
            className="animate-pulse"
            style={{
              height: "16px",
              width: "min(100%, 360px)",
              background: "#f5f5f0",
              borderRadius: "3px",
            }}
          />
          {/* Search + category pills skeleton */}
          <div
            className="flex flex-col lg:flex-row lg:items-center"
            style={{ marginTop: "40px", gap: "20px" }}
          >
            <div
              className="animate-pulse"
              style={{
                height: "44px",
                width: "420px",
                maxWidth: "100%",
                background: "#f5f5f0",
                borderRadius: "4px",
                border: "1px solid #eee",
                flexShrink: 0,
              }}
            />
            <div className="flex items-center" style={{ gap: "6px" }}>
              {[48, 72, 60, 80, 56].map((w, i) => (
                <div
                  key={i}
                  className="animate-pulse"
                  style={{
                    height: "34px",
                    width: `${w}px`,
                    background: "#f0f0ec",
                    borderRadius: "3px",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "48px clamp(16px, 5vw, 48px) 96px",
        }}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
            gap: "48px 32px",
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <div
                className="animate-pulse"
                style={{
                  aspectRatio: "16 / 10",
                  background: "#efefe8",
                  borderRadius: "6px",
                  marginBottom: "16px",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div
                  className="animate-pulse"
                  style={{
                    height: "10px",
                    width: "80px",
                    background: "#efefe8",
                    borderRadius: "2px",
                  }}
                />
                <div
                  className="animate-pulse"
                  style={{
                    height: "14px",
                    width: "85%",
                    background: "#efefe8",
                    borderRadius: "2px",
                  }}
                />
                <div
                  className="animate-pulse"
                  style={{
                    height: "10px",
                    width: "60%",
                    background: "#f5f5f0",
                    borderRadius: "2px",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}