import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";

export default function SuccessCasesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">{children}</main>
      <Footer />
    </div>
  );
}
