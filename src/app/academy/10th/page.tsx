import { redirect } from "next/navigation";

export default function TenthClassPage() {
  redirect("/academy?grade=10th");
}
