import { JSDOM } from 'jsdom'

export function normalizeURL(url: string): string {
    const urlObj = new URL(url)
    const hostPath = `${urlObj.hostname}${urlObj.pathname.replace(/\/+$/, '')}`
    return hostPath
}

export function getH1FromHTML(html: string): string {
    const dom = new JSDOM(html)
    const h1 = dom.window.document.querySelector('h1')
    return h1?.textContent?.trim() ?? ''
}

export function getFirstParagraphFromHTML(html: string): string {
    const dom = new JSDOM(html)
    const main = dom.window.document.querySelector('main')
    if (main) {
        const pInMain = main.querySelector('p')
        if (pInMain) {
            return pInMain.textContent?.trim() ?? ''
        }
    }
    // Fallback to any paragraph if none found in main
    const p = dom.window.document.querySelector('p')
    return p?.textContent?.trim() ?? ''
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const anchorElements = dom.window.document.querySelectorAll('a')
    const urls: string[] = []

    anchorElements.forEach((a) => {
        const href = a.getAttribute('href')
        if (href) {
            const url = new URL(href, baseURL)
            urls.push(url.href)
        }
    })

    return urls
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const imgElements = dom.window.document.querySelectorAll('img')
    const imgUrls: string[] = []

    imgElements.forEach((img) => {
        const src = img.getAttribute('src')
        if (src) {
            const url = new URL(src, baseURL)
            imgUrls.push(url.href)
        }
    })

    return imgUrls
}


export type ExtractedPageData = {
    url: string
    h1: string
    firstParagraph: string
    outgoingLinks: string[]
    imageURLs: string[]
}


export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    return {
        url: pageURL,
        h1: getH1FromHTML(html),
        firstParagraph: getFirstParagraphFromHTML(html),
        outgoingLinks: getURLsFromHTML(html, pageURL),
        imageURLs: getImagesFromHTML(html, pageURL)
    }
}


export async function getHTML(url: string) {
    const response = await fetch(url, { headers: { 'User-Agent': 'BootCrawler/1.0' } })
    if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.statusText}`)
    }
    if (!response.headers.get('content-type')?.includes('text/html')) {
        throw new Error(`Non-HTML content at ${url}: ${response.headers.get('content-type')}`)
    }
    return await response.text()
}

export async function crawlPage(
    baseURL: string,
    currentURL: string = baseURL,
    pages: Record<string, number> = {},
) {
    const normalizedCurrentURL = normalizeURL(currentURL)
    if (!normalizedCurrentURL.startsWith(normalizeURL(baseURL))) {
        return pages
    }

    if (pages[normalizedCurrentURL] > 0) {
        pages[normalizedCurrentURL]++
        return pages
    }

    pages[normalizedCurrentURL] = 1

    let html: string
    try {
        html = await getHTML(currentURL)
        console.log(`Crawled: ${currentURL}`)
    } catch (error) {
        console.error(`Error fetching ${currentURL}: ${(error as Error).message}`)
        return pages
    }

    const links = getURLsFromHTML(html, currentURL)

    for (const link of links) {
        await crawlPage(baseURL, link, pages)
    }

    return pages
}

