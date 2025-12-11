import { expect, test } from 'vitest'
import { ExtractedPageData, extractPageData, getFirstParagraphFromHTML, getH1FromHTML, getImagesFromHTML, getURLsFromHTML, normalizeURL } from './crawl.js'

test('normalizeURL should convert URL to the normalized version', () => {
    const tests = [
        {
            input: 'https://blog.boot.dev/path/',
            expected: 'blog.boot.dev/path',
        },
        {
            input: 'https://blog.boot.dev/path',
            expected: 'blog.boot.dev/path',
        },
        {
            input: 'http://blog.boot.dev/path/',
            expected: 'blog.boot.dev/path',
        },
        {
            input: 'http://blog.boot.dev/path',
            expected: 'blog.boot.dev/path',
        },
        {
            input: 'https://blog.boot.dev/',
            expected: 'blog.boot.dev',
        },
        {
            input: 'http://blog.boot.dev///',
            expected: 'blog.boot.dev',
        },
        {
            input: 'https://blog.boot.dev',
            expected: 'blog.boot.dev',
        },
        {
            input: 'http://blog.boot.dev?foo=bar',
            expected: 'blog.boot.dev',
        },
    ]

    for (const { input, expected } of tests) {
        const result = normalizeURL(input)
        expect(result).toBe(expected)
    }
})


test('getH1FromHTML should extract the first H1 text from HTML', () => {
    const tests = [
        {
            input: '<html><body><h1>Hello World</h1></body></html>',
            expected: 'Hello World',
        },
        {
            input: '<html><body><h1>  Leading and trailing spaces  </h1></body></html>',
            expected: 'Leading and trailing spaces',
        },
        {
            input: '<html><body><h1></h1></body></html>',
            expected: '',
        },
        {
            input: '<html><body><h2>No H1 here</h2></body></html>',
            expected: '',
        },
        {
            input: '<html><body></body></html>',
            expected: '',
        },
        {
            input: `<html>
  <body>
    <h1>Welcome to Boot.dev</h1>
    <main>
      <p>Learn to code by building real projects.</p>
      <p>This is the second paragraph.</p>
    </main>
  </body>
</html>`,
            expected: 'Welcome to Boot.dev',
        },
    ]

    for (const { input, expected } of tests) {
        const result = getH1FromHTML(input)
        expect(result).toBe(expected)
    }
})

test('getFirstParagraphFromHTML should extract the first paragraph text from HTML, prefering p inside main', () => {
    const tests = [
        {
            input: '<html><body><p>This is the first paragraph.</p><p>This is the second paragraph.</p></body></html>',
            expected: 'This is the first paragraph.',
        },
        {
            input: '<html><body><div><p>Nested paragraph.</p></div></body></html>',
            expected: 'Nested paragraph.',
        },
        {
            input: '<html><body><p>  Leading and trailing spaces  </p></body></html>',
            expected: 'Leading and trailing spaces',
        },
        {
            input: '<html><body><p></p></body></html>',
            expected: '',
        },
        {
            input: '<html><body><div>No paragraph here</div></body></html>',
            expected: '',
        },
        {
            input: '<html><body></body></html>',
            expected: '',
        },
        {
            input: `
    <html><body>
      <p>Outside paragraph.</p>
      <main>
        <p>Main paragraph.</p>
      </main>
    </body></html>
  `,
            expected: 'Main paragraph.',
        },
        {
            input: `<html><body>
      <main>
        <div>
          No paragraph here.
        </div>
      </main>
      <p>Another outside paragraph.</p>
    </body></html>
  `,
            expected: 'Another outside paragraph.',
        },
    ]

    for (const { input, expected } of tests) {
        const result = getFirstParagraphFromHTML(input)
        expect(result).toBe(expected)
    }
})

test("getURLsFromHTML absolute", () => {
    const inputURL = "https://blog.boot.dev"
    const inputBody = `<html><body><a href="https://blog.boot.dev"><span>Boot.dev</span></a></body></html>`

    const actual = getURLsFromHTML(inputBody, inputURL)
    const expected = ["https://blog.boot.dev/"]

    expect(actual).toEqual(expected)
})

test("getURLsFromHTML relative", () => {
    const inputURL = "https://blog.boot.dev"
    const inputBody = `<html><body><a href="/path/to/page">Internal Page</a></body></html>`

    const actual = getURLsFromHTML(inputBody, inputURL)
    const expected = ["https://blog.boot.dev/path/to/page"]

    expect(actual).toEqual(expected)
})

test("getURLsFromHTML find many", () => {
    const inputBaseURL = "https://blog.boot.dev"
    const inputBody = `<html><body>
    <a href="https://blog.boot.dev/page1">Page 1</a>
    <a href="/page2">Page 2</a>
    <a href="https://external.com">External</a>
    </body></html>`

    const actual = getURLsFromHTML(inputBody, inputBaseURL)
    const expected = [
        "https://blog.boot.dev/page1",
        "https://blog.boot.dev/page2",
        "https://external.com/"
    ]

    expect(actual).toEqual(expected)
})

test("getURLsFromHTML no links", () => {
    const inputBaseURL = "https://blog.boot.dev"
    const inputBody = `<html><body><p>No links here!</p></body></html>`

    const actual = getURLsFromHTML(inputBody, inputBaseURL)
    const expected: string[] = []

    expect(actual).toEqual(expected)
})

test("getImagesFromHTML absolute", () => {
    const inputURL = "https://blog.boot.dev"
    const inputBody = `<html><body><img src="https://blog.boot.dev/logo.png" alt="Logo"></body></html>`

    const actual = getImagesFromHTML(inputBody, inputURL)
    const expected = ["https://blog.boot.dev/logo.png"]

    expect(actual).toEqual(expected)
})

test("getImagesFromHTML relative", () => {
    const inputURL = "https://blog.boot.dev"
    const inputBody = `<html><body><img src="/logo.png" alt="Logo"></body></html>`

    const actual = getImagesFromHTML(inputBody, inputURL)
    const expected = ["https://blog.boot.dev/logo.png"]

    expect(actual).toEqual(expected)
})

test("getImagesFromHTML find many", () => {
    const inputBaseURL = "https://blog.boot.dev"
    const inputBody = `<html><body>
    <img src="/images/img1.png" alt="Image 1">
    <img src="https://external.com/img2.png" alt="Image 2">
    <img src="/images/img3.png" alt="Image 3">
    </body></html>`

    const actual = getImagesFromHTML(inputBody, inputBaseURL)
    const expected = [
        "https://blog.boot.dev/images/img1.png",
        "https://external.com/img2.png",
        "https://blog.boot.dev/images/img3.png"
    ]

    expect(actual).toEqual(expected)
})

test("getImagesFromHTML no images", () => {
    const inputBaseURL = "https://blog.boot.dev"
    const inputBody = `<html><body><p>No images here!</p></body></html>`

    const actual = getImagesFromHTML(inputBody, inputBaseURL)
    const expected: string[] = []

    expect(actual).toEqual(expected)
})

test("extractPageData basic", () => {
    const inputURL = "https://blog.boot.dev"
    const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `

    const actual = extractPageData(inputBody, inputURL)
    const expected: ExtractedPageData = {
        url: "https://blog.boot.dev",
        h1: "Test Title",
        firstParagraph: "This is the first paragraph.",
        outgoingLinks: ["https://blog.boot.dev/link1"],
        imageURLs: ["https://blog.boot.dev/image1.jpg"],
    }

    expect(actual).toEqual(expected)
})