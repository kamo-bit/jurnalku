import type { NextRequest } from "next/server";
import { bookResponse } from "@/lib/book-response";
import { getBookPage } from "@/lib/db/queries/entries";
import { bookPageSchema, validate } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const ids = params.getAll("id");
  const read = (name: string) => params.get(name) ?? undefined;
  return bookResponse(async userId => getBookPage(userId, validate(bookPageSchema, ids.length ? { ids } : { from: read("from"), to: read("to"), cursor: read("cursor") })));
}
