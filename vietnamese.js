(function (root) {
  const TONE_GROUPS = [
    "aàáảãạ", "ăằắẳẵặ", "âầấẩẫậ",
    "eèéẻẽẹ", "êềếểễệ",
    "iìíỉĩị",
    "oòóỏõọ", "ôồốổỗộ", "ơờớởỡợ",
    "uùúủũụ", "ưừứửữự",
    "yỳýỷỹỵ",
  ];

  const TONE_LOOKUP = {};
  TONE_GROUPS.forEach((group) => {
    [group, group.toUpperCase()].forEach((g) => {
      [...g].forEach((ch, tone) => {
        TONE_LOOKUP[ch] = { group: g, tone };
      });
    });
  });

  const TONE_STYLE = "old";

  function moveTone(from, to) {
    const src = TONE_LOOKUP[from];
    const dst = TONE_LOOKUP[to];
    if (!src || !dst || src.tone === 0) return null;
    return [dst.group[src.tone], src.group[0]];
  }

  const NEW_TO_OLD = /(?<![qQ])([oO])([àáảãạèéẻẽẹÀÁẢÃẠÈÉẺẼẸ])(?!\p{L})|(?<![qQ])([uU])([ỳýỷỹỵỲÝỶỸỴ])(?!\p{L})/gu;
  const OLD_TO_NEW = /(?<![qQ])([òóỏõọÒÓỎÕỌ])([aeAE])(?!\p{L})|(?<![qQ])([ùúủũụÙÚỦŨỤ])([yY])(?!\p{L})/gu;

  function normalizeVietnamese(str) {
    if (typeof str !== "string") return str;
    let s = str.normalize("NFC").trim().replace(/\s+/g, " ");

    if (TONE_STYLE === "old") {
      s = s.replace(NEW_TO_OLD, (m, o, a, u, y) => {
        const [first, second] = o ? [o, a] : [u, y];
        const moved = moveTone(second, first);
        return moved ? moved[0] + moved[1] : m;
      });
    } else {
      s = s.replace(OLD_TO_NEW, (m, o, a, u, y) => {
        const [first, second] = o ? [o, a] : [u, y];
        const moved = moveTone(first, second);
        return moved ? moved[1] + moved[0] : m;
      });
    }
    return s;
  }

  function removeDiacritics(str) {
    return str
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D");
  }

  const LETTER_VARIANTS = {
    a: "aàáảãạăằắẳẵặâầấẩẫậ",
    e: "eèéẻẽẹêềếểễệ",
    i: "iìíỉĩị",
    o: "oòóỏõọôồốổỗộơờớởỡợ",
    u: "uùúủũụưừứửữự",
    y: "yỳýỷỹỵ",
    d: "dđ",
  };

  function buildSearchPattern(query) {
    const base = removeDiacritics(normalizeVietnamese(query)).toLowerCase();
    return [...base]
      .map((ch) => {
        const variants = LETTER_VARIANTS[ch];
        if (variants) {
          return `[${variants}${variants.toUpperCase()}]`;
        }
        return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      })
      .join("");
  }

  const api = { normalizeVietnamese, removeDiacritics, buildSearchPattern };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.VN = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
