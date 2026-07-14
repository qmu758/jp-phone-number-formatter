const form = document.querySelector("#converter");
const input = document.querySelector("#phone");
const submit = document.querySelector("#submit");
const resultBox = document.querySelector("#result");

const cityMap = new Map((window.PHONE_CITY_DATA ?? []).map((item) => [item.no, item]));
const otherData = window.PHONE_OTHER_DATA ?? null;

const showMessage = (message, className = "error") => {
  resultBox.innerHTML = "";
  const paragraph = document.createElement("p");
  paragraph.className = className;
  paragraph.textContent = message;
  resultBox.append(paragraph);
};

const showResult = (result) => {
  resultBox.innerHTML = `
    <div class="result-top"><span>変換結果</span><button type="button" class="copy">コピー</button></div>
    <strong></strong><dl></dl>`;
  resultBox.querySelector("strong").textContent = result.tel;
  const fields = [["種別", result.type], ["都道府県", result.pref], ["エリア", result.area]];
  const list = resultBox.querySelector("dl");
  fields.filter(([, value]) => value).forEach(([label, value]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    list.append(row);
  });
  resultBox.querySelector(".copy").addEventListener("click", async () => {
    await navigator.clipboard.writeText(result.tel);
    resultBox.querySelector(".copy").textContent = "コピー済み";
  });
};

if (cityMap.size > 0 && otherData) {
  submit.disabled = false;
  submit.textContent = "変換する";
  showMessage("変換結果がここに表示されます", "empty");
} else {
  showMessage("電話番号データを読み込めませんでした。");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const tel = input.value.normalize("NFKC").replace(/\D/g, "");
  if (!input.value.trim()) return showMessage("電話番号を入力してください。");
  if (tel.length !== 10 && tel.length !== 11) return showMessage("電話番号は10桁または11桁で入力してください。");
  if (!otherData) return showMessage("データを読み込み中です。少し待ってからお試しください。");

  const special = otherData.list_other1.find((item) => item.no === tel.slice(0, 4))
    ?? otherData.list_other2.find((item) => item.no === tel.slice(0, 3));
  if (special) {
    if (tel.length !== special.digits_total) return showMessage("この番号種別の桁数と一致しません。");
    const middle = tel.slice(special.digits_1st, special.digits_1st + special.digits_2nd);
    return showResult({ tel: `${special.no}-${middle}-${tel.slice(-special.digits_3rd)}`, type: special.type });
  }

  const city = cityMap.get(tel.slice(0, 6));
  if (!city) return showMessage("有効な電話番号を判定できませんでした。");
  showResult({ tel: `${city.area_code}-${city.city_code}-${tel.slice(-4)}`, type: "固定電話", pref: city.pref, area: city.ma });
});
