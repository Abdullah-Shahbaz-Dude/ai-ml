import { privateGroupRequest } from "@/lib/focus/privateGroups";
export const runtime = "nodejs";
type Context = {params:Promise<{roomId:string}>};
export async function POST(request: Request,{params}:Context) { return privateGroupRequest(request,"rotate",(await params).roomId); }
export async function DELETE(request: Request,{params}:Context) { return privateGroupRequest(request,"revoke",(await params).roomId); }
