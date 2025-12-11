import { argv } from "node:process"
import { crawlSiteDataAsync } from "./concurentCrawl"
import { DEFAULT_CONCURRENCY_LIMIT, DEFAULT_MAX_PAGES } from "./config"
import { writeCSVReport } from "./report"

async function main() {
    const [_dir, _file, ...args] = argv

    if (args.length === 0) {
        console.error("Please provide at least a URL as an argument.")
        console.error("usage: npm run start <URL> <maxConcurrency> <maxPages>")
        process.exit(1)
    }

    if (args.length > 3) {
        console.error("Please provide at most 3 arguments.")
        console.error("usage: npm run start <URL> <maxConcurrency> <maxPages>")
        process.exit(1)
    }

    const baseURL = args[0]
    const maxConcurrency = args[1] ? parseInt(args[1], 10) : DEFAULT_CONCURRENCY_LIMIT
    const maxPages = args[2] ? parseInt(args[2], 10) : DEFAULT_MAX_PAGES

    console.log(`Starting crawl of: ${baseURL}...`)

    // Here you can call your crawl functions using the baseURL

    // const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages)
    // console.log("Crawled pages:", pages)

    const pageData = await crawlSiteDataAsync(baseURL, maxConcurrency, maxPages)
    // console.log("Crawled page data:", Object.values(pageData).map(pd => {
    //     const { outgoingLinks, imageURLs, ...rest } = pd
    //     return { ...rest, urlCount: outgoingLinks.length, imageCount: imageURLs.length }
    // }))
    writeCSVReport(pageData)

    console.log("Crawl completed.")

    process.exit(0)
}

main()