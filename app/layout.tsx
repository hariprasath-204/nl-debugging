import type { Metadata } from "next";
import { Suspense } from "react";
import "@/styles/globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageNavigationLoader } from "@/components/page-navigation-loader";
import { PopupProvider } from "@/components/ui/modal-popup";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name} | National Level Coding Championship`,
  description: `${siteConfig.name} - Online Coding Competition organized by Department of Computer Applications, Ayya Nadar Janaki Ammal College, Sivakasi.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#06070a] text-slate-100 flex flex-col antialiased selection:bg-[#c5a059] selection:text-[#06070a]">
        <PopupProvider>
          <Suspense fallback={null}>
            <PageNavigationLoader />
          </Suspense>
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </PopupProvider>
      </body>
    </html>
  );
}
