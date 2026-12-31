import { privateGroupRequest } from "@/lib/focus/privateGroups";
export const runtime = "nodejs";
export async function POST(request: Request) { return privateGroupRequest(request,"create"); }
