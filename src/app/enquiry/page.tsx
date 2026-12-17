import type { Metadata } from "next";
import EnquiryList from "@/components/EnquiryList";

export const metadata: Metadata = { title: "Your enquiry", robots: { index: false } };

export default function EnquiryPage() {
  return (
    <div className="wrap section">
      <h1>Your enquiry</h1>
      <EnquiryList />
    </div>
  );
}
