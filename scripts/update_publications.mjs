import fs from "node:fs/promises"
import bibtex from "@orcid/bibtex-parse-js"
import { sortPublications } from "../utils/publications.js"

const bibliography = new URL("../public/publications.bib", import.meta.url)
const profile = JSON.parse(await fs.readFile(new URL("../constants/data.json", import.meta.url)))
const api = "https://api.semanticscholar.org/graph/v1"
const fields = "title,authors,year,venue,abstract,externalIds,openAccessPdf,citationStyles,publicationDate,publicationTypes,journal,url"

function httpsUrl(value, base) {
  if (!value) return undefined
  try {
    const url = new URL(value, base)
    if (url.protocol === "https:" && !url.username && !url.password) return url.href
  } catch {
    return undefined
  }
}

async function fetchPapers(authorId) {
  const papers = []
  const apiKey = process.env.SEMANTIC_SCHOLAR_API_KEY
  let offset = 0
  do {
    const url = new URL(`${api}/author/${encodeURIComponent(authorId)}/papers`)
    url.search = new URLSearchParams({ fields, limit: 100, offset })
    let response
    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetch(url, {
        headers: apiKey ? { "x-api-key": apiKey } : {},
        signal: AbortSignal.timeout(20000),
      })
      if (response.status !== 429 && response.status < 500) break
      if (attempt < 2) {
        const waitSeconds = Number(response.headers.get("retry-after")) || 2 ** (attempt + 1)
        await new Promise((resolve) => setTimeout(resolve, Math.min(waitSeconds, 30) * 1000))
      }
    }
    if (!response.ok) throw new Error(`Semantic Scholar returned HTTP ${response.status}`)
    const page = await response.json()
    if (!Array.isArray(page.data)) throw new Error("Semantic Scholar returned an invalid papers response")
    papers.push(...page.data)
    offset = page.next
  } while (Number.isInteger(offset))
  return papers
}

const normalizedTitle = (title = "") => title.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "")
const arxivId = (tags) =>
  (tags.archiveprefix?.toLowerCase() === "arxiv" ? tags.eprint : undefined) ||
  tags.url?.match(/arxiv\.org\/(?:abs|pdf)\/([^?#]+?)(?:v\d+)?(?:\.pdf)?(?:[?#]|$)/i)?.[1]

function tagsLowercase(entry) {
  return Object.fromEntries(Object.entries(entry.entryTags).map(([key, value]) => [key.toLowerCase(), value]))
}

function publicationLinks(abstract = "") {
  const urls = Array.from(abstract.matchAll(/https:\/\/[^\s<>{}]+/g), (match) => ({
    url: httpsUrl(match[0].replace(/[.,;:)]+$/, "")),
    context: abstract.slice(Math.max(0, match.index - 75), match.index),
  }))
  return {
    github: urls.find(({ url }) => url && /^https:\/\/github\.com\/[^/]+\/[^/?#]+\/?$/i.test(url))?.url,
    project: urls.find(({ url, context }) =>
      url && /(?:project (?:page|website|site)|our website)[^.!?]*$/i.test(context)
    )?.url,
  }
}

function paperEntry(paper) {
  let citation
  if (paper.citationStyles?.bibtex) {
    try {
      citation = bibtex.toJSON(paper.citationStyles.bibtex)[0]
    } catch {
      console.warn(`Using structured metadata for "${paper.title}" because its citation could not be parsed.`)
    }
  }
  const tags = citation?.entryTags ? tagsLowercase(citation) : {}
  const arxiv = paper.externalIds?.ArXiv
  const doi = paper.externalIds?.DOI || tags.doi
  const publishedDOI = doi && !/^10\.48550\/arxiv\./i.test(doi) ? doi : undefined
  const preprint = !publishedDOI && (
    [paper.venue, paper.journal?.name].some((value) => /arxiv|corr|preprint/i.test(value || "")) ||
    (arxiv && !paper.venue && !paper.journal?.name)
  )
  const conference = tags.booktitle || paper.publicationTypes?.includes("Conference")
  const journal = tags.journal || paper.journal?.name
  const entryType = preprint ? "misc" : conference ? "inproceedings" : journal ? "article" : "misc"
  const links = publicationLinks(paper.abstract ?? undefined)
  const entryTags = {
    ...tags,
    title: tags.title || paper.title,
    author: tags.author || paper.authors?.map(({ name }) => name).join(" and "),
    year: paper.year || tags.year,
    month: Number(paper.publicationDate?.split("-")[1]) || tags.month,
    abstract: paper.abstract || tags.abstract,
    doi,
    url: (preprint && arxiv && httpsUrl(`https://arxiv.org/abs/${arxiv}`)) ||
      (publishedDOI && httpsUrl(`https://doi.org/${publishedDOI}`)) ||
      httpsUrl(tags.url) || httpsUrl(paper.openAccessPdf?.url) || httpsUrl(paper.url),
    github: links.github,
    project: links.project,
    volume: tags.volume || paper.journal?.volume,
    pages: tags.pages || paper.journal?.pages,
    keywords: entryType === "misc" ? "preprint" : "published",
  }
  if (preprint && arxiv) {
    entryTags.archiveprefix = "arXiv"
    entryTags.eprint = arxiv
    delete entryTags.journal
    delete entryTags.booktitle
  } else if (entryType === "article") {
    entryTags.journal = journal
  } else if (entryType === "inproceedings") {
    entryTags.booktitle = tags.booktitle || paper.venue
  }
  const cleanTags = Object.fromEntries(Object.entries(entryTags).filter(([, value]) => value !== undefined && value !== null && value !== ""))
  return { citationKey: citation?.citationKey || `s2${paper.paperId}`, entryType, entryTags: cleanTags }
}

async function projectPreview(project) {
  try {
    const response = await fetch(project, { signal: AbortSignal.timeout(5000) })
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) return {}
    const html = await response.text()
    const metadata = Array.from(html.matchAll(/<meta\s+[^>]+>/gi), ([tag]) =>
      Object.fromEntries(Array.from(tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g), ([, name, , value]) => [name.toLowerCase(), value]))
    )
    const image = metadata.find(({ property }) => property === "og:image")?.content
    const teaser = httpsUrl(image?.replaceAll("&amp;", "&"), response.url)
    return teaser && /\.(?:png|jpe?g|webp|gif)(?:[?#]|$)/i.test(teaser) ? { teaser } : {}
  } catch {
    return {}
  }
}

async function sync(entries, papers) {
  let changed = false
  for (const paper of papers) {
    if (!paper.title || !paper.paperId) continue
    const candidate = paperEntry(paper)
    const existing = entries.find((entry) => {
      const tags = tagsLowercase(entry)
      return normalizedTitle(tags.title) === normalizedTitle(paper.title) ||
        (paper.externalIds?.DOI && tags.doi?.toLowerCase() === paper.externalIds.DOI.toLowerCase()) ||
        (paper.externalIds?.ArXiv && arxivId(tags) === paper.externalIds.ArXiv)
    })
    if (existing) {
      const tags = tagsLowercase(existing)
      const project = httpsUrl(tags.project || candidate.entryTags.project)
      const preview = project && !tags.teaser ? await projectPreview(project) : {}
      // Keep the manually verified citation and fill missing enrichment fields only.
      for (const [key, value] of Object.entries({
        abstract: candidate.entryTags.abstract,
        url: candidate.entryTags.url,
        project,
        github: candidate.entryTags.github,
        teaser: preview.teaser,
      })) {
        if (value && !tags[key]) {
          const originalKey = Object.keys(existing.entryTags).find((field) => field.toLowerCase() === key)
          existing.entryTags[originalKey || key] = value
          changed = true
        }
      }
      continue
    }
    if (!candidate.entryTags.author || !candidate.entryTags.year) {
      console.warn(`Skipping "${paper.title}" until author and year metadata are available.`)
      continue
    }
    if (entries.some(({ citationKey }) => citationKey.toLowerCase() === candidate.citationKey.toLowerCase())) {
      candidate.citationKey = `s2${paper.paperId}`
    }
    if (candidate.entryTags.project) Object.assign(candidate.entryTags, await projectPreview(candidate.entryTags.project))
    entries.push(candidate)
    changed = true
  }
  return changed
}

function cvEntries(entries) {
  return entries.flatMap((entry) => {
    const tags = tagsLowercase(entry)
    const category = tags.keywords?.split(/\s*,\s*/).find((keyword) => ["published", "preprint"].includes(keyword)) ||
      (["article", "inproceedings"].includes(entry.entryType.toLowerCase()) ? "published" : arxivId(tags) ? "preprint" : undefined)
    if (!category) return []
    const cvFields = [
      "title", "author", "year", "month", "url", "doi", "eprint", "archiveprefix",
      "primaryclass", "journal", "shortjournal", "booktitle", "volume", "number", "pages", "note",
    ]
    const entryTags = Object.fromEntries(cvFields.filter((field) => tags[field]).map((field) => [field, tags[field]]))
    entryTags.keywords = category
    if (tags.venueabbr || tags.userb) entryTags.venueabbr = tags.venueabbr || tags.userb
    if (tags["author+an"]) entryTags["author+an"] = tags["author+an"]
    else if (/^[1-9]\d?$/.test(tags.usera || "")) {
      entryTags["author+an"] = Array.from({ length: Number(tags.usera) }, (_, index) => `${index + 1}=first`).join("; ")
    }
    if (category === "preprint" && !entryTags.note && arxivId(tags)) entryTags.note = `arXiv:${arxivId(tags)}`
    return [{ ...entry, entryTags }]
  })
}

const serialize = (entries) => bibtex.toBibtex(entries, false).trimEnd() + "\n"
const entries = bibtex.toJSON(await fs.readFile(bibliography, "utf8")).filter((entry) => entry.citationKey && entry.entryTags)
if (process.argv.includes("--cv")) {
  process.stdout.write(serialize(cvEntries(sortPublications(entries))))
} else {
  const authorId = process.env.SEMANTIC_SCHOLAR_AUTHOR_ID || new URL(profile.socialLinks.semanticScholar).pathname.split("/").filter(Boolean).at(-1)
  if (!/^\d+$/.test(authorId || "")) throw new Error("A numeric Semantic Scholar author ID is required")
  const papers = await fetchPapers(authorId)
  if (await sync(entries, papers)) {
    const updated = serialize(sortPublications(entries))
    const parsed = bibtex.toJSON(updated)
    if (parsed.length !== entries.length || parsed.some((entry, index) => entry.citationKey !== entries[index].citationKey)) {
      throw new Error("The merged bibliography failed to round-trip through the BibTeX parser")
    }
    if (process.argv.includes("--dry-run")) process.stdout.write(updated)
    else {
      const temporary = new URL(`./publications.bib.${process.pid}.tmp`, bibliography)
      try {
        await fs.writeFile(temporary, updated, { flag: "wx" })
        await fs.rename(temporary, bibliography)
      } finally {
        await fs.rm(temporary, { force: true })
      }
    }
    console.error(`Publication updates found across ${papers.length} indexed papers.`)
  } else {
    console.error(`No publication changes across ${papers.length} indexed papers.`)
  }
}
