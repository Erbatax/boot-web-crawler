import * as fs from "node:fs"
import * as path from "node:path"
import { ExtractedPageData } from "./crawl"

const CSV_SEPARATOR = ","
const LIST_SEPARATOR = ";"

export function writeCSVReport(
    pageData: Record<string, ExtractedPageData>,
    filename = "report.csv",
): void {
    const headers = ["page_url", "h1", "first_paragraph", "outgoing_link_urls", "image_urls"]
    const rows: string[] = [headers.join(CSV_SEPARATOR)]
    for (const page of Object.values(pageData)) {
        const row = [
            page.url,
            csvEscape(page.h1),
            csvEscape(page.firstParagraph),
            csvEscape(page.outgoingLinks.join(LIST_SEPARATOR)),
            csvEscape(page.imageURLs.join(LIST_SEPARATOR)),

        ]
        rows.push(row.join(CSV_SEPARATOR))
    }

    const csvContent = rows.join("\n")
    fs.writeFileSync(filename, csvContent, { encoding: "utf-8" })
    console.log(`CSV report written to ${path.resolve(filename)}`)
}

function csvEscape(field: string) {
    const str = field ?? ""
    const needsQuoting = /[",\n]/.test(str)
    const escaped = str.replace(/"/g, '""')
    return needsQuoting ? `"${escaped}"` : escaped
}