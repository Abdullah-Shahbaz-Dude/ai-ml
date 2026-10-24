import { redirect } from "next/navigation";

export default function NinthClassPage() {
  redirect("/academy?grade=9th");
}
