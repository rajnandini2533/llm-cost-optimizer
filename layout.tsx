import type { ReactNode } from "react";

export const metadata = { title: "LLM Cost Optimizer" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 480, margin: "0 auto", padding: 16 }}>
        {children}
      </body>
    </html>
  );
}
