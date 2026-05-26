const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");

const examFacts = [
  "Bộ Quy tắc ban hành kèm Quyết định số 201/QĐ-HĐLSTQ ngày 13/12/2019, có hiệu lực kể từ ngày ký, gồm Lời nói đầu, 06 Chương và 32 Quy tắc.",
  "Điều lệ Liên đoàn Luật sư Việt Nam được phê duyệt bởi Quyết định số 856/QĐ-TTg ngày 19/07/2022, gồm 8 chương và 53 điều.",
  "Quy tắc 7: nghĩa vụ giữ bí mật thông tin của khách hàng kéo dài cả trong khi thực hiện dịch vụ pháp lý và sau khi kết thúc dịch vụ.",
  "Quy tắc 11 là các trường hợp luật sư phải từ chối khi tiếp nhận vụ việc; Quy tắc 13 phân biệt trường hợp có thể từ chối và phải từ chối khi đang thực hiện vụ việc.",
  "Quy tắc 15.4 có cơ chế đồng ý bằng văn bản trong một số trường hợp xung đột lợi ích, nhưng có các ngoại lệ không áp dụng.",
  "Đại hội đại biểu Luật sư toàn quốc: nhiệm kỳ 05 năm; hợp lệ lần đầu khi có ít nhất 2/3 đại biểu, lần hai khi có trên 1/2 đại biểu.",
  "Hội đồng Luật sư toàn quốc họp thường kỳ ít nhất 01 lần/năm; cuộc họp hợp lệ khi có ít nhất 2/3 số Ủy viên tham gia.",
  "Ban Thường vụ Liên đoàn có số lượng không vượt quá 21 luật sư và họp thường kỳ ít nhất 04 lần/năm.",
  "Luật sư không đóng phí thành viên: quá 06 đến dưới 12 tháng bị nhắc nhở lần thứ nhất; từ 12 đến dưới 18 tháng bị nhắc nhở lần thứ hai; từ 18 tháng trở lên bị kỷ luật xóa tên.",
  "Hình thức kỷ luật luật sư gồm khiển trách, cảnh cáo, tạm đình chỉ tư cách thành viên Đoàn từ 06 tháng đến 24 tháng, xóa tên khỏi danh sách luật sư của Đoàn.",
];

const examTraps = [
  "Không nhầm nghĩa vụ giữ bí mật thông tin chỉ tồn tại trong thời gian hợp đồng; Quy tắc 7.1 ghi cả sau khi kết thúc dịch vụ.",
  "Không nhầm Quy tắc 13.1 với 13.2: 13.1 là có thể từ chối, 13.2 là phải từ chối.",
  "Không nhầm mọi xung đột lợi ích đều tuyệt đối không được nhận; Quy tắc 15.4 có cơ chế đồng ý bằng văn bản nhưng loại trừ một số trường hợp.",
  "Không bỏ sót nhóm người thân trong Quy tắc 9.2, 15.3.4, 15.3.6: cha, mẹ, vợ, chồng, con, anh, chị, em.",
  "Không nhầm thù lao chỉ là mức tiền; Quy tắc 8 còn yêu cầu giải thích căn cứ tính, phương thức thanh toán và ghi trong hợp đồng dịch vụ pháp lý.",
  "Không nhầm Quyết định phê duyệt Điều lệ hiện hành: 856/QĐ-TTg năm 2022 thay thế Quyết định 1573/QĐ-BTP năm 2015.",
  "Không nhầm số điều của Điều lệ 2022: 53 điều.",
  "Không nhầm quorum Đại hội toàn quốc với Đại hội Đoàn: cấp Đoàn có lần triệu tập thứ ba không phụ thuộc số lượng, cấp toàn quốc trong Điều 6 chỉ quy định đến lần thứ hai.",
  "Không nhầm trên 1/2 với ít nhất 1/2; nhiều quy định trong Điều lệ dùng ngưỡng trên 1/2.",
  "Không nhầm Thẻ luật sư với Chứng chỉ hành nghề luật sư: Thẻ chứng nhận tư cách thành viên Đoàn và Liên đoàn.",
];

const configs = [
  {
    id: "bo-quy-tac",
    title: "Bộ Quy tắc Đạo đức và Ứng xử nghề nghiệp luật sư Việt Nam",
    shortTitle: "Bộ Quy tắc 2019",
    source: "Quyết định 201/QĐ-HĐLSTQ ngày 13/12/2019",
    file: "thi-luat-su-extracts/bo-quy-tac-full.md",
    itemPattern: /^### (Quy tắc \d+\..*)$/gm,
    numberPattern: /^Quy tắc (\d+)\./,
    kind: "Quy tắc",
    expected: 32,
  },
  {
    id: "dieu-le",
    title: "Điều lệ Liên đoàn Luật sư Việt Nam",
    shortTitle: "Điều lệ 2022",
    source: "Quyết định 856/QĐ-TTg ngày 19/07/2022",
    file: "thi-luat-su-extracts/dieu-le-full.md",
    itemPattern: /^### (Điều \d+\..*)$/gm,
    numberPattern: /^Điều (\d+)\./,
    kind: "Điều",
    expected: 53,
  },
];

const inlineArticleOverrides = {
  3: {
    title: "Điều 3. Nguyên tắc tổ chức, hoạt động",
    clause: "Liên đoàn Luật sư Việt Nam được tổ chức và hoạt động theo nguyên tắc tự quản, dân chủ, bình đẳng, thiểu số phục tùng đa số theo quy định của Điều lệ Liên đoàn Luật sư Việt Nam; chịu sự quản lý của Nhà nước theo quy định của pháp luật.",
  },
  18: {
    title: "Điều 18. Nguyên tắc tổ chức, hoạt động của Đoàn Luật sư",
    clause: "Đoàn Luật sư được tổ chức và hoạt động theo nguyên tắc dân chủ, bình đẳng, thiểu số phục tùng đa số; thực hiện tự quản trong hệ thống tổ chức thống nhất của Liên đoàn Luật sư Việt Nam theo quy định của Hiến pháp, pháp luật, Điều lệ Liên đoàn Luật sư Việt Nam và Nội quy Đoàn Luật sư; chịu sự quản lý của Nhà nước theo quy định của Hiến pháp, pháp luật.",
  },
  26: {
    title: "Điều 26. Văn phòng, các đơn vị chuyên môn và đơn vị trực thuộc của Đoàn Luật sư",
    clause: "Đoàn Luật sư có Văn phòng, các đơn vị chuyên môn và đơn vị trực thuộc Đoàn Luật sư. Cơ cấu tổ chức và người đứng đầu Văn phòng do Ban Chủ nhiệm Đoàn Luật sư quyết định. Việc thành lập, tổ chức, hoạt động của các đơn vị chuyên môn và đơn vị trực thuộc Đoàn Luật sư được thực hiện theo quy định của pháp luật, Điều lệ Liên đoàn Luật sư Việt Nam và Nội quy Đoàn Luật sư.",
  },
  28: {
    title: "Điều 28. Tư cách thành viên Liên đoàn Luật sư Việt Nam, Đoàn Luật sư của luật sư",
    clause: "Tất cả luật sư được công nhận theo quy định của pháp luật Việt Nam là thành viên của Đoàn Luật sư nơi mình gia nhập và là thành viên của Liên đoàn Luật sư Việt Nam.",
  },
  36: {
    title: "Điều 36. Chế độ tài chính",
    clause: "Liên đoàn Luật sư Việt Nam và các Đoàn Luật sư hoạt động theo nguyên tắc tự chủ về tài chính, tự trang trải bằng nguồn thu từ phí thành viên và các nguồn thu hợp pháp khác.",
  },
  47: {
    title: "Điều 47. Quan hệ của Liên đoàn Luật sư Việt Nam, Đoàn Luật sư với các cơ quan tiến hành tố tụng",
    clause: "Liên đoàn Luật sư Việt Nam, Đoàn Luật sư phối hợp chặt chẽ với các cơ quan tiến hành tố tụng ở trung ương và địa phương trong việc bảo đảm quyền, nghĩa vụ của luật sư khi tham gia tố tụng theo quy định của pháp luật.",
  },
  48: {
    title: "Điều 48. Quan hệ của Liên đoàn Luật sư Việt Nam, Đoàn Luật sư với Mặt trận Tổ quốc Việt Nam",
    clause: "Liên đoàn Luật sư Việt Nam là thành viên của Mặt trận Tổ quốc Việt Nam; Đoàn Luật sư là thành viên của Mặt trận Tổ quốc tỉnh, thành phố trực thuộc trung ương, có nghĩa vụ, quyền lợi theo quy định của Điều lệ Mặt trận Tổ quốc Việt Nam.",
  },
  49: {
    title: "Điều 49. Quan hệ của Liên đoàn Luật sư Việt Nam, Đoàn Luật sư với Hội Luật gia, các cơ quan, tổ chức khác",
    clause: "Liên đoàn Luật sư Việt Nam, Đoàn Luật sư phối hợp với Hội Luật gia, các cơ quan, tổ chức khác về những vấn đề liên quan đến tổ chức, hoạt động luật sư nhằm bảo vệ quyền, lợi ích hợp pháp của các thành viên Liên đoàn, tạo điều kiện thuận lợi cho hoạt động của Liên đoàn, Đoàn Luật sư và hoạt động hành nghề của luật sư.",
  },
  51: {
    title: "Điều 51. Quan hệ giữa Liên đoàn Luật sư Việt Nam, Đoàn Luật sư với tổ chức hành nghề luật sư",
    clause: "Liên đoàn Luật sư Việt Nam, Đoàn Luật sư phối hợp với cơ quan nhà nước có thẩm quyền tạo điều kiện thuận lợi cho luật sư hoạt động hành nghề trong tổ chức hành nghề luật sư; giám sát việc tuân thủ pháp luật của tổ chức hành nghề luật sư; thực hiện việc tôn vinh, khen thưởng đối với tổ chức hành nghề luật sư có thành tích xuất sắc trong hoạt động hành nghề luật sư.",
  },
};

function read(file) {
  return fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");
}

function normalizeBlocks(text) {
  return text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .filter((block) => !block.startsWith("---"))
    .filter((block) => !/^## Kiểm tra đầy đủ/.test(block))
    .filter((block) => !/^- (Quy tắc|Điều) \d+: Có mặt\.$/.test(block));
}

function normalizeMarkdown(markdown) {
  return markdown.replace(
    /^## (Chương [IVX]+)\n\n## ([A-ZĐÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ0-9 ,\-]+)$/gm,
    "## $1. $2",
  );
}

function sectionBetween(markdown, startHeading, endPattern) {
  const start = markdown.search(startHeading);
  if (start < 0) return [];
  const rest = markdown.slice(start).replace(startHeading, "").trim();
  const end = rest.search(endPattern);
  return normalizeBlocks(end >= 0 ? rest.slice(0, end) : rest);
}

function parseItems(config) {
  const markdown = normalizeMarkdown(read(config.file));
  const firstChapter = markdown.search(/^## Chương /m);
  const bodyMarkdown = firstChapter >= 0 ? markdown.slice(firstChapter) : markdown;
  const structurePattern = /^## (Chương .*)$|^### (Mục \d+\..*)$|^### ((Quy tắc|Điều) \d+\..*)$/gm;
  const matches = [...bodyMarkdown.matchAll(structurePattern)];
  const items = [];
  let currentChapter = "";
  let currentSection = "";

  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const rawTitle = (match[1] || match[2] || match[3]).trim();
    const start = match.index + match[0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : bodyMarkdown.search(/\n## Kiểm tra đầy đủ/);
    const body = bodyMarkdown.slice(start, end > start ? end : undefined).trim();
    const number = Number(rawTitle.match(config.numberPattern)?.[1] || 0);
    const inlineOverride = config.id === "dieu-le" ? inlineArticleOverrides[number] : null;
    const clauses = normalizeBlocks(body);
    if (inlineOverride) clauses.unshift(inlineOverride.clause);
    const type = getType(rawTitle);
    if (type === "chapter") {
      currentChapter = inlineOverride?.title || rawTitle;
      currentSection = "";
    }
    if (type === "section") {
      currentSection = rawTitle;
    }
    const idNumber = number || index + 1;
    items.push({
      id: `${config.id}-${slugType(type)}-${idNumber}`,
      number,
      type,
      title: inlineOverride?.title || rawTitle,
      source: number ? `${config.shortTitle}, ${config.kind} ${number}` : config.shortTitle,
      chapter: currentChapter,
      section: currentSection,
      clauses,
    });
  }

  const provisions = items.filter((item) => item.type === "provision");
  if (provisions.length !== config.expected) {
    throw new Error(`${config.title}: expected ${config.expected} provisions, got ${provisions.length}`);
  }

  return {
    id: config.id,
    title: config.title,
    shortTitle: config.shortTitle,
    source: config.source,
    items: [
      ...parseFrontMatter(config, markdown),
      ...items,
    ],
  };
}

function getType(title) {
  if (title.startsWith("Chương ")) return "chapter";
  if (title.startsWith("Mục ")) return "section";
  return "provision";
}

function slugType(type) {
  if (type === "chapter") return "chuong";
  if (type === "section") return "muc";
  return "muc-noi-dung";
}

function parseFrontMatter(config, markdown) {
  const front = [];
  const decision = sectionBetween(markdown, /^## Quyết định ban hành\n/m, /\n## Lời nói đầu/);
  if (decision.length) {
    front.push({
      id: `${config.id}-quyet-dinh`,
      number: 0,
      type: "front",
      title: "Quyết định ban hành",
      source: config.source,
      clauses: decision,
    });
  }

  const preamble = sectionBetween(markdown, /^## Lời nói đầu\n|^## LỜI NÓI ĐẦU\n/m, /\n## Chương|\n### Điều|\n### Quy tắc/);
  if (preamble.length) {
    front.push({
      id: `${config.id}-loi-noi-dau`,
      number: 0,
      type: "front",
      title: "Lời nói đầu",
      source: config.source,
      clauses: preamble,
    });
  }

  return front;
}

function provisionItems(documents) {
  return documents.flatMap((document) =>
    document.items
      .filter((item) => item.type === "provision")
      .map((item) => ({
        ...item,
        documentId: document.id,
        documentTitle: document.title,
        documentShortTitle: document.shortTitle,
      })),
  );
}

function contentItems(documents) {
  return documents.flatMap((document) =>
    document.items
      .filter((item) => (item.clauses || []).length)
      .map((item) => ({
        ...item,
        documentId: document.id,
        documentTitle: document.title,
        documentShortTitle: document.shortTitle,
      })),
  );
}

function sourceForItem(item) {
  if (item.type === "provision") {
    return `${item.documentShortTitle}, ${item.title.split(".")[0]}`;
  }
  return `${item.documentShortTitle}, ${item.title}`;
}

function compactText(value, max = 260) {
  const clean = String(value)
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const clipped = clean.slice(0, max);
  const breakAt = Math.max(clipped.lastIndexOf("."), clipped.lastIndexOf(";"), clipped.lastIndexOf(","));
  return `${clipped.slice(0, breakAt > 120 ? breakAt : max).trim()}...`;
}

function itemSummary(item) {
  return compactText((item.clauses || []).join(" "));
}

function firstClause(item) {
  return compactText((item.clauses || [])[0] || itemSummary(item));
}

function lastClause(item) {
  const clauses = item.clauses || [];
  return compactText(clauses[clauses.length - 1] || itemSummary(item));
}

function contextForItem(item) {
  return item.section || item.chapter || item.title;
}

function uniqueValues(values) {
  return [...new Set(values.filter(Boolean))];
}

function rotateOptions(rawOptions, correctIndex, seed) {
  const options = uniqueValues(rawOptions);
  const normalizedCorrect = options.indexOf(rawOptions[correctIndex]);
  const shift = seed % options.length;
  return {
    options: [...options.slice(shift), ...options.slice(0, shift)],
    answer: (normalizedCorrect - shift + options.length) % options.length,
  };
}

function buildFlashcards(documents) {
  const cards = contentItems(documents).map((item) => ({
    id: `fc-${item.id}`,
    documentId: item.documentId,
    chapter: item.chapter,
    source: sourceForItem(item),
    category: inferCategory(item),
    front: `${item.title} quy định nội dung gì?`,
    back: item.clauses.join("\n\n"),
  }));

  return [
    ...targetedFlashcards,
    ...cards,
    {
      id: "fc-ethics-effective-date",
      documentId: "bo-quy-tac",
      chapter: "Quyết định ban hành",
      source: "Quyết định 201/QĐ-HĐLSTQ",
      category: "timeline",
      front: "Bộ Quy tắc Đạo đức và Ứng xử nghề nghiệp luật sư Việt Nam có hiệu lực từ khi nào?",
      back: "Quyết định số 201/QĐ-HĐLSTQ có hiệu lực kể từ ngày ký: ngày 13 tháng 12 năm 2019.",
    },
    {
      id: "fc-charter-count",
      documentId: "dieu-le",
      chapter: "Điều khoản thi hành",
      source: "Điều lệ 2022, Điều 53",
      category: "timeline",
      front: "Điều lệ Liên đoàn Luật sư Việt Nam hiện hành gồm bao nhiêu chương, bao nhiêu điều?",
      back: "Điều lệ gồm 8 chương, 53 điều; được Đại hội đại biểu Luật sư toàn quốc lần thứ III thông qua ngày 26/12/2021 và có hiệu lực theo quyết định phê duyệt của cơ quan nhà nước có thẩm quyền.",
    },
  ];
}

const targetedFlashcards = [
  {
    id: "fc-target-conflict-definition",
    documentId: "bo-quy-tac",
    chapter: "Chương II. QUAN HỆ VỚI KHÁCH HÀNG",
    source: "Bộ Quy tắc 2019, Quy tắc 15.1",
    category: "definition",
    front: "Xung đột về lợi ích được hiểu là gì?",
    back: "Là trường hợp do ảnh hưởng từ quyền lợi của luật sư, nghĩa vụ của luật sư đối với khách hàng hiện tại, khách hàng cũ, bên thứ ba dẫn đến tình huống luật sư bị hạn chế hoặc có khả năng bị hạn chế trong việc bảo vệ tốt nhất quyền và lợi ích hợp pháp của khách hàng, nghĩa vụ giữ bí mật thông tin của khách hàng.",
  },
  {
    id: "fc-target-lawyer-card-definition",
    documentId: "dieu-le",
    chapter: "Chương IV. LUẬT SƯ THÀNH VIÊN",
    source: "Điều lệ 2022, Điều 31.1",
    category: "definition",
    front: "Thẻ luật sư chứng nhận tư cách gì?",
    back: "Thẻ luật sư là giấy chứng nhận tư cách thành viên của Đoàn Luật sư và thành viên của Liên đoàn Luật sư Việt Nam.",
  },
  {
    id: "fc-target-vbf-name",
    documentId: "dieu-le",
    chapter: "Chương I. QUY ĐỊNH CHUNG",
    source: "Điều lệ 2022, Điều 2.3",
    category: "definition",
    front: "Tên giao dịch quốc tế của Liên đoàn Luật sư Việt Nam là gì?",
    back: "Tên giao dịch quốc tế là Vietnam Bar Federation, viết tắt là VBF.",
  },
  {
    id: "fc-target-confidential-duty",
    documentId: "bo-quy-tac",
    chapter: "Chương II. QUAN HỆ VỚI KHÁCH HÀNG",
    source: "Bộ Quy tắc 2019, Quy tắc 7.1-7.2",
    category: "duty",
    front: "Nghĩa vụ giữ bí mật thông tin của khách hàng gồm những điểm nào?",
    back: "Luật sư phải giữ bí mật thông tin của khách hàng khi thực hiện dịch vụ pháp lý và sau khi kết thúc dịch vụ đó, trừ trường hợp được khách hàng đồng ý hoặc theo quy định pháp luật. Luật sư còn phải yêu cầu đồng nghiệp liên quan và nhân viên trong tổ chức hành nghề cam kết không tiết lộ bí mật thông tin mà họ biết được.",
  },
  {
    id: "fc-target-fee-duty",
    documentId: "bo-quy-tac",
    chapter: "Chương II. QUAN HỆ VỚI KHÁCH HÀNG",
    source: "Bộ Quy tắc 2019, Quy tắc 8",
    category: "duty",
    front: "Khi thỏa thuận thù lao, luật sư phải làm gì?",
    back: "Luật sư phải giải thích căn cứ tính thù lao, phương thức thanh toán; thông báo rõ ràng mức thù lao, chi phí cho khách hàng; mức thù lao, chi phí phải được ghi trong hợp đồng dịch vụ pháp lý.",
  },
  {
    id: "fc-target-client-prohibitions",
    documentId: "bo-quy-tac",
    chapter: "Chương II. QUAN HỆ VỚI KHÁCH HÀNG",
    source: "Bộ Quy tắc 2019, Quy tắc 9",
    category: "prohibition",
    front: "Nêu các nhóm việc luật sư không được làm trong quan hệ với khách hàng.",
    back: "Các nhóm chính gồm: nhận/chiếm giữ/sử dụng tiền, tài sản trái thỏa thuận; gợi ý khách hàng tặng tài sản/lợi ích; nhận lợi ích từ người thứ ba gây hại khách hàng; lợi dụng tình huống xấu để tăng thù lao; dùng thông tin vụ việc để mưu cầu lợi ích không chính đáng; ám chỉ quan hệ cá nhân với cơ quan/người có thẩm quyền; làm khách hàng nhầm lẫn về năng lực; hứa bảo đảm kết quả ngoài khả năng; quan hệ tình cảm nam nữ bất chính với khách hàng; lạm dụng chức danh khác ngoài luật sư.",
  },
  {
    id: "fc-target-conflict-prohibition",
    documentId: "bo-quy-tac",
    chapter: "Chương II. QUAN HỆ VỚI KHÁCH HÀNG",
    source: "Bộ Quy tắc 2019, Quy tắc 15.3-15.4",
    category: "prohibition",
    front: "Trong xung đột lợi ích, cơ chế đồng ý bằng văn bản không áp dụng cho trường hợp nào?",
    back: "Luật sư vẫn có thể nhận/thực hiện một số vụ việc tại Quy tắc 15.3 nếu có sự đồng ý bằng văn bản của khách hàng, trừ: trường hợp bị cấm theo pháp luật; vụ án, vụ việc tố tụng, khiếu nại hành chính, trọng tài, hòa giải thương mại; và trường hợp luật sư đã tham gia giải quyết với tư cách người tiến hành tố tụng, cán bộ/công chức khác, trọng tài viên, hòa giải viên.",
  },
  {
    id: "fc-target-congress-timeline",
    documentId: "dieu-le",
    chapter: "Chương II. CƠ CẤU TỔ CHỨC CỦA LIÊN ĐOÀN LUẬT SƯ VIỆT NAM",
    source: "Điều lệ 2022, Điều 6.1 và 6.4",
    category: "timeline",
    front: "Đại hội đại biểu Luật sư toàn quốc có nhiệm kỳ, thời hạn triệu tập lại và điều kiện hợp lệ như thế nào?",
    back: "Đại hội được triệu tập theo nhiệm kỳ 05 năm một lần. Nếu lần thứ nhất không đủ 2/3 đại biểu được triệu tập tham dự thì trong 30 ngày phải triệu tập lần thứ hai. Lần thứ hai hợp lệ khi có trên 1/2 số đại biểu được triệu tập tham dự.",
  },
  {
    id: "fc-target-standing-committee-authority",
    documentId: "dieu-le",
    chapter: "Chương II. CƠ CẤU TỔ CHỨC CỦA LIÊN ĐOÀN LUẬT SƯ VIỆT NAM",
    source: "Điều lệ 2022, Điều 8.4 và 8.6",
    category: "authority",
    front: "Ban Thường vụ Liên đoàn do ai bầu, tối đa bao nhiêu luật sư, họp định kỳ thế nào?",
    back: "Ban Thường vụ Liên đoàn do Hội đồng Luật sư toàn quốc bầu trong số Ủy viên Hội đồng; gồm Chủ tịch, các Phó Chủ tịch và các Ủy viên; số lượng do Hội đồng quyết định và không vượt quá 21 luật sư. Ban Thường vụ họp thường kỳ ít nhất 04 lần trong 01 năm.",
  },
  {
    id: "fc-target-fee-timeline",
    documentId: "dieu-le",
    chapter: "Chương V. TÀI CHÍNH, TÀI SẢN",
    source: "Điều lệ 2022, Điều 39.5",
    category: "timeline",
    front: "Luật sư không đóng phí thành viên bị xử lý theo các mốc nào?",
    back: "Quá 06 tháng đến dưới 12 tháng: nhắc nhở lần thứ nhất hoặc hình thức khác. Từ 12 tháng đến dưới 18 tháng: nhắc nhở lần thứ hai hoặc hình thức khác. Từ 18 tháng trở lên: bị xử lý kỷ luật bằng hình thức xóa tên khỏi danh sách luật sư của Liên đoàn Luật sư Việt Nam, Đoàn Luật sư.",
  },
  {
    id: "fc-target-discipline-authority",
    documentId: "dieu-le",
    chapter: "Chương VI. KHEN THƯỞNG, KỶ LUẬT, KHIẾU NẠI, TỐ CÁO",
    source: "Điều lệ 2022, Điều 42.1-42.2",
    category: "authority",
    front: "Các hình thức kỷ luật luật sư là gì và cơ quan nào xử lý?",
    back: "Hình thức kỷ luật gồm: khiển trách; cảnh cáo; tạm đình chỉ tư cách thành viên Đoàn Luật sư từ 06 tháng đến 24 tháng; xóa tên khỏi danh sách luật sư của Đoàn Luật sư. Ban Chủ nhiệm Đoàn Luật sư có thẩm quyền xử lý kỷ luật trên cơ sở đề nghị của Hội đồng khen thưởng, kỷ luật của Đoàn Luật sư.",
  },
];

function inferCategory(item) {
  const text = `${item.title} ${item.clauses.join(" ")}`.toLowerCase();
  if (/không được|không được làm|bị cấm|từ chối/.test(text)) return "prohibition";
  if (/nghĩa vụ|phải|có trách nhiệm/.test(text)) return "duty";
  if (/ngày|năm|tháng|nhiệm kỳ|thời hạn|lần/.test(text)) return "timeline";
  if (/hội đồng|ban thường vụ|chủ tịch|ban chủ nhiệm|thủ tướng|bộ tư pháp|đại hội/.test(text)) return "authority";
  if (/là |gồm|được hiểu|tư cách|địa vị/.test(text)) return "definition";
  return "general";
}

const quizQuestions = [
  {
    id: "quiz-trick-ethics-year",
    documentId: "bo-quy-tac",
    question: "Mốc nào gắn đúng với Quyết định ban hành Bộ Quy tắc Đạo đức và Ứng xử nghề nghiệp luật sư Việt Nam?",
    options: ["13/12/2019", "19/07/2022", "20/07/2011", "28/08/2015"],
    answer: 0,
    explanation: "Bộ Quy tắc được ban hành kèm Quyết định số 201/QĐ-HĐLSTQ ngày 13/12/2019. Các mốc còn lại dễ nhầm với Điều lệ hoặc văn bản cũ.",
    source: "Quyết định 201/QĐ-HĐLSTQ ngày 13/12/2019",
  },
  {
    id: "quiz-trick-ethics-count",
    documentId: "bo-quy-tac",
    question: "Cặp số nào đúng với cấu trúc Bộ Quy tắc trong quyết định ban hành?",
    options: ["06 Chương và 32 Quy tắc", "08 Chương và 53 Điều", "06 Chương và 31 Quy tắc", "05 Chương và 32 Quy tắc"],
    answer: 0,
    explanation: "Điều 1 của Quyết định ban hành ghi Bộ Quy tắc gồm Lời nói đầu, 06 Chương và 32 Quy tắc.",
    source: "Quyết định 201/QĐ-HĐLSTQ, Điều 1",
  },
  {
    id: "quiz-trick-ethics-decision",
    documentId: "bo-quy-tac",
    question: "Bộ Quy tắc Đạo đức và Ứng xử nghề nghiệp luật sư Việt Nam được ban hành kèm quyết định nào?",
    options: ["Quyết định số 856/QĐ-TTg", "Quyết định số 201/QĐ-HĐLSTQ", "Quyết định số 1573/QĐ-BTP", "Quyết định số 27/QĐ-HĐLSTQ"],
    answer: 1,
    explanation: "Văn bản ban hành Bộ Quy tắc là Quyết định số 201/QĐ-HĐLSTQ của Hội đồng Luật sư toàn quốc.",
    source: "Quyết định 201/QĐ-HĐLSTQ ngày 13/12/2019",
  },
  {
    id: "quiz-trick-charter-decision",
    documentId: "dieu-le",
    question: "Điều lệ Liên đoàn Luật sư Việt Nam hiện hành trong tài liệu được phê duyệt bởi quyết định nào?",
    options: ["Quyết định số 201/QĐ-HĐLSTQ", "Quyết định số 1573/QĐ-BTP", "Quyết định số 856/QĐ-TTg", "Nghị quyết số 11/NQ-HĐLSTQ"],
    answer: 2,
    explanation: "Điều lệ được kèm theo Quyết định số 856/QĐ-TTg ngày 19/07/2022 của Thủ tướng Chính phủ.",
    source: "Điều lệ 2022, phần đầu văn bản",
  },
  {
    id: "quiz-trick-charter-count",
    documentId: "dieu-le",
    question: "Điều lệ Liên đoàn Luật sư Việt Nam hiện hành gồm bao nhiêu chương và bao nhiêu điều?",
    options: ["06 chương, 32 điều", "08 chương, 53 điều", "08 chương, 51 điều", "06 chương, 53 điều"],
    answer: 1,
    explanation: "Điều 53.1 ghi Điều lệ gồm 8 chương, 53 điều.",
    source: "Điều lệ 2022, Điều 53.1",
  },
  {
    id: "quiz-ethics-7",
    documentId: "bo-quy-tac",
    question: "Theo Quy tắc 7.1, nghĩa vụ giữ bí mật thông tin của khách hàng kéo dài đến khi nào?",
    options: ["Chỉ trong thời gian hợp đồng dịch vụ pháp lý", "Đến khi vụ việc kết thúc", "Khi thực hiện dịch vụ pháp lý và sau khi đã kết thúc dịch vụ đó, trừ trường hợp được khách hàng đồng ý hoặc theo quy định pháp luật", "Chỉ khi khách hàng yêu cầu bằng văn bản"],
    answer: 2,
    explanation: "Quy tắc 7.1 ghi rõ luật sư giữ bí mật thông tin khi thực hiện dịch vụ pháp lý và sau khi đã kết thúc dịch vụ đó, trừ trường hợp được khách hàng đồng ý hoặc theo quy định của pháp luật.",
    source: "Bộ Quy tắc 2019, Quy tắc 7.1",
  },
  {
    id: "quiz-ethics-13",
    documentId: "bo-quy-tac",
    question: "Nhóm nào trong Quy tắc 13 là trường hợp luật sư phải từ chối tiếp tục thực hiện vụ việc?",
    options: ["Khách hàng không chấp nhận ý kiến tư vấn đúng pháp luật", "Có căn cứ xác định khách hàng sử dụng dịch vụ pháp lý để thực hiện hành vi vi phạm điều cấm của pháp luật, trái đạo đức", "Khách hàng vi phạm cam kết hợp đồng mà các bên không thể thỏa thuận", "Có căn cứ xác định khách hàng đã lừa dối luật sư"],
    answer: 1,
    explanation: "Quy tắc 13.2.1 là trường hợp phải từ chối. Các lựa chọn còn lại thuộc nhóm có thể từ chối tại Quy tắc 13.1.",
    source: "Bộ Quy tắc 2019, Quy tắc 13.1-13.2",
  },
  {
    id: "quiz-ethics-15",
    documentId: "bo-quy-tac",
    question: "Theo Quy tắc 15.4, trường hợp nào vẫn không được nhận/thực hiện dù có sự đồng ý bằng văn bản của khách hàng?",
    options: ["Vụ việc tư vấn thông thường không liên quan tố tụng", "Vụ án, vụ việc tố tụng", "Vụ việc không có quyền lợi đối lập", "Vụ việc của khách hàng mới không liên quan khách hàng cũ"],
    answer: 1,
    explanation: "Quy tắc 15.4.2 loại trừ các vụ án, vụ việc tố tụng, khiếu nại hành chính, trọng tài, hòa giải thương mại khỏi cơ chế đồng ý bằng văn bản.",
    source: "Bộ Quy tắc 2019, Quy tắc 15.4.2",
  },
  {
    id: "quiz-charter-6",
    documentId: "dieu-le",
    question: "Đại hội đại biểu Luật sư toàn quốc được triệu tập theo nhiệm kỳ bao lâu một lần?",
    options: ["03 năm một lần", "04 năm một lần", "05 năm một lần", "Hằng năm"],
    answer: 2,
    explanation: "Điều 6.1 quy định Đại hội đại biểu Luật sư toàn quốc do Hội đồng Luật sư toàn quốc triệu tập theo nhiệm kỳ 05 năm một lần, trừ trường hợp bất khả kháng.",
    source: "Điều lệ 2022, Điều 6.1",
  },
  {
    id: "quiz-charter-8",
    documentId: "dieu-le",
    question: "Ban Thường vụ Liên đoàn có số lượng không vượt quá bao nhiêu luật sư?",
    options: ["15", "21", "25", "32"],
    answer: 1,
    explanation: "Điều 8.4 quy định số lượng Ủy viên Ban Thường vụ Liên đoàn do Hội đồng Luật sư toàn quốc quyết định và không vượt quá 21 luật sư.",
    source: "Điều lệ 2022, Điều 8.4",
  },
  {
    id: "quiz-charter-39",
    documentId: "dieu-le",
    question: "Theo Điều 39.5, luật sư không đóng phí thành viên từ bao lâu trở lên thì bị kỷ luật xóa tên?",
    options: ["Từ 06 tháng trở lên", "Từ 12 tháng trở lên", "Từ 18 tháng trở lên", "Từ 24 tháng trở lên"],
    answer: 2,
    explanation: "Điều 39.5 quy định từ 18 tháng trở lên thì bị kỷ luật bằng hình thức xóa tên khỏi danh sách luật sư của Liên đoàn Luật sư Việt Nam, Đoàn Luật sư.",
    source: "Điều lệ 2022, Điều 39.5",
  },
  {
    id: "quiz-charter-42",
    documentId: "dieu-le",
    question: "Hình thức tạm đình chỉ tư cách thành viên Đoàn đối với luật sư có thời hạn nào?",
    options: ["03 tháng đến 12 tháng", "06 tháng đến 24 tháng", "12 tháng đến 36 tháng", "Không quy định thời hạn"],
    answer: 1,
    explanation: "Điều 42.1 quy định tạm đình chỉ tư cách thành viên Đoàn Luật sư từ 06 tháng đến 24 tháng.",
    source: "Điều lệ 2022, Điều 42.1",
  },
];

function buildQuizQuestions(documents) {
  return [
    ...quizQuestions,
    ...buildCoverageQuizQuestions(contentItems(documents)),
  ];
}

function buildCoverageQuizQuestions(items) {
  return items.map((item, index) => {
    const distractors = pickDistractors(items, index, item.documentId);
    const style = index % 5;
    if (style === 1) return buildReverseLookupQuiz(item, distractors, index);
    if (style === 2) return buildSourceLookupQuiz(item, distractors, index);
    if (style === 3) return buildNotCorrectQuiz(item, distractors, index);
    if (style === 4) return buildStructureQuiz(item, items, index);
    return buildContentQuiz(item, distractors, index);
  });
}

function buildContentQuiz(item, distractors, index) {
  const rotated = rotateOptions([itemSummary(item), ...distractors.map(itemSummary)], 0, index);
  return {
    id: `quiz-cover-${item.id}`,
    documentId: item.documentId,
    question: `Theo ${sourceForItem(item)}, nội dung nào sau đây là đúng?`,
    options: rotated.options,
    answer: rotated.answer,
    explanation: `Đáp án đúng được trích từ ${sourceForItem(item)}.`,
    source: sourceForItem(item),
  };
}

function buildReverseLookupQuiz(item, distractors, index) {
  const prompt = firstClause(item);
  const rotated = rotateOptions([item.title, ...distractors.map((entry) => entry.title)], 0, index);
  return {
    id: `quiz-cover-${item.id}`,
    documentId: item.documentId,
    question: `Nội dung sau thuộc mục nào: "${prompt}"`,
    options: rotated.options,
    answer: rotated.answer,
    explanation: `Nội dung này thuộc ${sourceForItem(item)}.`,
    source: sourceForItem(item),
  };
}

function buildSourceLookupQuiz(item, distractors, index) {
  const rotated = rotateOptions([sourceForItem(item), ...distractors.map(sourceForItem)], 0, index);
  return {
    id: `quiz-cover-${item.id}`,
    documentId: item.documentId,
    question: `Dẫn chiếu nào phù hợp với nội dung: "${firstClause(item)}"`,
    options: rotated.options,
    answer: rotated.answer,
    explanation: `Dẫn chiếu đúng là ${sourceForItem(item)}.`,
    source: sourceForItem(item),
  };
}

function buildNotCorrectQuiz(item, distractors, index) {
  const rawOptions = [
    `${item.title} thuộc ${sourceForItem(distractors[0])}.`,
    `${item.title} thuộc ${sourceForItem(item)}.`,
    `${item.title} nằm trong ${contextForItem(item)}.`,
    `${item.title} được trích từ văn bản ${item.documentTitle}.`,
  ];
  const rotated = rotateOptions(rawOptions, 0, index);
  return {
    id: `quiz-cover-${item.id}`,
    documentId: item.documentId,
    question: `Nhận định nào KHÔNG đúng về ${item.title}?`,
    options: rotated.options,
    answer: rotated.answer,
    explanation: `Phương án sai gắn ${item.title} với nhầm nguồn ${sourceForItem(distractors[0])}. Nguồn đúng là ${sourceForItem(item)}.`,
    source: sourceForItem(item),
  };
}

function buildStructureQuiz(item, items, index) {
  const correct = contextForItem(item);
  const alternatives = uniqueValues(items.map(contextForItem).filter((value) => value !== correct));
  const rawOptions = [correct, ...alternatives.slice(index % Math.max(alternatives.length, 1), index % Math.max(alternatives.length, 1) + 3)];
  while (rawOptions.length < 4 && alternatives.length) {
    rawOptions.push(alternatives[(rawOptions.length + index) % alternatives.length]);
  }
  const rotated = rotateOptions(rawOptions, 0, index);
  return {
    id: `quiz-cover-${item.id}`,
    documentId: item.documentId,
    question: `${item.title} nằm trong phần/chương nào?`,
    options: rotated.options,
    answer: rotated.answer,
    explanation: `${item.title} thuộc ${contextForItem(item)}.`,
    source: sourceForItem(item),
  };
}

function pickDistractors(items, index, documentId) {
  const sameDocument = items.filter((item, itemIndex) => itemIndex !== index && item.documentId === documentId);
  const fallback = items.filter((item, itemIndex) => itemIndex !== index);
  const pool = sameDocument.length >= 3 ? sameDocument : fallback;
  const offsets = [1, Math.floor(pool.length / 3) || 2, Math.floor((pool.length * 2) / 3) || 3];
  const picked = [];
  for (const offset of offsets) {
    const candidate = pool[(index + offset) % pool.length];
    if (candidate && !picked.includes(candidate)) picked.push(candidate);
  }
  for (const candidate of pool) {
    if (picked.length >= 3) break;
    if (!picked.includes(candidate)) picked.push(candidate);
  }
  return picked.slice(0, 3);
}

const trueFalseQuestions = [
  {
    id: "tf-ethics-secret",
    documentId: "bo-quy-tac",
    statement: "Luật sư chỉ phải giữ bí mật thông tin của khách hàng trong thời gian thực hiện dịch vụ pháp lý.",
    answer: false,
    explanation: "Sai. Quy tắc 7.1 yêu cầu giữ bí mật cả khi thực hiện dịch vụ pháp lý và sau khi đã kết thúc dịch vụ đó.",
    source: "Bộ Quy tắc 2019, Quy tắc 7.1",
  },
  {
    id: "tf-ethics-advertising",
    documentId: "bo-quy-tac",
    statement: "Luật sư được quảng cáo dịch vụ nhưng không được cung cấp thông tin không có thật hoặc gây hiểu nhầm.",
    answer: true,
    explanation: "Đúng. Quy tắc 32.1 cấm thông tin không có thật hoặc gây hiểu nhầm khi quảng cáo hoạt động hành nghề luật sư.",
    source: "Bộ Quy tắc 2019, Quy tắc 32.1",
  },
  {
    id: "tf-ethics-court",
    documentId: "bo-quy-tac",
    statement: "Phản ứng tiêu cực bằng hành vi tự ý bỏ về khi tham gia tố tụng là hành vi luật sư không được làm.",
    answer: true,
    explanation: "Đúng. Quy tắc 28.2 quy định hành vi này thuộc nhóm việc luật sư không được làm trong quan hệ với cơ quan/người tiến hành tố tụng.",
    source: "Bộ Quy tắc 2019, Quy tắc 28.2",
  },
  {
    id: "tf-charter-vbf",
    documentId: "dieu-le",
    statement: "Tên giao dịch quốc tế của Liên đoàn Luật sư Việt Nam là Vietnam Bar Federation, viết tắt là VBF.",
    answer: true,
    explanation: "Đúng. Điều 2.3 quy định tên giao dịch quốc tế là Vietnam Bar Federation, viết tắt VBF.",
    source: "Điều lệ 2022, Điều 2.3",
  },
  {
    id: "tf-charter-congress",
    documentId: "dieu-le",
    statement: "Đại hội đại biểu Luật sư toàn quốc lần triệu tập thứ hai hợp lệ khi có đúng 1/2 số đại biểu được triệu tập tham dự.",
    answer: false,
    explanation: "Sai. Điều 6.4 dùng ngưỡng trên 1/2 số đại biểu được triệu tập tham dự.",
    source: "Điều lệ 2022, Điều 6.4",
  },
  {
    id: "tf-charter-card",
    documentId: "dieu-le",
    statement: "Thẻ luật sư là giấy chứng nhận tư cách thành viên Đoàn Luật sư và Liên đoàn Luật sư Việt Nam.",
    answer: true,
    explanation: "Đúng. Điều 31.1 quy định Thẻ luật sư là giấy chứng nhận tư cách thành viên Đoàn Luật sư và thành viên Liên đoàn.",
    source: "Điều lệ 2022, Điều 31.1",
  },
];

function buildTrueFalseQuestions(documents) {
  return [
    ...trueFalseQuestions,
    ...buildCoverageTrueFalseQuestions(contentItems(documents)),
  ];
}

function buildCoverageTrueFalseQuestions(items) {
  return items.flatMap((item, index) => {
    const other = pickDistractors(items, index, item.documentId)[0];
    return [
      {
        id: `tf-cover-true-${item.id}`,
        documentId: item.documentId,
        statement: `${item.title}: ${itemSummary(item)}`,
        answer: true,
        explanation: `Đúng. Nội dung này được trích từ ${sourceForItem(item)}.`,
        source: sourceForItem(item),
      },
      {
        id: `tf-cover-false-${item.id}`,
        documentId: item.documentId,
        statement: `${item.title}: ${itemSummary(other)}`,
        answer: false,
        explanation: `Sai. Câu này ghép ${item.title} với nội dung thuộc ${sourceForItem(other)}.`,
        source: sourceForItem(item),
      },
    ];
  });
}

const documents = configs.map(parseItems);

const data = {
  documents,
  learning: {
    flashcards: buildFlashcards(documents),
    quiz: buildQuizQuestions(documents),
    trueFalse: buildTrueFalseQuestions(documents),
  },
  examFacts,
  examTraps,
  sources: [
    {
      title: "Bộ Quy tắc Đạo đức và Ứng xử nghề nghiệp luật sư Việt Nam",
      path: "../thi-luat-su/Bo-Quy-tac-Dao-duc-va-Ung-xu-nghe-nghiep-luat-su-Viet-Nam.pdf",
      note: "Trích xuất từ PDF cục bộ, đối chiếu văn bản pháp luật toàn văn.",
    },
    {
      title: "Điều lệ Liên đoàn Luật sư Việt Nam",
      path: "../thi-luat-su/Dieu-le-Lien-doan-Luat-su-Viet-Nam.pdf",
      note: "Trích xuất từ PDF cục bộ, đối chiếu Công báo Chính phủ Quyết định 856/QĐ-TTg.",
    },
  ],
};

const output = `window.STUDY_DATA = ${JSON.stringify(data, null, 2)};\n`;
fs.writeFileSync(path.join(ROOT, "thi-luat-su-study/content.js"), output);
