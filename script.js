const root = document.getElementById("salary-sheet");
const titleInput = document.getElementById("sheet-title");
const dateInput = document.getElementById("sheet-date");
const paymentMonthInput = document.getElementById("payment-month");
const chequeInput = document.getElementById("cheque-number");

const today = new Date();
const yyyy = today.getFullYear();
const mm = String(today.getMonth() + 1).padStart(2, "0");
const dd = String(today.getDate()).padStart(2, "0");

titleInput.value = "";
dateInput.value = `${yyyy}-${mm}-${dd}`;
paymentMonthInput.value = `${yyyy}-${mm}`;
chequeInput.value = "";

const columns = [
  "Serial No.",
  "Account Name",
  "Account Number",
  "Salary Payment",
  "Actions",
];

const STORAGE_KEY = "salary_sheets_store";

function getStoredSheets() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function setStoredSheets(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function saveCurrentSheet(validRows) {
  const chequeNo = chequeInput.value.trim();
  if (!chequeNo) return;
  const store = getStoredSheets();
  store[chequeNo] = {
    title: titleInput.value.trim(),
    date: dateInput.value.trim(),
    paymentMonth: paymentMonthInput.value.trim(),
    chequeNo,
    amountInWords: customAmountInWords,
    rows: validRows.map((r) => ({
      accountName: r.accountName.trim(),
      accountNumber: r.accountNumber.trim(),
      salaryPayment: String(r.salaryPayment).trim(),
    })),
  };
  setStoredSheets(store);
  render();
}

function loadSheet(chequeNo) {
  const store = getStoredSheets();
  const sheet = store[chequeNo];
  if (!sheet) return;
  titleInput.value = sheet.title || "";
  dateInput.value = sheet.date || "";
  paymentMonthInput.value =
    sheet.paymentMonth || (sheet.date ? sheet.date.slice(0, 7) : "");
  chequeInput.value = sheet.chequeNo || "";
  rows = (sheet.rows || []).map((r) => ({
    accountName: r.accountName,
    accountNumber: r.accountNumber,
    salaryPayment: r.salaryPayment,
    isEditing: false,
  }));
  const loadedTotal = rows.reduce(
    (sum, r) => sum + (Number(r.salaryPayment) || 0),
    0,
  );
  lastAutoTotal = loadedTotal;
  customAmountInWords = sheet.amountInWords || numberToIndianWords(loadedTotal);
  render();
}

function deleteSheet(chequeNo) {
  const store = getStoredSheets();
  delete store[chequeNo];
  setStoredSheets(store);
  render();
}

function renderSavedSheetsList() {
  const store = getStoredSheets();
  const entries = Object.values(store);
  if (entries.length === 0) return null;

  const section = document.createElement("div");
  section.className = "saved-list-section";

  const heading = document.createElement("h2");
  heading.textContent = "Saved Sheets";
  section.appendChild(heading);

  const table = document.createElement("table");
  table.className = "salary-table";

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  ["Cheque No.", "Title", "Date", "Entries", "Total", "Actions"].forEach(
    (col) => {
      const th = document.createElement("th");
      th.textContent = col;
      headerRow.appendChild(th);
    },
  );
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  entries.forEach((sheet) => {
    const tr = document.createElement("tr");
    const total = (sheet.rows || []).reduce(
      (sum, r) => sum + (Number(r.salaryPayment) || 0),
      0,
    );

    const chequeTd = document.createElement("td");
    chequeTd.textContent = sheet.chequeNo;
    tr.appendChild(chequeTd);

    const titleTd = document.createElement("td");
    titleTd.textContent = sheet.title;
    tr.appendChild(titleTd);

    const dateTd = document.createElement("td");
    dateTd.textContent = sheet.date;
    tr.appendChild(dateTd);

    const countTd = document.createElement("td");
    countTd.textContent = (sheet.rows || []).length;
    tr.appendChild(countTd);

    const totalTd = document.createElement("td");
    totalTd.textContent = formatIndianNumber(total);
    tr.appendChild(totalTd);

    const actionsTd = document.createElement("td");
    const actionsWrapper = document.createElement("div");
    actionsWrapper.className = "actions-cell";

    actionsWrapper.appendChild(
      createButton("Load", "btn-edit", () => loadSheet(sheet.chequeNo)),
    );
    actionsWrapper.appendChild(
      createButton("Delete", "btn-delete", () => deleteSheet(sheet.chequeNo)),
    );

    actionsTd.appendChild(actionsWrapper);
    tr.appendChild(actionsTd);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  section.appendChild(table);
  return section;
}

let rows = [
  { accountName: "", accountNumber: "", salaryPayment: "", isEditing: true },
];

let customAmountInWords = null;
let lastAutoTotal = null;

function isRowComplete(row) {
  return (
    row.accountName.trim() !== "" &&
    row.accountNumber.trim() !== "" &&
    String(row.salaryPayment).trim() !== ""
  );
}

function formatIndianNumber(num) {
  return Number(num).toLocaleString("en-IN");
}

function numberToIndianWords(num) {
  num = Math.round(Number(num));
  if (!num || num <= 0) return "Zero Only";

  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  function twoDigits(n) {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  }

  function threeDigits(n) {
    if (n === 0) return "";
    if (n < 100) return twoDigits(n);
    return (
      ones[Math.floor(n / 100)] +
      " Hundred" +
      (n % 100 ? " " + twoDigits(n % 100) : "")
    );
  }

  const parts = [];
  const crore = Math.floor(num / 10000000);
  num %= 10000000;
  const lakh = Math.floor(num / 100000);
  num %= 100000;
  const thousand = Math.floor(num / 1000);
  num %= 1000;
  const rest = num;

  if (crore) parts.push(twoDigits(crore) + " Crore");
  if (lakh) parts.push(twoDigits(lakh) + " Lakh");
  if (thousand) parts.push(twoDigits(thousand) + " Thousand");
  if (rest) parts.push(threeDigits(rest));

  return parts.join(" ") + " Only";
}

function getFormattedDateInfo() {
  const [dateYear, dateMonth, day] = dateInput.value.split("-");
  const [paymentYear, paymentMonth] = paymentMonthInput.value.split("-");
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const monthName = monthNames[Number(paymentMonth) - 1] || "";
  return {
    dateStr: dateInput.value ? `${day}.${dateMonth}.${dateYear}` : "",
    monthYear: paymentMonth ? `${monthName}-${paymentYear}` : "",
  };
}

function createInput(type, placeholder, value, onInput) {
  const input = document.createElement("input");
  input.type = type;
  input.placeholder = placeholder;
  input.value = value;
  input.required = true;
  input.addEventListener("input", (e) => onInput(e.target.value));
  return input;
}

function createButton(label, className, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.className = `btn ${className}`;
  btn.addEventListener("click", onClick);
  return btn;
}

function renderDataTable() {
  const validRows = rows.filter((row) => !row.isEditing && isRowComplete(row));
  if (validRows.length === 0) {
    return null;
  }

  const section = document.createElement("div");
  section.className = "data-section";

  const { dateStr, monthYear } = getFormattedDateInfo();
  const chequeNo = chequeInput.value.trim();

  const table = document.createElement("table");
  table.className = "sheet-report";

  const thead = document.createElement("thead");

  // Row 1: Title
  const titleTr = document.createElement("tr");
  const titleTh = document.createElement("th");
  titleTh.colSpan = 4;
  titleTh.className = "report-title";
  titleTh.textContent = titleInput.value.trim();
  titleTr.appendChild(titleTh);
  thead.appendChild(titleTr);

  // Row 2: Subtitle
  const subTr = document.createElement("tr");
  const subTh = document.createElement("th");
  subTh.colSpan = 4;
  subTh.className = "report-subtitle";
  subTh.textContent = `Payment for the Month of ${monthYear}`;
  subTr.appendChild(subTh);
  thead.appendChild(subTr);

  // Row 3: Date
  const dateTr = document.createElement("tr");
  const dateTh = document.createElement("th");
  dateTh.colSpan = 4;
  dateTh.className = "report-meta";
  dateTh.textContent = `Date - ${dateStr}`;
  dateTr.appendChild(dateTh);
  thead.appendChild(dateTr);

  // Row 4: Cheque No.
  const chequeTr = document.createElement("tr");
  const chequeTh = document.createElement("th");
  chequeTh.colSpan = 4;
  chequeTh.className = "report-meta";
  chequeTh.textContent = `Cheque No.- ${chequeNo}`;
  chequeTr.appendChild(chequeTh);
  thead.appendChild(chequeTr);

  // Row 5: Column headers
  const colTr = document.createElement("tr");
  colTr.className = "report-col-header";
  ["S.NO.", "ACCOUNT NAME", "ACCOUNT NO.", "SALARY PAYMENT"].forEach(
    (label) => {
      const th = document.createElement("th");
      th.textContent = label;
      colTr.appendChild(th);
    },
  );
  thead.appendChild(colTr);

  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  let total = 0;

  validRows.forEach((row, index) => {
    const tr = document.createElement("tr");
    const salaryNum = Number(row.salaryPayment) || 0;
    total += salaryNum;

    const snoTd = document.createElement("td");
    snoTd.className = "col-sno";
    snoTd.textContent = index + 1;
    tr.appendChild(snoTd);

    const nameTd = document.createElement("td");
    nameTd.className = "col-name";
    nameTd.textContent = row.accountName.trim();
    tr.appendChild(nameTd);

    const accTd = document.createElement("td");
    accTd.className = "col-acc";
    accTd.textContent = row.accountNumber.trim();
    tr.appendChild(accTd);

    const salaryTd = document.createElement("td");
    salaryTd.className = "col-salary";
    salaryTd.textContent = formatIndianNumber(salaryNum);
    tr.appendChild(salaryTd);

    tbody.appendChild(tr);
  });

  // Total Row
  const totalTr = document.createElement("tr");
  totalTr.className = "total-row";

  const emptyTd1 = document.createElement("td");
  const emptyTd2 = document.createElement("td");

  const totalLabelTd = document.createElement("td");
  totalLabelTd.className = "total-label";
  totalLabelTd.textContent = "TOTAL";

  const totalValTd = document.createElement("td");
  totalValTd.className = "col-salary";
  totalValTd.textContent = formatIndianNumber(total);

  totalTr.appendChild(emptyTd1);
  totalTr.appendChild(emptyTd2);
  totalTr.appendChild(totalLabelTd);
  totalTr.appendChild(totalValTd);
  tbody.appendChild(totalTr);

  table.appendChild(tbody);

  const captureArea = document.createElement("div");
  captureArea.className = "report-capture";
  captureArea.appendChild(table);

  const wordsDiv = document.createElement("div");
  wordsDiv.className = "amount-in-words";
  wordsDiv.id = "display-amount-in-words";
  wordsDiv.textContent =
    customAmountInWords !== null
      ? customAmountInWords
      : numberToIndianWords(total);
  captureArea.appendChild(wordsDiv);

  section.appendChild(captureArea);

  const canDownload =
    titleInput.value.trim() !== "" &&
    dateInput.value.trim() !== "" &&
    chequeInput.value.trim() !== "" &&
    validRows.length > 0;

  const downloadWrapper = document.createElement("div");
  downloadWrapper.className = "download-wrapper";

  const saveBtn = createButton("Save", "btn-store", () => {
    if (!canDownload) return;
    saveCurrentSheet(validRows);
  });
  saveBtn.disabled = !canDownload;
  downloadWrapper.appendChild(saveBtn);

  const downloadBtn = createButton("Download PDF", "btn-download", () => {
    if (!canDownload) return;
    const filename = `salary-sheet-${dateInput.value || "report"}.pdf`;
    if (typeof html2pdf === "function") {
      html2pdf()
        .set({
          margin: 10,
          filename,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            backgroundColor: "#ffffff",
            scrollX: 0,
            scrollY: 0,
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(captureArea)
        .save()
        .catch(() => window.print());
    } else {
      window.print();
    }
  });
  downloadBtn.disabled = !canDownload;
  downloadWrapper.appendChild(downloadBtn);
  section.appendChild(downloadWrapper);

  return section;
}

function render() {
  root.innerHTML = "";

  const table = document.createElement("table");
  table.className = "salary-table";

  const tableToolbar = document.createElement("div");
  tableToolbar.className = "table-toolbar";
  tableToolbar.appendChild(
    createButton("Sort by Account Name", "btn-sort", () => {
      rows.sort((a, b) => {
        const nameA = a.accountName.trim();
        const nameB = b.accountName.trim();
        if (!nameA) return nameB ? 1 : 0;
        if (!nameB) return -1;
        return nameA.localeCompare(nameB, undefined, { sensitivity: "base" });
      });
      render();
    }),
  );
  root.appendChild(tableToolbar);

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  columns.forEach((col) => {
    const th = document.createElement("th");
    th.textContent = col;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  rows.forEach((row, index) => {
    const tr = document.createElement("tr");

    // Serial No. (auto incremental)
    const serialTd = document.createElement("td");
    serialTd.textContent = index + 1;
    tr.appendChild(serialTd);

    let okBtn = null;
    const updateOkState = () => {
      if (okBtn) {
        okBtn.disabled = !isRowComplete(row);
      }
    };

    // Account Name
    const nameTd = document.createElement("td");
    if (row.isEditing) {
      nameTd.appendChild(
        createInput("text", "Account Name", row.accountName, (val) => {
          row.accountName = val;
          updateOkState();
        }),
      );
    } else {
      nameTd.textContent = row.accountName;
    }
    tr.appendChild(nameTd);

    // Account Number
    const numberTd = document.createElement("td");
    if (row.isEditing) {
      numberTd.appendChild(
        createInput("text", "Account Number", row.accountNumber, (val) => {
          row.accountNumber = val;
          updateOkState();
        }),
      );
    } else {
      numberTd.textContent = row.accountNumber;
    }
    tr.appendChild(numberTd);

    // Salary Payment
    const salaryTd = document.createElement("td");
    if (row.isEditing) {
      salaryTd.appendChild(
        createInput("number", "Salary Payment", row.salaryPayment, (val) => {
          row.salaryPayment = val;
          updateOkState();
        }),
      );
    } else {
      salaryTd.textContent = row.salaryPayment;
    }
    tr.appendChild(salaryTd);

    // Actions
    const actionsTd = document.createElement("td");
    const actionsWrapper = document.createElement("div");
    actionsWrapper.className = "actions-cell";

    if (row.isEditing) {
      okBtn = createButton("Ok", "btn-save", () => {
        if (!isRowComplete(row)) return;
        row.isEditing = false;
        render();
      });
      okBtn.disabled = !isRowComplete(row);
      actionsWrapper.appendChild(okBtn);
    } else {
      actionsWrapper.appendChild(
        createButton("Edit", "btn-edit", () => {
          row.isEditing = true;
          render();
        }),
      );
    }

    actionsWrapper.appendChild(
      createButton("Delete", "btn-delete", () => {
        rows.splice(index, 1);
        render();
      }),
    );

    actionsTd.appendChild(actionsWrapper);
    tr.appendChild(actionsTd);

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  root.appendChild(table);

  const validRows = rows.filter((row) => !row.isEditing && isRowComplete(row));
  const currentTotal = validRows.reduce(
    (sum, r) => sum + (Number(r.salaryPayment) || 0),
    0,
  );
  if (currentTotal !== lastAutoTotal) {
    lastAutoTotal = currentTotal;
    customAmountInWords = numberToIndianWords(currentTotal);
  }

  if (validRows.length > 0 && currentTotal > 0) {
    const wordsWrapper = document.createElement("div");
    wordsWrapper.className = "words-input-wrapper";
    const wordsLabel = document.createElement("label");
    wordsLabel.htmlFor = "amount-in-words-input";
    wordsLabel.textContent = "Amount in Words:";
    const wordsInput = document.createElement("input");
    wordsInput.type = "text";
    wordsInput.id = "amount-in-words-input";
    wordsInput.value = customAmountInWords ?? "";
    wordsInput.addEventListener("input", (e) => {
      customAmountInWords = e.target.value;
      const displayWords = document.getElementById("display-amount-in-words");
      if (displayWords) {
        displayWords.textContent = customAmountInWords;
      }
    });
    wordsWrapper.appendChild(wordsLabel);
    wordsWrapper.appendChild(wordsInput);
    root.appendChild(wordsWrapper);
  }

  const addBtn = createButton("Add Account", "btn-add", () => {
    rows.push({
      accountName: "",
      accountNumber: "",
      salaryPayment: "",
      isEditing: true,
    });
    render();
  });
  root.appendChild(addBtn);

  const dataTableSection = renderDataTable();
  if (dataTableSection) {
    root.appendChild(dataTableSection);
  }

  const savedListSection = renderSavedSheetsList();
  if (savedListSection) {
    root.appendChild(savedListSection);
  }
}

titleInput.addEventListener("input", render);
dateInput.addEventListener("input", render);
paymentMonthInput.addEventListener("input", render);
chequeInput.addEventListener("input", render);

render();
