# Web Crawler

A TypeScript-based web crawler designed for SEO link analysis. It crawls websites concurrently, extracts key page data including headings, content snippets, outgoing links, and images, then generates a comprehensive CSV report.

This project was built as part of a boot.dev course.

## Features

- **Concurrent Crawling**: Configurable concurrency limits for efficient site crawling
- **Data Extraction**: Extracts H1 headings, first paragraph content, outgoing links, and image URLs
- **CSV Reporting**: Generates structured CSV reports for analysis
- **Command-Line Interface**: Simple CLI with optional parameters
- **TypeScript**: Fully typed for reliability and maintainability

## Installation

1. Clone the repository:

```bash
git clone https://github.com/Erbatax/web-crawler.git
cd web-crawler
```

2. Install dependencies:

```bash
npm install
```

## Usage

Run the crawler with a target URL:

```bash
npm run start <URL> [maxConcurrency] [maxPages]
```

### Parameters

- `URL` (required): The base URL to start crawling from
- `maxConcurrency` (optional): Maximum number of concurrent requests (default: 5)
- `maxPages` (optional): Maximum number of pages to crawl (default: 100)

### Examples

Basic crawl:

```bash
npm run start https://example.com
```

Crawl with custom concurrency and page limits:

```bash
npm run start https://example.com 10 500
```

## Output

The crawler generates a `report.csv` file containing the following columns:

- `page_url`: The URL of the crawled page
- `h1`: The H1 heading text (if present)
- `first_paragraph`: The text content of the first paragraph in the main element (or any paragraph as fallback)
- `outgoing_link_urls`: Semicolon-separated list of outgoing link URLs
- `image_urls`: Semicolon-separated list of image URLs

## Testing

Run the test suite:

```bash
npm test
```

## Dependencies

- **jsdom**: For HTML parsing and DOM manipulation
- **p-limit**: For controlling concurrency
- **TypeScript**: For type safety
- **Vitest**: For testing

## Development

- Built with TypeScript and Node.js
- Uses ES modules
- Follows modern JavaScript practices

## Author

erbatax

## License

This project is open source. Please check the repository for license details.
