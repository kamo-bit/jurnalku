import { bookResponse } from "@/lib/book-response";
import { getBookIndex } from "@/lib/db/queries/entries";

export async function GET() {
  return bookResponse(getBookIndex);
}
