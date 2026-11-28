import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";

import NewSale from "./pages/NewSale";
import Sales from "./pages/Sales";
import SaleDetails from "./pages/SaleDetails";
import EditSale from "./pages/EditSale";

import Purchases from "./pages/Purchases";
import NewPurchase from "./pages/NewPurchase";
import PurchaseDetails from "./pages/PurchaseDetails";

import Stock from "./pages/Stock";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import Expenses from "./pages/Expenses";
import ProfitReport from "./pages/ProfitReport";


function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* =========================
                    PUBLIC ROUTES
                ========================= */}

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/register"
                            replace
                        />
                    }
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />


                {/* =========================
                    PROTECTED ROUTES
                ========================= */}

                <Route element={<ProtectedRoute />}>

                    {/* Dashboard */}

                    <Route
                        path="/dashboard"
                        element={
                            <Layout>
                                <Dashboard />
                            </Layout>
                        }
                    />


                    {/* =========================
                        PRODUCTS
                    ========================= */}

                    <Route
                        path="/products"
                        element={
                            <Layout>
                                <Products />
                            </Layout>
                        }
                    />

                    <Route
                        path="/products/add"
                        element={
                            <Layout>
                                <AddProduct />
                            </Layout>
                        }
                    />

                    <Route
                        path="/products/edit/:id"
                        element={
                            <Layout>
                                <EditProduct />
                            </Layout>
                        }
                    />


                    {/* =========================
                        SALES
                    ========================= */}

                    <Route
                        path="/sales"
                        element={
                            <Layout>
                                <Sales />
                            </Layout>
                        }
                    />

                    <Route
                        path="/sales/new"
                        element={
                            <Layout>
                                <NewSale />
                            </Layout>
                        }
                    />

                    <Route
                        path="/sales/:id"
                        element={
                            <Layout>
                                <SaleDetails />
                            </Layout>
                        }
                    />

                    <Route
                        path="/sales/edit/:id"
                        element={
                            <Layout>
                                <EditSale />
                            </Layout>
                        }
                    />


                    {/* =========================
                        PURCHASES
                    ========================= */}

                    <Route
                        path="/purchases"
                        element={
                            <Layout>
                                <Purchases />
                            </Layout>
                        }
                    />

                    <Route
                        path="/purchases/new"
                        element={
                            <Layout>
                                <NewPurchase />
                            </Layout>
                        }
                    />

                    <Route
                        path="/purchases/:id"
                        element={
                            <Layout>
                                <PurchaseDetails />
                            </Layout>
                        }
                    />


                    {/* =========================
                        STOCK
                    ========================= */}

                    <Route
                        path="/stock"
                        element={
                            <Layout>
                                <Stock />
                            </Layout>
                        }
                    />


                    {/* =========================
                        REPORTS
                    ========================= */}

                    <Route
                        path="/reports"
                        element={
                            <Layout>
                                <Reports />
                            </Layout>
                        }
                    />


                    {/* =========================
                        CUSTOMERS (Udhar Khata)
                    ========================= */}

                    <Route
                        path="/customers"
                        element={
                            <Layout>
                                <Customers />
                            </Layout>
                        }
                    />


                    {/* =========================
                        SUPPLIERS
                    ========================= */}

                    <Route
                        path="/suppliers"
                        element={
                            <Layout>
                                <Suppliers />
                            </Layout>
                        }
                    />


                    {/* =========================
                        EXPENSES
                    ========================= */}

                    <Route
                        path="/expenses"
                        element={
                            <Layout>
                                <Expenses />
                            </Layout>
                        }
                    />


                    {/* =========================
                        PROFIT REPORT
                    ========================= */}

                    <Route
                        path="/reports/profit"
                        element={
                            <Layout>
                                <ProfitReport />
                            </Layout>
                        }
                    />


                    {/* =========================
                        SETTINGS
                    ========================= */}

                    <Route
                        path="/settings"
                        element={
                            <Layout>
                                <Settings />
                            </Layout>
                        }
                    />

                </Route>


                {/* =========================
                    UNKNOWN URL
                ========================= */}

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/register"
                            replace
                        />
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
