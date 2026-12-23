const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");
const categoryFilter = document.getElementById("categoryFilter");
const monthFilter = document.getElementById("monthFilter");
const errorMessage = document.getElementById("errorMessage");
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editId = null;
dateInput.value = new Date().toISOString().split("T")[0];

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;
    transactions.forEach(item => {
        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpenses += item.amount;
        }
    });
    document.getElementById("totalIncome").textContent = `₹${totalIncome.toFixed(2)}`;
    document.getElementById("totalExpenses").textContent = `₹${totalExpenses.toFixed(2)}`;
    document.getElementById("balance").textContent = `₹${(totalIncome - totalExpenses).toFixed(2)}`;
}

function displayTransactions() {
    updateSummary();
    transactionList.innerHTML = "";
    const selectedType = filterType.value;
    const selectedCategory = categoryFilter.value;
    const selectedMonth = monthFilter.value;
    const filteredList = transactions.filter(item => {
        const typeMatch = selectedType === "all" || item.type === selectedType;
        const categoryMatch = selectedCategory === "all" || item.category === selectedCategory;
        const monthMatch = selectedMonth === "" || item.date.startsWith(selectedMonth);
        return typeMatch && categoryMatch && monthMatch;
    });
    if (filteredList.length === 0) {
        transactionList.innerHTML = '<p class="empty-message">No transactions found.</p>';
        return;
    }
    filteredList.sort((a, b) => new Date(b.date) - new Date(a.date));
    filteredList.forEach(item => {
        const row = document.createElement("div");
        row.className = "transaction";
        const sign = item.type === "income" ? "+" : "-";
        const amountClass = item.type === "income" ? "income-amount" : "expense-amount";
        row.innerHTML = `
            <div class="transaction-info">
                <strong>${item.description}</strong>
                <p>${item.category} | ${item.date}</p>
                <span class="${amountClass}">${sign} ₹${item.amount.toFixed(2)}</span>
            </div>
            <div class="transaction-actions">
                <button type="button" onclick="editTransaction(${item.id})">Edit</button>
                <button type="button" class="delete-button" onclick="deleteTransaction(${item.id})">Delete</button>
            </div>
        `;
        transactionList.appendChild(row);
    });
}
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;
    if (description === "" || amountInput.value === "" || category === "" || date === "") {
        errorMessage.textContent = "Please fill in all the fields.";
        return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Enter an amount greater than zero.";
        return;
    }
    const newTransaction = {
        id: editId === null ? Date.now() : editId,
        description,
        amount,
        type,
        category,
        date
    };
    if (editId === null) {
        transactions.push(newTransaction);
    } else {
        transactions = transactions.map(item => item.id === editId ? newTransaction : item);
    }
    saveTransactions();
    displayTransactions();
    resetForm();
});

function deleteTransaction(id) {
    transactions = transactions.filter(item => item.id !== id);
    saveTransactions();
    displayTransactions();
    if (editId === id) {
        resetForm();
    }
}

function editTransaction(id) {
    const item = transactions.find(transaction => transaction.id === id);
    descriptionInput.value = item.description;
    amountInput.value = item.amount;
    typeInput.value = item.type;
    categoryInput.value = item.category;
    dateInput.value = item.date;
    editId = id;
    document.getElementById("formHeading").textContent = "Edit Transaction";
    document.getElementById("saveButton").textContent = "Update Transaction";
    document.getElementById("cancelButton").hidden = false;
    errorMessage.textContent = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
    editId = null;
    document.getElementById("formHeading").textContent = "Add New Transaction";
    document.getElementById("saveButton").textContent = "Add Transaction";
    document.getElementById("cancelButton").hidden = true;
    errorMessage.textContent = "";
}
filterType.addEventListener("change", displayTransactions);
categoryFilter.addEventListener("change", displayTransactions);
monthFilter.addEventListener("change", displayTransactions);
document.getElementById("cancelButton").addEventListener("click", resetForm);
document.getElementById("themeButton").addEventListener("click", function() {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
        this.textContent = "Light Mode";
        localStorage.setItem("darkMode", "on");
    } else {
        this.textContent = "Dark Mode";
        localStorage.setItem("darkMode", "off");
    }
});
if (localStorage.getItem("darkMode") === "on") {
    document.body.classList.add("dark");
    document.getElementById("themeButton").textContent = "Light Mode";
}
displayTransactions();