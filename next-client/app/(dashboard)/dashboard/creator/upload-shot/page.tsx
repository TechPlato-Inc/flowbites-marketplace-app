import type { Metadata } from "next";
import { UploadShotForm } from "@/modules/ui-shorts/components/UploadShotForm";

export const metadata: Metadata = {
  title: "Upload UI Shot — Flowbites",
  description: "Share your design work with the Flowbites community.",
  robots: { index: false, follow: false },
};

export default function UploadShotPage() {
  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <UploadShotForm />
    </div>
  );
}
