import { loadBookPackage, searchBook } from "../src/book-runtime/index.mjs";

const [packageDirectory, ...queryParts] = process.argv.slice(2);
const query = queryParts.join(" ").trim();
if (!packageDirectory || !query) {
  console.error("Usage: npm run book:search -- <package-directory> <search words>");
  process.exit(2);
}
try {
  const book = await loadBookPackage(packageDirectory);
  console.log(JSON.stringify(searchBook(book, query), null, 2));
} catch (error) {
  console.error("BOOK_SEARCH_FAILED: " + error.message);
  process.exit(1);
}
