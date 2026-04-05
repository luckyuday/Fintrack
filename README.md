# FinTrack - Personal Finance Dashboard

FinTrack is an interactive frontend application designed for users to monitor, log, and analyze their financial activity effectively. Built as an assessment focusing on clean UI design, robust component architecture, and intuitive data management.

## 🚀 Features & Assessment Alignment

- **Dashboard Overview**: Highly visual layout utilizing summary cards to compute Total Balance, Income, and Expenses. Time-based trends are captured via an interactive Recharts Bar Chart, and categorical spending boundaries are highlighted via a clean Donut Chart.
- **Transactions View**: A comprehensive data table of all financial logs including built-in features for searching by description/category, and dropdown filtering by type (Income vs Expense).
- **Simulated Role-Based Mechanics**: Fully functional simulated frontend RBAC. 
  - Switch roles dynamically via the **profile dropdown** in the Navbar!
  - **Viewer**: Read-only browsing across dashboard data and logs.
  - **Admin**: Grants access to extended UI elements (e.g. an inline visual component on the Transactions page) to securely append new transactions onto the state.
- **Actionable Insights**: The Insights page extracts active metrics from the mocked dataset (e.g., identifying the Highest Expense Category, tracking the active Savings Rate, and alerting you if expenses eclipse income boundaries).

### 🌟 Bonus Enhancements Completed:
1. **Dark Mode Integration**: Fully supported smooth theming toggling. Click the Moon/Sun icon in the navigation bar to preview.
2. **Local Storage Persistence**: The underlying Context API is seamlessly synced with `localStorage`, meaning role switches and newly created dashboard transactions will persist automatically on browser reload!
3. **Impeccable Responsiveness**: Driven completely by flexible CSS-grid & flex-box logic, guaranteeing beautiful, native-feeling experiences across mobile orientations compared to native widescreen.

## 📚 Technical Stack

- **Framework**: React 19 + TypeScript (compiled incredibly fast via Vite).
- **Styling**: Tailwind CSS v4 alongside modular `shadcn/ui` layouts (fully mapping native OKLCH theme variables for standardized tokening).
- **Data Visualization**: Recharts.
- **State Management**: Built-in React Context API encapsulated safely within an overarching `<TransactionProvider>` eliminating reliance on complex state architectures like Redux where unnecessary.

## 🛠️ Setup Instructions

Ensure you have Node.js established in your local environment.

1. Navigate to the root folder: `cd Fintech`
2. Install external package dependencies:
   ```bash
   npm install
   ```
3. Boot the local development proxy:
   ```bash
   npm run dev
   ```
4. Access the assessment on `http://localhost:5173`!

## 🧩 Structural Decisions
- **Modularity:** Global data handling is cleanly separated into reusable contexts (`TransactionContext.tsx`) mapping into localized utility handlers (`dashboardUtils.ts`), keeping standard pages purely focused on rendering. 
- **Consistency:** Custom classes were abandoned in favor of reusable `shadcn` thematic tokens (`bg-background`, `text-muted-foreground`), enforcing absolute design consistency across all pages visually.
