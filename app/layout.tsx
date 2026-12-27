import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { BottomBar } from "../components/BottomBar";
import { TrainingProvider } from "../components/TrainingProvider";
import { APP_NAME } from "../lib/app";
import "./globals.css";

export const metadata: Metadata = { title: APP_NAME };
export const viewport: Viewport = { themeColor: "#000000", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto min-h-dvh max-w-[430px] sm:border-x sm:border-line">
          <TrainingProvider>
            {children}
            <BottomBar />
          </TrainingProvider>
        </div>
      </body>
    </html>
  );
}
