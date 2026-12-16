// Nhãn tình huống của từng công thức Color Bank, cho bộ lọc ở ColorsIndex. Chữ của nhãn: colorBank.filter trong app/content.ts.
// Chỉ gắn điều description_vi của công thức có nêu; mô tả đổi thì xem lại nhãn. Không đặt trong presets.json vì file đó thuộc lõi đồng bộ với App.

const SCENES: Record<string, readonly string[]> = {
  "pp-001": ["daily", "golden"],
  "pp-002": ["portrait", "street", "landscape"],
  "pp-015": ["portrait", "daily"],
  "pp-025": [], // chỉ nói "kể chuyện bằng hình ảnh"
  "pp-027": ["day"],
  "pp-053": ["golden"],
  "pp-055": ["landscape"],
  "pp-056": ["festive"],
  "pp-057": ["portrait", "festive"],
  "pp-059": ["street", "daily", "overcast"],
  "pp-060": ["street", "food", "day"],
  "pp-061": ["indoor", "lamp"],
  "pp-063": ["food", "lamp", "night"],
  "pp-066": ["portrait", "golden", "backlit"],
  "pp-072": ["portrait", "street"],
  "pp-074": ["portrait", "indoor", "window"],
  "pp-075": ["portrait", "indoor", "fashion"],
  "pp-078": ["landscape", "daily"],
  "pp-079": ["food", "day", "window"],
  "pp-044": [], // mô phỏng phim, không nêu cảnh
  "pp-045": ["live"],
  "pp-046": ["live"],
  "pp-047": ["live"],
  "pp-048": ["portrait", "day", "overcast"],
  "pp-049": ["daily", "day"],
  "pp-050": ["fashion"],
  "pp-051": ["landscape", "backlit"],
  "pp-052": ["harsh"],
  "pp-068": ["street"],
  "pp-071": ["street", "fashion"],
  "pp-073": ["window"],
  "pp-080": ["landscape", "daily"],
  "pp-081": [], // S-Log3 để chỉnh màu về sau
  "pp-009": ["street"],
  "pp-054": ["landscape", "daily"],
  "pp-058": ["portrait", "landscape", "overcast"],
  "pp-062": ["street", "night"],
  "pp-067": ["landscape", "overcast"],
  "pp-076": ["street", "landscape", "night"],
  "pp-077": ["street", "daily", "overcast"],
  "pp-082": ["street", "daily", "overcast"],
  "pp-064": ["street"],
  "pp-065": ["portrait"],
  "pp-069": ["street", "harsh"],
  "pp-070": ["night"],
};

export const SCENE_IDS = Object.keys(SCENES);

export function recipeScenes(id: string): readonly string[] {
  return SCENES[id] ?? [];
}
