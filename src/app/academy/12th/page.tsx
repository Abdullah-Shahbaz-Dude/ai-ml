import { redirect } from "next/navigation";

export default function TwelfthClassPage() {
  redirect("/academy?grade=12th");
}
