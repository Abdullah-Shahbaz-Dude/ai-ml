import { privateGroupRequest } from "@/lib/focus/privateGroups";
export const runtime = "nodejs";
type Context = {params:Promise<{roomId:string}>};
export async function GET(request: Request,{params}:Context) { return privateGroupRequest(request,"get",(await params).roomId); }
export async function DELETE(request: Request,{params}:Context) { return privateGroupRequest(request,"close",(await params).roomId); }
