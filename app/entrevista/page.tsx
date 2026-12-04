import type { Metadata } from "next";
import { InterviewSession } from "@/components/interview-session";

export const metadata: Metadata = {
  title: "Entrevista simulada · Ponte",
};

export default function InterviewPage() {
  return <InterviewSession />;
}
