import { readFileSync, writeFileSync } from "node:fs"
import { relative, resolve } from "node:path"
import vm from "node:vm"

const root = process.cwd()
const warnings = []
const errors = []
let injectedScripts = ""
let currentFile = ""
const window = {}
const context = vm.createContext({
  window,
  console: {
    warn: (...args) =>
      warnings.push(`${currentFile}: ${args.map(String).join(" ")}`),
    error: (...args) =>
      errors.push(`${currentFile}: ${args.map(String).join(" ")}`),
  },
  document: {
    write: (html) => {
      injectedScripts += html
    },
  },
})

const execute = (path) => {
  currentFile = relative(root, path).replaceAll("\\", "/")
  vm.runInContext(readFileSync(path, "utf8"), context, { filename: path })
}

execute(resolve(root, "public/js/brain/brain-catalogue.js"))
execute(resolve(root, "public/js/brain/brain-core.js"))
context.BrainReg = window.BrainReg
execute(resolve(root, "public/js/brain/categories/index.js"))

const categoryFiles = [
  ...injectedScripts.matchAll(/src=["']([^"']+)["']/g),
].map((match) => match[1])

if (categoryFiles.length === 0) {
  throw new Error("categories/index.js did not inject any category files")
}

const sourceFiles = categoryFiles.map((src) => ({
  path: `public/${src.replace(/^\.\//, "")}`,
  lines: readFileSync(
    resolve(root, "public", src.replace(/^\.\//, "")),
    "utf8",
  ).split(/\r?\n/),
}))
const sourceLocation = (id) => {
  for (const file of sourceFiles) {
    const line = file.lines.findIndex((content) => content.includes(id))
    if (line >= 0) return `${file.path}:${line + 1}`
  }
  return "public/js/brain/brain-catalogue.js"
}
const describeError = (item, type, correction) =>
  `- [ERROR] ${sourceLocation(item.id)} | ${item.id} | ${item.category ?? item.catCode} | ${type} | ${correction}`
const declaredIds = new Set()
const declaredNodes = []
const registryDefine = context.BrainReg.define
context.BrainReg.define = (definitions) => {
  if (!Array.isArray(definitions)) {
    errors.push(`${currentFile}: BrainReg.define must receive an array`)
    return registryDefine(definitions)
  }
  definitions.forEach((detail, index) => {
    const id = typeof detail?.id === "string" ? detail.id : ""
    const item = id && window.BrainReg.get(id)
    if (!item) {
      errors.push(
        `${currentFile}: definition ${index + 1} has a missing or unknown structure ID ${id || "(empty)"}`,
      )
      return
    }
    declaredIds.add(id)
    if (
      Object.hasOwn(detail, "status") &&
      !["p", "i", "m"].includes(detail.status)
    ) {
      errors.push(
        describeError(
          item,
          `invalid declared status ${detail.status}`,
          "Use p (planned), i (information), or m (modelled).",
        ),
      )
    }
    if (
      Object.hasOwn(detail, "info") &&
      (typeof detail.info !== "string" || !detail.info.trim())
    ) {
      errors.push(
        describeError(
          item,
          "empty or malformed description",
          "Provide a non-empty string or omit the info field.",
        ),
      )
    }
    if (
      Object.hasOwn(detail, "tags") &&
      (!Array.isArray(detail.tags) ||
        detail.tags.some((tag) => typeof tag !== "string" || !tag.trim()))
    ) {
      errors.push(
        describeError(
          item,
          "malformed tags metadata",
          "Provide an array containing only non-empty tag strings.",
        ),
      )
    }
    for (const field of ["parent", "synonymOf"]) {
      if (Object.hasOwn(detail, field) && typeof detail[field] !== "string") {
        errors.push(
          describeError(
            item,
            `malformed ${field} metadata`,
            `Provide a structure ID string or omit ${field}.`,
          ),
        )
      }
    }
    if (Object.hasOwn(detail, "node")) {
      if (typeof detail.node !== "string" || !detail.node.trim()) {
        errors.push(
          describeError(
            item,
            "malformed node metadata",
            "Provide a non-empty registered scene node name or omit node.",
          ),
        )
      } else {
        declaredNodes.push({ item, node: detail.node })
      }
    }
  })
  registryDefine(definitions)
}

for (const src of categoryFiles.filter((file) => /\/c\d{2}-/.test(file))) {
  const relativePath = src.replace(/^\.\//, "")
  execute(resolve(root, "public", relativePath))
}

context.AtlasDetail = {
  T: {},
  EYX: { N: {}, btn: {}, libAdd() {} },
  part() {},
}
window.AtlasDetail = context.AtlasDetail

for (const src of categoryFiles.filter((file) => /\/s\d{2}-/.test(file))) {
  const relativePath = src.replace(/^\.\//, "")
  execute(resolve(root, "public", relativePath))
}
for (const { item, node } of declaredNodes) {
  if (!context.AtlasDetail.EYX.N[node]) {
    errors.push(
      describeError(
        item,
        `unknown declared scene node ${node}`,
        "Use a node registered by a Brain scene module or omit node.",
      ),
    )
  }
}

const result = window.BrainReg.counts()
const structures = window.BrainReg.all()
const categoriesByCode = new Set(
  window.BrainCatalogue && Object.keys(window.BrainCatalogue.categories),
)
for (const item of structures) {
  if (!declaredIds.has(item.id)) {
    errors.push(
      describeError(
        item,
        "missing category definition",
        "Add a definition for this ID to its category module.",
      ),
    )
  }
  if (!categoriesByCode.has(item.catCode)) {
    errors.push(
      describeError(
        item,
        `unknown category ${item.catCode}`,
        "Use a category code defined in BrainCatalogue.categories.",
      ),
    )
  }
  if (!["p", "i", "m"].includes(item.status)) {
    errors.push(
      describeError(
        item,
        `invalid status ${item.status}`,
        "Use p (planned), i (information), or m (modelled).",
      ),
    )
  }
  if (item.status !== "p" && !item.info?.trim()) {
    errors.push(
      describeError(
        item,
        `status ${item.status} has no description`,
        "Add a factual, non-empty info description or use planned status.",
      ),
    )
  }
  for (const field of ["parent", "synonymOf"]) {
    if (item[field] && !window.BrainReg.get(item[field])) {
      errors.push(
        describeError(
          item,
          `unknown ${field} reference ${item[field]}`,
          `Point ${field} to an existing structure ID or remove the invalid reference.`,
        ),
      )
    }
  }
  if (
    item.status === "m" &&
    (!item.node || !context.AtlasDetail.EYX.N[item.node])
  ) {
    errors.push(
      describeError(
        item,
        "modelled status has no registered scene node",
        "Register the referenced scene node or change status to i/p.",
      ),
    )
  }
  const ancestors = new Set([item.id])
  let parent = item.parent
  while (parent && window.BrainReg.get(parent)) {
    if (ancestors.has(parent)) {
      errors.push(
        describeError(
          item,
          `parent hierarchy contains a cycle through ${parent}`,
          "Remove or correct the parent link so the hierarchy is acyclic.",
        ),
      )
      break
    }
    ancestors.add(parent)
    parent = window.BrainReg.get(parent).parent
  }
}
const categories = window.BrainReg.categories()
  .map(({ code, name }) => {
    const counts = result.perCategory[code]
    return {
      code,
      name,
      ...counts,
      total: counts.p + counts.i + counts.m,
    }
  })
  .sort((a, b) => a.code.localeCompare(b.code))

const warningLines = warnings.length
  ? warnings
      .map((warning) => {
        const correction = warning.includes("replacing existing definition")
          ? "Verify whether the structure is intentionally registered in multiple scene nodes; otherwise assign one authoritative node."
          : warning.includes("unknown parent id")
            ? "Replace the parent with a valid structure ID or remove the invalid parent reference."
            : warning.includes("ignored unknown id")
              ? "Add the ID to the catalogue or remove the definition."
              : "Inspect the source warning and correct the referenced registry data."
        return `- [WARNING] ${warning} | ${correction}`
      })
      .join("\n")
  : "- None"
const errorLines = errors.length
  ? errors
      .map((error) =>
        error.startsWith("- [ERROR]") ? error : `- [ERROR] ${error}`,
      )
      .join("\n")
  : "- None"
const table = categories
  .map(
    ({ code, name, total, i, p, m }) =>
      `| ${code} | ${name} | ${total} | ${i} | ${p} | ${m} |`,
  )
  .join("\n")
const markdown = `# Brain Catalogue Progress

Generated by \`pnpm audit:brain\`, which executes the catalogue, registry, category loader, and all listed category detail files.

| Category | Name | Total | Info | Planned | Modelled |
| --- | --- | ---: | ---: | ---: | ---: |
${table}

## Totals

- Total structures: **${result.total}**
- Info: **${result.info}**
- Planned: **${result.planned}**
- Modelled: **${result.modelled}**
- Runtime warnings: **${warnings.length}**
- Errors: **${errors.length}**

## Runtime warnings

${warningLines}

## Errors

${errorLines}

Content remains educational and validation pending.
`

writeFileSync(resolve(root, "docs/brain-catalogue-progress.md"), markdown)

for (const category of categories) {
  console.log(
    `Category ${category.code}: info=${category.i} planned=${category.p} modelled=${category.m} total=${category.total}`,
  )
}
console.log(
  `Totals: info=${result.info} planned=${result.planned} modelled=${result.modelled} warnings=${warnings.length} errors=${errors.length}`,
)
for (const warning of warnings) console.warn(warning)
for (const error of errors) console.error(error)

if (errors.length > 0) process.exitCode = 1
