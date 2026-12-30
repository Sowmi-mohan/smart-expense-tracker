
import { useMemo, useState } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Plus,
  Search,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Menu,
  X,
  Trash2,
  Coffee,
  ShoppingBag,
  Car,
  BriefcaseBusiness,
  Utensils,
  GraduationCap,
  CircleDollarSign,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const initialTransactions = [
  { id: 1, title: "Monthly Salary", category: "Salary", type: "income", amount: 25000, date: "2026-12-02", method: "Bank Transfer" },
  { id: 2, title: "Grocery Shopping", category: "Food", type: "expense", amount: 1800, date: "2026-12-04", method: "UPI" },
  { id: 3, title: "College Fees", category: "Education", type: "expense", amount: 4500, date: "2026-12-06", method: "Bank Transfer" },
  { id: 4, title: "Freelance Work", category: "Other Income", type: "income", amount: 3500, date: "2026-12-09", method: "UPI" },
  { id: 5, title: "Shopping", category: "Shopping", type: "expense", amount: 1200, date: "2026-12-11", method: "Card" },
  { id: 6, title: "Transport", category: "Transport", type: "expense", amount: 650, date: "2026-12-13", method: "UPI" },
];

const initialBudgets = [
  { id: 1, name: "Food", limit: 4000, spent: 1800, color: "#A78BFA" },
  { id: 2, name: "Education", limit: 6000, spent: 4500, color: "#38BDF8" },
  { id: 3, name: "Shopping", limit: 3000, spent: 1200, color: "#F472B6" },
  { id: 4, name: "Transport", limit: 2000, spent: 650, color: "#34D399" },
];

const chartData = [
  { month: "Jul", income: 18000, expense: 9000 },
  { month: "Aug", income: 21000, expense: 11500 },
  { month: "Sep", income: 19500, expense: 10500 },
  { month: "Oct", income: 24000, expense: 14000 },
  { month: "Nov", income: 22000, expense: 12000 },
  { month: "Dec", income: 28500, expense: 8150 },
];

const categoryIcons = {
  Food: Utensils,
  Shopping: ShoppingBag,
  Transport: Car,
  Education: GraduationCap,
  Salary: BriefcaseBusiness,
  "Other Income": CircleDollarSign,
};

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

function App() {
  const [page, setPage] = useState("Dashboard");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [budgets, setBudgets] = useState(initialBudgets);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Food",
    type: "expense",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    method: "UPI",
  });

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = income - expenses;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter = filter === "all" || t.type === filter;

      return matchesSearch && matchesFilter;
    });
  }, [transactions, search, filter]);

  function addTransaction(event) {
    event.preventDefault();

    const amount = Number(form.amount);

    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid title and amount.");
      return;
    }

    const newTransaction = {
      ...form,
      id: Date.now(),
      amount,
    };

    setTransactions((previous) => [newTransaction, ...previous]);

    if (form.type === "expense") {
      setBudgets((previous) =>
        previous.map((budget) =>
          budget.name === form.category
            ? { ...budget, spent: budget.spent + amount }
            : budget
        )
      );
    }

    setForm({
      title: "",
      category: "Food",
      type: "expense",
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      method: "UPI",
    });

    setShowForm(false);
  }

  function deleteTransaction(id) {
    const selected = transactions.find((t) => t.id === id);
    if (!selected) return;

    setTransactions((previous) => previous.filter((t) => t.id !== id));

    if (selected.type === "expense") {
      setBudgets((previous) =>
        previous.map((budget) =>
          budget.name === selected.category
            ? { ...budget, spent: Math.max(0, budget.spent - Number(selected.amount)) }
            : budget
        )
      );
    }
  }

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Transactions", icon: ArrowLeftRight },
    { name: "Budgets", icon: Wallet },
    { name: "Analytics", icon: ChartNoAxesCombined },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Wallet size={22} /></div>
          <span>Spend<span className="brand-accent">Wise</span></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}><X /></button>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav>
          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-link ${page === name ? "active" : ""}`}
              onClick={() => {
                setPage(name);
                setMobileMenu(false);
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleDollarSign size={22} /></div>
            <strong>Manage your money</strong>
            <p>Small savings make a big difference.</p>
          </div>
          <button className="nav-link" onClick={() => alert("Settings will be added in the next development phase.")}>
            <Settings size={19} /> Settings
          </button>
          <div className="profile">
            <div className="avatar">S</div>
            <div><strong>My Account</strong><small>Personal Finance</small></div>
          </div>
        </div>
      </aside>

      {mobileMenu && <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu-button" onClick={() => setMobileMenu(true)}><Menu /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications" onClick={() => alert("You're all caught up!")}>
              <Bell size={19} />
            </button>
            <div className="top-avatar">S</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">PERSONAL FINANCE</p>
              <h1>{page === "Dashboard" ? "Welcome back!" : page}</h1>
              <p className="subheading">
                {page === "Dashboard" ? "Here's what's happening with your money." : `Manage and review your ${page.toLowerCase()}.`}
              </p>
            </div>
            <button className="primary-button" onClick={() => setShowForm(true)}>
              <Plus size={18} /> Add transaction
            </button>
          </div>

          {page === "Dashboard" && (
            <>
              <section className="stats-grid">
                <StatCard title="Total Balance" value={currency(balance)} icon={Wallet} note="Income minus expenses" />
                <StatCard title="Total Income" value={currency(income)} icon={TrendingUp} note="Recorded income" positive />
                <StatCard title="Total Expenses" value={currency(expenses)} icon={TrendingDown} note="Recorded expenses" negative />
                <StatCard title="Savings" value={currency(balance)} icon={IndianRupee} note="Current remaining balance" />
              </section>

              <section className="dashboard-grid">
                <div className="panel chart-panel">
                  <div className="panel-heading">
                    <div><h2>Cash flow</h2><p>Income and expenses over time</p></div>
                    <span className="period-pill">Last 6 months</span>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#A78BFA" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F472B6" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#F472B6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#29263A" vertical={false} />
                        <XAxis dataKey="month" stroke="#858197" tickLine={false} axisLine={false} />
                        <YAxis stroke="#858197" tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ background: "#211E31", border: "1px solid #39334F", borderRadius: 12 }} />
                        <Area type="monotone" dataKey="income" stroke="#A78BFA" fill="url(#incomeGradient)" strokeWidth={3} />
                        <Area type="monotone" dataKey="expense" stroke="#F472B6" fill="url(#expenseGradient)" strokeWidth={3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="chart-legend"><span><i className="legend-income" /> Income</span><span><i className="legend-expense" /> Expenses</span></div>
                </div>

                <div className="panel">
                  <div className="panel-heading"><div><h2>Budget overview</h2><p>Category spending</p></div></div>
                  <div className="budget-list">
                    {budgets.map((b) => (
                      <BudgetProgress key={b.id} budget={b} />
                    ))}
                  </div>
                  <button className="text-button" onClick={() => setPage("Budgets")}>View all budgets →</button>
                </div>
              </section>

              <TransactionTable
                transactions={transactions.slice(0, 5)}
                onDelete={deleteTransaction}
                compact
                onViewAll={() => setPage("Transactions")}
              />
            </>
          )}

          {page === "Transactions" && (
            <section className="panel">
              <div className="panel-heading transaction-tools">
                <div><h2>All transactions</h2><p>Review your income and expenses</p></div>
                <div className="filters">
                  <div className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." /></div>
                  <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="all">All types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expenses</option>
                  </select>
                </div>
              </div>
              <TransactionTable transactions={filteredTransactions} onDelete={deleteTransaction} />
            </section>
          )}

          {page === "Budgets" && (
            <section className="budget-page-grid">
              {budgets.map((b) => (
                <div className="panel budget-card" key={b.id}>
                  <div className="budget-card-top">
                    <div className="budget-icon" style={{ color: b.color }}><Wallet /></div>
                    <span className="period-pill">Monthly</span>
                  </div>
                  <h2>{b.name}</h2>
                  <p className="budget-spent">{currency(b.spent)} <span>of {currency(b.limit)}</span></p>
                  <BudgetProgress budget={b} />
                  <p className="budget-remaining">{currency(Math.max(0, b.limit - b.spent))} remaining</p>
                </div>
              ))}
            </section>
          )}

          {page === "Analytics" && (
            <section className="analytics-grid">
              <div className="panel">
                <div className="panel-heading"><div><h2>Spending breakdown</h2><p>By category</p></div></div>
                <div className="pie-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={budgets.map((b) => ({ name: b.name, value: b.spent }))} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={4}>
                        {budgets.map((b) => <Cell key={b.id} fill={b.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#211E31", border: "1px solid #39334F", borderRadius: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="category-legend">
                  {budgets.map((b) => <div key={b.id}><i style={{ background: b.color }} />{b.name}<strong>{currency(b.spent)}</strong></div>)}
                </div>
              </div>
              <div className="panel">
                <div className="panel-heading"><div><h2>Financial summary</h2><p>Current recorded transactions</p></div></div>
                <div className="summary-row"><span>Total income</span><strong className="income-text">{currency(income)}</strong></div>
                <div className="summary-row"><span>Total expenses</span><strong className="expense-text">{currency(expenses)}</strong></div>
                <div className="summary-row"><span>Available balance</span><strong>{currency(balance)}</strong></div>
                <div className="insight-box"><TrendingUp size={20} /><p>Your current balance is calculated from the income and expenses listed in this demo.</p></div>
              </div>
            </section>
          )}
        </div>
      </main>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <form className="transaction-modal" onSubmit={addTransaction}>
            <div className="modal-heading">
              <div><p className="eyebrow">NEW RECORD</p><h2>Add transaction</h2></div>
              <button type="button" className="icon-button" onClick={() => setShowForm(false)}><X /></button>
            </div>
            <label>Transaction title<input required maxLength="150" placeholder="e.g. Grocery shopping" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <label>Transaction type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, category: e.target.value === "income" ? "Salary" : "Food" })}><option value="expense">Expense</option><option value="income">Income</option></select></label>
            <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{(form.type === "income" ? ["Salary", "Other Income"] : ["Food", "Shopping", "Transport", "Education"]).map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Amount (₹)<input required type="number" min="0.01" step="0.01" placeholder="Enter amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
            <label>Date<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
            <label>Payment method<select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}><option>UPI</option><option>Cash</option><option>Card</option><option>Bank Transfer</option></select></label>
            <button className="primary-button submit-button" type="submit"><Plus size={18} /> Save transaction</button>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, note, positive, negative }) {
  return (
    <div className="stat-card">
      <div className="stat-top"><span>{title}</span><div className={`stat-icon ${positive ? "positive" : negative ? "negative" : ""}`}><Icon size={20} /></div></div>
      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

function BudgetProgress({ budget }) {
  const percent = budget.limit > 0 ? Math.min(100, (budget.spent / budget.limit) * 100) : 0;
  return (
    <div className="progress-section">
      <div className="progress-label"><span>{Math.round(percent)}% used</span><span>{currency(budget.limit)}</span></div>
      <div className="progress-track"><div className="progress-fill" style={{ width: `${percent}%`, background: budget.color }} /></div>
    </div>
  );
}

function TransactionTable({ transactions, onDelete, compact, onViewAll }) {
  return (
    <div className="panel transactions-panel">
      <div className="panel-heading">
        <div><h2>{compact ? "Recent transactions" : "Transaction history"}</h2><p>{transactions.length} records shown</p></div>
        {compact && <button className="text-button" onClick={onViewAll}>View all →</button>}
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th><th>ACTION</th></tr></thead>
          <tbody>
            {transactions.map((t) => {
              const Icon = categoryIcons[t.category] || Coffee;
              return (
                <tr key={t.id}>
                  <td><div className="transaction-name"><div className="transaction-icon"><Icon size={17} /></div><strong>{t.title}</strong></div></td>
                  <td><span className="category-pill">{t.category}</span></td>
                  <td>{t.date}</td>
                  <td className={t.type === "income" ? "income-text" : "expense-text"}>{t.type === "income" ? "+" : "−"}{currency(t.amount)}</td>
                  <td><button className="delete-button" aria-label={`Delete ${t.title}`} onClick={() => onDelete(t.id)}><Trash2 size={16} /></button></td>
                </tr>
              );
            })}
            {transactions.length === 0 && <tr><td colSpan="5" className="empty-state">No transactions found. Add your first transaction.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
