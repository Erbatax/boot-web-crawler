import pLimit, { LimitFunction } from "p-limit"
import { DEFAULT_CONCURRENCY_LIMIT, DEFAULT_MAX_PAGES } from "./config"
import { ExtractedPageData, extractPageData, getURLsFromHTML, normalizeURL } from "./crawl"

export class ConcurentCrawler {
    public pageData: Record<string, ExtractedPageData> = {}
    private pages: Record<string, number>
    private limit: LimitFunction
    private shouldStop: boolean
    private allTasks: Set<Promise<void>>
    private abortController: AbortController
    constructor(private baseURL: string, maxConcurrency: number = DEFAULT_CONCURRENCY_LIMIT, private maxPages: number = DEFAULT_MAX_PAGES) {
        this.pages = {}
        this.limit = pLimit(maxConcurrency)
        this.shouldStop = false
        this.allTasks = new Set()
        this.abortController = new AbortController()
    }

    private addPageVisit(normalizedURL: string): boolean {
        if (this.shouldStop) {
            return false
        }

        const totalPagesCrawled = Object.keys(this.pages).length
        if (totalPagesCrawled >= this.maxPages) {
            this.shouldStop = true
            console.log(`Reached maximum number of pages to crawl.`)
            this.abortController.abort()
            return false
        }

        if (this.pages[normalizedURL] > 0) {
            this.pages[normalizedURL]++
            return false
        }

        this.pages[normalizedURL] = 1
        return true
    }

    private async getHTML(currentURL: string): Promise<string> {
        const { signal } = this.abortController
        return await this.limit(async () => {
            let res: Response
            try {
                res = await fetch(currentURL, {
                    headers: { "User-Agent": "BootCrawler/1.0" },
                    signal,
                })
            } catch (err) {
                if ((err as any)?.name === "AbortError") {
                    throw new Error("Fetch aborted")
                }
                throw new Error(`Got Network error: ${(err as Error).message}`)
            }

            if (res.status > 399) {
                throw new Error(`Got HTTP error: ${res.status} ${res.statusText}`)
            }

            const contentType = res.headers.get("content-type")
            if (!contentType || !contentType.includes("text/html")) {
                throw new Error(`Got non-HTML response: ${contentType}`)
            }

            return res.text()
        })
    }

    private async crawlPage(currentURL: string): Promise<void> {
        if (this.shouldStop) {
            return
        }

        const normalizedCurrentURL = normalizeURL(currentURL)
        if (!normalizedCurrentURL.startsWith(normalizeURL(this.baseURL))) {
            return
        }

        if (!this.addPageVisit(normalizedCurrentURL)) {
            return
        }

        let html: string
        try {
            html = await this.getHTML(currentURL)
            this.pageData[normalizedCurrentURL] = extractPageData(html, currentURL)
            console.log(`Crawled: ${currentURL}`)
        } catch (error) {
            if ((error as Error).message === "Fetch aborted") {
                return
            }
            console.error(`Error fetching ${currentURL}: ${(error as Error).message}`)
            return
        }

        const links = getURLsFromHTML(html, currentURL)

        const nextCrawls: Promise<void>[] = []
        for (const link of links) {
            const task = this.crawlPage(link)
            this.allTasks.add(task)
            nextCrawls.push(task.finally(() => this.allTasks.delete(task)))
        }
        await Promise.all(nextCrawls)
    }

    public async crawl(): Promise<Record<string, number>> {
        await this.crawlPage(this.baseURL)
        return this.pages
    }
}

export async function crawlSiteAsync(baseURL: string, concurrencyLimit: number = DEFAULT_CONCURRENCY_LIMIT, maxPages: number = DEFAULT_MAX_PAGES): Promise<Record<string, number>> {
    const crawler = new ConcurentCrawler(baseURL, concurrencyLimit, maxPages)
    return await crawler.crawl()
}

export async function crawlSiteDataAsync(baseURL: string, concurrencyLimit: number = DEFAULT_CONCURRENCY_LIMIT, maxPages: number = DEFAULT_MAX_PAGES): Promise<Record<string, ExtractedPageData>> {
    try {
        const crawler = new ConcurentCrawler(baseURL, concurrencyLimit, maxPages)
        await crawler.crawl()
        return crawler.pageData
    } catch (error) {
        console.error(`Crawling failed: ${(error as Error).message}`)
        return {}
    }
}