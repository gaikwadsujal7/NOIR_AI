const OPEN_LIBRARY_URL = "https://openlibrary.org/search.json";
const GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes";
const GUTENDEX_URL = "https://gutendex.com/books/";

// Normalize book information from different databases
function normalizeText(text = "") {
    return text.toLowerCase().trim().replace(/[^\w\s]/g, "");
}

// Search Open Library
async function searchOpenLibrary(query) {
    const url = new URL(OPEN_LIBRARY_URL);

    url.searchParams.set("q", query);
    url.searchParams.set("limit", "20");
    url.searchParams.set(
        "fields",
        "key,title,author_name,first_publish_year,cover_i,subject,edition_count,language,isbn"
    );

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Open Library request failed");
    }

    const data = await response.json();

    return (data.docs || []).map(book => ({
        id: book.key,
        title: book.title || "Unknown title",
        authors: book.author_name || [],
        year: book.first_publish_year || null,
        description: null,
        publisher: null,
        subjects: (book.subject || []).slice(0, 10),
        editions: book.edition_count || 0,
        languages: book.language || [],
        isbn: (book.isbn || []).slice(0, 5),
        cover: book.cover_i
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
            : null,
        source: "Open Library",
        previewLink: null
    }));
}

// Search Google Books
async function searchGoogleBooks(query) {
    const url = new URL(GOOGLE_BOOKS_URL);

    url.searchParams.set("q", query);
    url.searchParams.set("maxResults", "20");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Google Books request failed");
    }

    const data = await response.json();

    return (data.items || []).map(item => {
        const book = item.volumeInfo || {};

        return {
            id: item.id,
            title: book.title || "Unknown title",
            authors: book.authors || [],
            year: book.publishedDate
                ? Number(book.publishedDate.slice(0, 4)) || null
                : null,
            description: book.description || null,
            publisher: book.publisher || null,
            subjects: book.categories || [],
            editions: 0,
            languages: book.language ? [book.language] : [],
            isbn: (book.industryIdentifiers || [])
                .map(identifier => identifier.identifier)
                .slice(0, 5),
            cover:
                book.imageLinks?.thumbnail?.replace("http://", "https://") ||
                null,
            source: "Google Books",
            previewLink: book.previewLink || null
        };
    });
}

// Search Project Gutenberg
async function searchGutenberg(query) {
    const url = new URL(GUTENDEX_URL);

    url.searchParams.set("search", query);
    url.searchParams.set("page_size", "20");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Project Gutenberg request failed");
    }

    const data = await response.json();

    return (data.results || []).map(book => ({
        id: `gutenberg-${book.id}`,
        title: book.title || "Unknown title",
        authors: (book.authors || []).map(author => author.name),
        year: book.authors?.[0]?.birth_year || null,
        description: null,
        publisher: "Project Gutenberg",
        subjects: (book.subjects || []).slice(0, 10),
        editions: 0,
        languages: book.languages || [],
        isbn: [],
        cover: book.formats?.["image/jpeg"] || null,
        source: "Project Gutenberg",
        previewLink:
            book.formats?.["text/html"] ||
            book.formats?.["text/plain; charset=utf-8"] ||
            null,
        downloads: book.download_count || 0
    }));
}

// Combine and rank results
function rankBooks(books, query) {
    const normalizedQuery = normalizeText(query);

    return books.sort((a, b) => {
        function score(book) {
            let points = 0;

            const title = normalizeText(book.title);

            if (title === normalizedQuery) points += 100;
            else if (title.includes(normalizedQuery)) points += 60;

            if (
                book.authors.some(author =>
                    normalizeText(author).includes(normalizedQuery)
                )
            ) {
                points += 30;
            }

            if (book.description) points += 5;
            if (book.cover) points += 3;
            if (book.year) points += 2;

            return points;
        }

        return score(b) - score(a);
    });
}

// Main search function
async function searchBooks(query) {
    if (!query || !query.trim()) {
        throw new Error("A search query is required.");
    }

    const results = await Promise.allSettled([
    searchOpenLibrary(query),
    searchGoogleBooks(query)
]);

    const books = results
        .filter(result => result.status === "fulfilled")
        .flatMap(result => result.value);

    if (books.length === 0) {
        throw new Error("All book databases are currently unavailable.");
    }

    // Remove duplicate books
    const uniqueBooks = [
        ...new Map(
            books.map(book => {
                const key = [
                    normalizeText(book.title),
                    normalizeText(book.authors.join(","))
                ].join("-");

                return [key, book];
            })
        ).values()
    ];

    return rankBooks(uniqueBooks, query).slice(0, 30);
}

module.exports = { searchBooks };