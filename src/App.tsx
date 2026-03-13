import React, { useState, useEffect } from "react";

// --- 디자인 및 폰트 시스템 ---
const InjectStyles = () => {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.tailwindcss.com";
    document.head.appendChild(script);

    const style = document.createElement("style");
    style.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=Libre+Bodoni:wght@400..700&display=swap');
      @font-face { 
        font-family: 'NanumSquare'; 
        src: url('https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_two@1.0/NanumSquare.woff') format('woff'); 
      }
      
      body { 
        font-family: 'NanumSquare', sans-serif !important; 
        background-color: #ffffff; 
        color: #444444; 
      }
      
      .font-bodoni { font-family: 'Libre Bodoni', serif !important; font-style: normal !important; }
      
      .soft-card {
        border: 1px solid #f1f5f9;
        border-radius: 1.5rem;
        background-color: #ffffff;
      }
      
      .soft-input {
        border: 1px solid #f1f5f9;
        border-radius: 1rem;
        background-color: #f8fafc;
        outline: none;
      }
      .soft-input:focus { border-color: #1a1a1a; background-color: #ffffff; }

      .meal-input { 
        background-color: transparent !important; 
        border-bottom: 1px solid #f1f5f9 !important; 
        border-radius: 0 !important;
        font-size: 11px;
      }
      
      .btn-minimal {
        background-color: #1a1a1a;
        color: #ffffff;
        border-radius: 1rem;
        font-size: 12px;
        font-weight: 700;
        transition: opacity 0.2s;
      }
      .btn-minimal:hover { opacity: 0.8; }
      
      * { font-style: normal !important; }
    `;
    document.head.appendChild(style);
  }, []);
  return null;
};

// --- 로직 유틸리티 ---
const getChosung = (str: any) => {
  const cho = [
    "ㄱ",
    "ㄲ",
    "ㄴ",
    "ㄷ",
    "ㄸ",
    "ㄹ",
    "ㅁ",
    "ㅂ",
    "ㅃ",
    "ㅅ",
    "ㅆ",
    "ㅇ",
    "ㅈ",
    "ㅉ",
    "ㅊ",
    "ㅋ",
    "ㅌ",
    "ㅍ",
    "ㅎ",
  ];
  let result = "";
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i) - 44032;
    if (code > -1 && code < 11172) result += cho[Math.floor(code / 588)];
    else result += str.charAt(i);
  }
  return result;
};

const FiLink = () => (
  <svg
    stroke="currentColor"
    fill="none"
    strokeWidth="2"
    viewBox="0 0 24 24"
    height="1em"
    width="1em"
    xmlns="http://www.w3.org/2000/svg"
    className="inline-block"
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
  </svg>
);

const getLocal = (key: any, def: any) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : def;
  } catch {
    return def;
  }
};
const setLocal = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};
const ensureArray = (v, fallback = []) =>
  Array.isArray(v) ? v : v == null ? fallback : [v];

function MealItem({ meal, idx, dateKey, plans, setPlans, menus }) {
  const [showSuggest, setShowSuggest] = useState(false);
  const suggestions = meal.trim()
    ? menus
        .filter((m) => {
          const target = m.name.toLowerCase();
          const search = meal.toLowerCase();
          return target.includes(search) || getChosung(target).includes(search);
        })
        .map((m) => m.name)
    : [];

  return (
    <div className="relative mb-2">
      <input
        className="meal-input w-full p-1 outline-none text-slate-600 font-bold"
        placeholder="메뉴"
        value={meal}
        onFocus={() => setShowSuggest(true)}
        onBlur={() => setTimeout(() => setShowSuggest(false), 200)}
        onChange={(e) => {
          const copy = [...ensureArray(plans[dateKey], [""])];
          copy[idx] = e.target.value;
          setPlans({ ...plans, [dateKey]: copy });
          setShowSuggest(true);
        }}
      />
      {showSuggest && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-slate-100 z-50 rounded-lg shadow-lg max-h-40 overflow-y-auto">
          {suggestions.map((name) => (
            <div
              key={name}
              className="p-2 text-[11px] hover:bg-slate-50 cursor-pointer font-bold"
              onClick={() => {
                const copy = [...ensureArray(plans[dateKey], [""])];
                copy[idx] = name;
                setPlans({ ...plans, [dateKey]: copy });
                setShowSuggest(false);
              }}
            >
              {name}
            </div>
          ))}
        </div>
      )}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 flex gap-1 items-center bg-white pl-1">
        {menus.find((m) => m.name.trim() === meal.trim())?.link && (
          <button
            onClick={() =>
              window.open(
                menus.find((m) => m.name.trim() === meal.trim()).link,
                "_blank"
              )
            }
            className="text-slate-300"
          >
            <FiLink />
          </button>
        )}
        <button
          onClick={() => {
            const meals = ensureArray(plans[dateKey], [""]);
            const copy = meals.filter((_, mIdx) => mIdx !== idx);
            setPlans({ ...plans, [dateKey]: copy.length ? copy : [""] });
          }}
          className="text-slate-200 hover:text-black text-[12px]"
        >
          &times;
        </button>
      </div>
    </div>
  );
}

export default function MealPlannerApp() {
  const [page, setPage] = useState("calendar");
  const [menus, setMenus] = useState(() => getLocal("menus", []));
  const [fridge, setFridge] = useState(() => getLocal("fridge", {}));
  const [plans, setPlans] = useState(() => getLocal("plans", {}));
  const [currentDate, setCurrentDate] = useState(new Date());

  const [menuName, setMenuName] = useState("");
  const [menuCategory, setMenuCategory] = useState("한식");
  const [menuLink, setMenuLink] = useState("");
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredientList, setIngredientList] = useState([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("전체");

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [shopping, setShopping] = useState([]);
  const [shoppingChecked, setShoppingChecked] = useState({});
  const [fridgeInput, setFridgeInput] = useState({
    실온: "",
    냉장: "",
    냉동: "",
  });
  const [randomRecommend, setRandomRecommend] = useState([]);
  const [fridgeRecommend, setFridgeRecommend] = useState([]);

  useEffect(() => setLocal("menus", menus), [menus]);
  useEffect(() => setLocal("fridge", fridge), [fridge]);
  useEffect(() => setLocal("plans", plans), [plans]);

  const runShoppingExtraction = (sDate, eDate) => {
    if (!sDate || !eDate) return alert("날짜를 선택해 주세요.");
    const s = new Date(sDate);
    s.setHours(0, 0, 0, 0);
    const e = new Date(eDate);
    e.setHours(23, 59, 59, 999);
    let neededSet = new Set();
    Object.entries(plans).forEach(([dateStr, ms]) => {
      const d = new Date(dateStr);
      if (d >= s && d <= e) {
        ensureArray(ms).forEach((mName) => {
          const recipe = menus.find((m) => m.name.trim() === mName.trim());
          if (recipe?.ingredients)
            recipe.ingredients.forEach((ing) => neededSet.add(ing));
        });
      }
    });
    setShopping([...neededSet].filter((item) => !fridge[item]?.have));
    setShoppingChecked({});
    setPage("shopping");
  };

  const handleWeeklyShopping = () => {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 6);
    const fmt = (d) => d.toISOString().split("T")[0];
    setStart(fmt(today));
    setEnd(fmt(nextWeek));
    runShoppingExtraction(fmt(today), fmt(nextWeek));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay() || 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [
    ...Array(firstDay - 1).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="p-6 md:p-12 max-w-5xl mx-auto space-y-12 min-h-screen flex flex-col">
      <InjectStyles />
      <header className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-slate-100 pb-10">
        <div className="relative group">
          <h1 className="text-5xl font-bodoni text-black tracking-tighter">
            My Little Kitchen
          </h1>
          <span className="absolute right-0 -bottom-5 text-[10px] font-bold text-slate-300 tracking-widest">
            by.서줌마
          </span>
        </div>
        <nav className="flex gap-6">
          {[
            ["calendar", "식단표"],
            ["dashboard", "추천"],
            ["recipes", "레시피"],
            ["fridge", "냉장고"],
            ["shopping", "장보기"],
          ].map(([p, label]) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`text-[13px] font-bold transition-all ${
                page === p
                  ? "text-black border-b-2 border-black pb-1"
                  : "text-slate-300 hover:text-slate-600"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {/* --- 식단표 --- */}
        {page === "calendar" && (
          <section className="animate-in fade-in">
            <div className="flex justify-between items-center mb-10">
              <div className="flex items-center gap-8">
                <button
                  onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                  className="text-slate-200 hover:text-black transition-colors text-xl"
                >
                  ←
                </button>
                <h2 className="text-2xl font-bodoni font-bold text-slate-800">
                  {year}. {String(month + 1).padStart(2, "0")}
                </h2>
                <button
                  onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                  className="text-slate-200 hover:text-black transition-colors text-xl"
                >
                  →
                </button>
              </div>
              <button
                onClick={handleWeeklyShopping}
                className="btn-minimal px-6 py-2.5"
              >
                이번주 장보기
              </button>
            </div>
            <div className="grid grid-cols-7 gap-3">
              {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => (
                <div
                  key={d}
                  className="text-center text-[10px] font-bold font-bodoni tracking-widest text-slate-300 mb-2"
                >
                  {d}
                </div>
              ))}
              {days.map((day, i) => {
                if (!day) return <div key={i} />;
                const dateKey = `${year}-${String(month + 1).padStart(
                  2,
                  "0"
                )}-${String(day).padStart(2, "0")}`;
                const meals = ensureArray(plans[dateKey], [""]);
                return (
                  <div
                    key={day}
                    className="soft-card p-4 min-h-[140px] flex flex-col group relative"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[11px] font-bold font-bodoni text-slate-400">
                        {day}
                      </span>
                      <button
                        onClick={() =>
                          setPlans({ ...plans, [dateKey]: [...meals, ""] })
                        }
                        className="text-slate-200 hover:text-black font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                    {meals.map((meal, idx) => (
                      <MealItem
                        key={idx}
                        meal={meal}
                        idx={idx}
                        dateKey={dateKey}
                        plans={plans}
                        setPlans={setPlans}
                        menus={menus}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* --- 레시피 --- */}
        {page === "recipes" && (
          <section className="space-y-10 animate-in fade-in">
            <div className="flex justify-between items-end border-b border-slate-50 pb-6">
              <h2 className="text-2xl font-bodoni font-bold text-slate-800">
                Recipes
              </h2>
              <button
                onClick={() => setShowAddMenu(!showAddMenu)}
                className="btn-minimal px-5 py-2"
              >
                {showAddMenu ? "Close" : "+ New"}
              </button>
            </div>
            {showAddMenu && (
              <div className="p-8 soft-card space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select
                    className="p-3 soft-input text-xs font-bold"
                    value={menuCategory}
                    onChange={(e) => setMenuCategory(e.target.value)}
                  >
                    {["한식", "중식", "일식", "양식", "간식", "야식"].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                  <input
                    className="p-3 soft-input text-xs font-bold"
                    placeholder="메뉴명"
                    value={menuName}
                    onChange={(e) => setMenuName(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    className="flex-1 p-3 soft-input text-xs"
                    placeholder="재료 입력 후 엔터"
                    value={ingredientInput}
                    onChange={(e) => setIngredientInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && ingredientInput.trim()) {
                        setIngredientList([
                          ...ingredientList,
                          ingredientInput.trim(),
                        ]);
                        setIngredientInput("");
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      if (ingredientInput.trim()) {
                        setIngredientList([
                          ...ingredientList,
                          ingredientInput.trim(),
                        ]);
                        setIngredientInput("");
                      }
                    }}
                    className="btn-minimal px-6 py-2"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ingredientList.map((i, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-slate-50 text-[10px] font-bold rounded-full text-slate-400"
                    >
                      # {i}
                    </span>
                  ))}
                </div>
                <input
                  className="w-full p-3 soft-input text-xs"
                  placeholder="레시피 URL (선택)"
                  value={menuLink}
                  onChange={(e) => setMenuLink(e.target.value)}
                />
                <button
                  onClick={() => {
                    if (!menuName || !ingredientList.length)
                      return alert("메뉴명과 재료를 입력하세요.");
                    setMenus([
                      ...menus,
                      {
                        name: menuName,
                        category: menuCategory,
                        link: menuLink,
                        ingredients: [...ingredientList],
                      },
                    ]);
                    setMenuName("");
                    setMenuLink("");
                    setIngredientList([]);
                    setShowAddMenu(false);
                  }}
                  className="w-full btn-minimal p-3 text-xs mt-2"
                >
                  저장하기
                </button>
              </div>
            )}
            <div className="flex gap-4">
              <input
                className="flex-1 p-3 soft-input text-xs"
                placeholder="메뉴 검색..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
              />
              <select
                className="p-3 soft-input text-xs font-bold w-32"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {["전체", "한식", "중식", "일식", "양식", "간식", "야식"].map(
                  (f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {menus
                .filter(
                  (m) =>
                    (categoryFilter === "전체" ||
                      m.category === categoryFilter) &&
                    (m.name.includes(menuSearch) ||
                      getChosung(m.name).includes(menuSearch))
                )
                .map((m) => (
                  <div
                    key={m.name}
                    className="p-6 soft-card group hover:shadow-lg hover:shadow-slate-100 transition-all"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[9px] font-bold tracking-widest text-slate-300 uppercase">
                        {m.category}
                      </span>
                      <button
                        onClick={() =>
                          setMenus(menus.filter((x) => x.name !== m.name))
                        }
                        className="text-slate-100 hover:text-black font-bold text-[10px] opacity-0 group-hover:opacity-100 uppercase"
                      >
                        Delete
                      </button>
                    </div>
                    <h3 className="text-base font-bold mb-2 text-slate-700">
                      {m.name}{" "}
                      {m.link && (
                        <a
                          href={m.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-300"
                        >
                          <FiLink />
                        </a>
                      )}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-medium">
                      {m.ingredients?.join(" · ")}
                    </p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* --- 냉장고 --- */}
        {page === "fridge" && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in">
            {["실온", "냉장", "냉동"].map((loc) => (
              <div key={loc} className="p-8 soft-card space-y-6">
                <h3 className="font-bodoni text-xl font-bold text-slate-800">
                  {loc} 보관
                </h3>
                <input
                  className="w-full p-3 soft-input text-[11px] font-bold"
                  placeholder="재료명"
                  value={fridgeInput[loc] || ""}
                  onChange={(e) =>
                    setFridgeInput({ ...fridgeInput, [loc]: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && fridgeInput[loc].trim()) {
                      setFridge({
                        ...fridge,
                        [fridgeInput[loc].trim()]: {
                          have: true,
                          location: loc,
                        },
                      });
                      setFridgeInput({ ...fridgeInput, [loc]: "" });
                    }
                  }}
                />
                <div className="space-y-4">
                  {Object.entries(fridge)
                    .filter(([_, d]) => d.location === loc)
                    .map(([name, d]) => (
                      <div
                        key={name}
                        className="flex justify-between items-center group"
                      >
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            className="w-3.5 h-3.5 border-slate-200 rounded-full accent-black"
                            checked={d.have}
                            onChange={() =>
                              setFridge({
                                ...fridge,
                                [name]: { ...d, have: !d.have },
                              })
                            }
                          />
                          <span
                            className={`font-bold text-[12px] ${
                              d.have
                                ? "text-slate-600"
                                : "text-slate-200 line-through"
                            }`}
                          >
                            {name}
                          </span>
                        </label>
                        <button
                          onClick={() => {
                            const next = { ...fridge };
                            delete next[name];
                            setFridge(next);
                          }}
                          className="text-slate-100 hover:text-black opacity-0 group-hover:opacity-100 text-[10px] font-bold"
                        >
                          REMOVE
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* --- 장보기 --- */}
        {page === "shopping" && (
          <section className="max-w-xl mx-auto space-y-12 animate-in slide-in-from-bottom-8 pb-20">
            <h2 className="text-2xl font-bodoni font-bold text-center tracking-widest text-slate-800 uppercase">
              Shopping List
            </h2>
            <div className="flex gap-4 justify-center items-center p-6 soft-card border-none bg-slate-50/50">
              <input
                type="date"
                className="p-2 bg-transparent text-[13px] font-bold border-b border-slate-200"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
              <span className="font-bodoni text-slate-300 text-xs italic">
                to
              </span>
              <input
                type="date"
                className="p-2 bg-transparent text-[13px] font-bold border-b border-slate-200"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
              <button
                className="btn-minimal px-6 py-2 ml-4"
                onClick={() => runShoppingExtraction(start, end)}
              >
                장보기
              </button>
            </div>
            <div className="p-10 soft-card shadow-2xl shadow-slate-100 border-none bg-white">
              <div className="text-center mb-10">
                <h3 className="text-xl font-bodoni font-bold tracking-widest text-slate-800 uppercase">
                  Receipt
                </h3>
                <p className="text-[9px] text-slate-300 font-bold uppercase mt-1">
                  {new Date().toLocaleDateString("ko-KR")}
                </p>
              </div>
              <div className="space-y-4 min-h-[250px]">
                {shopping.length > 0 ? (
                  shopping.map((i) => (
                    <label
                      key={i}
                      className={`flex justify-between items-center group cursor-pointer pb-2 border-b border-slate-50 ${
                        shoppingChecked[i] ? "opacity-20" : ""
                      }`}
                    >
                      <span
                        className={`text-base font-bold ${
                          shoppingChecked[i] ? "line-through" : "text-slate-600"
                        }`}
                      >
                        {i}
                      </span>
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-black"
                        checked={shoppingChecked[i] || false}
                        onChange={() =>
                          setShoppingChecked({
                            ...shoppingChecked,
                            [i]: !shoppingChecked[i],
                          })
                        }
                      />
                    </label>
                  ))
                ) : (
                  <div className="py-20 text-center text-slate-200 font-bodoni text-sm tracking-widest uppercase">
                    List is empty
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full btn-minimal p-4 text-[13px]"
            >
              목록 프린트하기
            </button>
          </section>
        )}

        {/* --- 추천 --- */}
        {page === "dashboard" && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in">
            <div className="p-10 soft-card space-y-6">
              <h2 className="text-xl font-bodoni font-bold text-slate-800">
                냉장고 추천
              </h2>
              <button
                className="btn-minimal px-5 py-2 text-[11px]"
                onClick={() => {
                  const avail = Object.entries(fridge)
                    .filter(([_, d]) => d.have)
                    .map(([n]) => n);
                  setFridgeRecommend(
                    menus
                      .filter(
                        (m) =>
                          (m.ingredients?.filter((ing) => avail.includes(ing))
                            .length || 0) /
                            (m.ingredients?.length || 1) >=
                          0.5
                      )
                      .slice(0, 5)
                  );
                }}
              >
                추천 받기
              </button>
              <div className="space-y-3">
                {fridgeRecommend.map((m) => (
                  <div
                    key={m.name}
                    className="py-3 text-[13px] font-bold text-slate-600 border-b border-slate-50 flex justify-between"
                  >
                    <span>{m.name}</span>
                    <span className="text-[9px] text-slate-200 tracking-widest font-bold uppercase">
                      Recipe
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-10 soft-card space-y-6">
              <h2 className="text-xl font-bodoni font-bold text-slate-800">
                랜덤 추천
              </h2>
              <button
                className="btn-minimal px-5 py-2 text-[11px]"
                onClick={() =>
                  setRandomRecommend(
                    [...menus].sort(() => 0.5 - Math.random()).slice(0, 3)
                  )
                }
              >
                추천 받기
              </button>
              <div className="divide-y divide-slate-50">
                {randomRecommend.map((m) => (
                  <div
                    key={m.name}
                    className="py-3 text-[13px] font-bold text-slate-400"
                  >
                    {m.name}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="pt-20 pb-10 border-t border-slate-50 flex justify-end">
        <div className="flex flex-col gap-2 items-end">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
              Contact
            </span>
            <a
              href="mailto:tjqkdn0@naver.com"
              className="text-xs font-bold text-slate-500 hover:text-black transition-colors"
            >
              tjqkdn0@naver.com
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
              Instagram
            </span>
            <a
              href="https://www.instagram.com/seo_jumma_/"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-slate-500 hover:text-black flex items-center gap-1 transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
              @seo_jumma_
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
