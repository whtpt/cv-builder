const form = document.querySelector("#cvForm");
const preview = document.querySelector("#cvPreview");
const storageKey = "private-modern-cv-builder";
const viewButtons = document.querySelectorAll("[data-view]");

const fallback = {
  fullName: "Your Name",
  targetRole: "Target Role",
  email: "email@example.com",
  phone: "+1 555 0100",
  location: "City, Country",
  links: "linkedin.com/in/you",
  summary: "Add a short professional summary to create a sharp opening for your CV.",
  experience: "Company | Job Title | 2022 - Present\n- Describe your strongest responsibility or achievement.\n- Add measurable results when possible.",
  education: "University | Degree | 2018 - 2022\n- Add honors, coursework, or thesis if useful.",
  skills: "Communication, Project Management, Research, Strategy",
  extras: "Certification | 2024\nLanguage - Proficiency"
};

const textFields = ["fullName", "targetRole", "email", "phone", "location", "links", "summary"];

function getFormData() {
  return Object.fromEntries(new FormData(form).entries());
}

function setText(selector, value) {
  const element = preview.querySelector(selector);
  element.textContent = value?.trim() || fallback[element.dataset.preview];
}

function renderLines(name, value) {
  const container = preview.querySelector(`[data-preview-block="${name}"]`);
  const content = value?.trim() || fallback[name];
  container.replaceChildren();

  content.split("\n").map((line) => line.trim()).filter(Boolean).forEach((line) => {
    const item = document.createElement("div");
    if (line.startsWith("-")) {
      item.className = "bullet-line";
      item.textContent = line.replace(/^-+\s*/, "");
    } else if (line.includes("|")) {
      item.className = "entry-title";
      item.textContent = line.split("|").map((part) => part.trim()).join(" / ");
    } else {
      item.className = "plain-line";
      item.textContent = line;
    }
    container.append(item);
  });
}

function renderSkills(value) {
  const container = preview.querySelector("[data-preview-skills]");
  const content = value?.trim() || fallback.skills;
  container.replaceChildren();

  content.split(/,|\n/).map((skill) => skill.trim()).filter(Boolean).forEach((skill) => {
    const item = document.createElement("span");
    item.textContent = skill;
    container.append(item);
  });
}

function renderPreview() {
  const data = getFormData();
  textFields.forEach((name) => setText(`[data-preview="${name}"]`, data[name] || fallback[name]));
  renderLines("experience", data.experience);
  renderLines("education", data.education);
  renderSkills(data.skills);
  renderLines("extras", data.extras);
  localStorage.setItem(storageKey, JSON.stringify(data));
}

function loadSavedData() {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
  Object.entries(saved).forEach(([name, value]) => {
    const field = form.elements.namedItem(name);
    if (field) field.value = value;
  });
}

function downloadWord() {
  const data = getFormData();
  const fileName = `${slugify(data.fullName || "modern-cv")}.docx`;
  const blob = createDocxBlob(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function slugify(value) {
  return value.trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "modern-cv";
}

function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function splitLines(value, fallbackValue) {
  return (value?.trim() || fallbackValue).split("\n").map((line) => line.trim()).filter(Boolean);
}

function paragraph(text, options = {}) {
  const color = options.color || "1F2933";
  const size = options.size || 21;
  const bold = options.bold ? "<w:b/>" : "";
  const spacing = options.spacing || 130;
  const bullet = options.bullet ? '<w:ind w:left="360" w:hanging="180"/>' : "";
  return `<w:p><w:pPr><w:spacing w:after="${spacing}"/>${bullet}</w:pPr><w:r><w:rPr>${bold}<w:color w:val="${color}"/><w:sz w:val="${size}"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function heading(text, color = "0B5F59") {
  return `<w:p><w:pPr><w:spacing w:before="120" w:after="160"/></w:pPr><w:r><w:rPr><w:b/><w:caps/><w:color w:val="${color}"/><w:sz w:val="21"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function sectionLines(title, lines) {
  return `${heading(title)}${lines.map((line) => {
    if (line.startsWith("-")) return paragraph(line.replace(/^-+\s*/, ""), { bullet: true });
    if (line.includes("|")) return paragraph(line.split("|").map((part) => part.trim()).join(" / "), { bold: true, size: 22, color: "182531" });
    return paragraph(line);
  }).join("")}`;
}

function createDocxBlob(data) {
  const fullName = data.fullName?.trim() || fallback.fullName;
  const targetRole = data.targetRole?.trim() || fallback.targetRole;
  const contacts = [data.email, data.phone, data.location, data.links].map((item) => item?.trim()).filter(Boolean);
  const skills = (data.skills?.trim() || fallback.skills).split(/,|\n/).map((item) => item.trim()).filter(Boolean);
  const extras = splitLines(data.extras, fallback.extras);
  const experience = splitLines(data.experience, fallback.experience);
  const education = splitLines(data.education, fallback.education);
  const summary = data.summary?.trim() || fallback.summary;

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:tbl>
      <w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr>
      <w:tr>
        <w:tc><w:tcPr><w:gridSpan w:val="2"/><w:shd w:fill="14212B"/><w:tcMar><w:top w:w="420" w:type="dxa"/><w:left w:w="420" w:type="dxa"/><w:bottom w:w="380" w:type="dxa"/><w:right w:w="420" w:type="dxa"/></w:tcMar></w:tcPr>
          <w:p><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="48"/></w:rPr><w:t>${escapeXml(fullName)}</w:t></w:r></w:p>
          <w:p><w:r><w:rPr><w:b/><w:color w:val="F2C166"/><w:sz w:val="25"/></w:rPr><w:t>${escapeXml(targetRole)}</w:t></w:r></w:p>
        </w:tc>
      </w:tr>
      <w:tr>
        <w:tc><w:tcPr><w:tcW w:w="1900" w:type="dxa"/><w:shd w:fill="EEF5F4"/><w:tcMar><w:top w:w="320" w:type="dxa"/><w:left w:w="300" w:type="dxa"/><w:bottom w:w="320" w:type="dxa"/><w:right w:w="300" w:type="dxa"/></w:tcMar></w:tcPr>
          ${heading("Contact")}${contacts.map((item) => paragraph(item, { size: 19, color: "33434F" })).join("")}
          ${heading("Skills")}${skills.map((item) => paragraph(item, { size: 19, color: "174D49" })).join("")}
          ${sectionLines("Additional", extras)}
        </w:tc>
        <w:tc><w:tcPr><w:tcW w:w="5100" w:type="dxa"/><w:tcMar><w:top w:w="320" w:type="dxa"/><w:left w:w="420" w:type="dxa"/><w:bottom w:w="320" w:type="dxa"/><w:right w:w="300" w:type="dxa"/></w:tcMar></w:tcPr>
          ${heading("Profile")}${paragraph(summary, { size: 22 })}
          ${sectionLines("Experience", experience)}
          ${sectionLines("Education", education)}
        </w:tc>
      </w:tr>
    </w:tbl>
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr>
  </w:body>
</w:document>`;

  const files = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/document.xml": documentXml
  };
  return new Blob([createZip(files)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

function createZip(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  Object.entries(files).forEach(([name, content]) => {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(content);
    const crc = crc32(data);
    const local = zipHeader(0x04034b50, nameBytes, data, crc, offset);
    localParts.push(local, data);
    centralParts.push(zipHeader(0x02014b50, nameBytes, data, crc, offset));
    offset += local.length + data.length;
  });

  const centralSize = centralParts.reduce((total, part) => total + part.length, 0);
  const end = new Uint8Array(22);
  const view = new DataView(end.buffer);
  view.setUint32(0, 0x06054b50, true);
  view.setUint16(8, Object.keys(files).length, true);
  view.setUint16(10, Object.keys(files).length, true);
  view.setUint32(12, centralSize, true);
  view.setUint32(16, offset, true);
  return new Blob([...localParts, ...centralParts, end]);
}

function zipHeader(signature, nameBytes, data, crc, offset) {
  const isCentral = signature === 0x02014b50;
  const header = new Uint8Array((isCentral ? 46 : 30) + nameBytes.length);
  const view = new DataView(header.buffer);
  view.setUint32(0, signature, true);
  if (isCentral) {
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint32(16, crc, true);
    view.setUint32(20, data.length, true);
    view.setUint32(24, data.length, true);
    view.setUint16(28, nameBytes.length, true);
    view.setUint32(42, offset, true);
    header.set(nameBytes, 46);
  } else {
    view.setUint16(4, 20, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, data.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, nameBytes.length, true);
    header.set(nameBytes, 30);
  }
  return header;
}

function crc32(bytes) {
  let crc = -1;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[index]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function clearData() {
  form.reset();
  localStorage.removeItem(storageKey);
  renderPreview();
}

function setView(view) {
  const isPreview = view === "preview";
  document.body.classList.toggle("preview-mode", isPreview);
  viewButtons.forEach((button) => {
    button.classList.toggle("active-tab", button.dataset.view === view);
  });
  document.querySelector("#mobilePreview").textContent = isPreview ? "Edit" : "Preview";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleMobileView() {
  setView(document.body.classList.contains("preview-mode") ? "edit" : "preview");
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol === "file:") return;
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

loadSavedData();
renderPreview();
registerServiceWorker();

form.addEventListener("input", renderPreview);
document.querySelector("#downloadWord").addEventListener("click", downloadWord);
document.querySelector("#printPdf").addEventListener("click", () => window.print());
document.querySelector("#clearData").addEventListener("click", clearData);
document.querySelector("#mobilePreview").addEventListener("click", toggleMobileView);
document.querySelector("#mobileWord").addEventListener("click", downloadWord);
document.querySelector("#mobilePdf").addEventListener("click", () => window.print());
viewButtons.forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});
