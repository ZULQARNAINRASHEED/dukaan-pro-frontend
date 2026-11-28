import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    CircularProgress,
    Container,
    Paper,
    Typography,
} from "@mui/material";

import {
    TrendingUpOutlined,
    PaymentsOutlined,
    Inventory2Outlined,
    WarningAmberOutlined,
    ReceiptLongOutlined,
} from "@mui/icons-material";

import api from "../api/axios";
import "./Reports.css";

function Reports() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadReports = async () => {
            try {
                const response = await api.get("/dashboard");

                console.log("Reports API:", response.data);

                setData(response.data);
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load reports."
                );
            } finally {
                setLoading(false);
            }
        };

        loadReports();
    }, []);

    if (loading) {
        return (
            <Box className="reports-loading">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Container sx={{ py: 5 }}>
                <Alert severity="error">
                    {error}
                </Alert>
            </Container>
        );
    }

    const summary = data?.summary || {};
    const recentSales = data?.recent_sales || [];
    const lowStockItems = data?.low_stock_items || [];

    return (
        <Box className="reports-page">
            <Container maxWidth="xl">

                {/* HEADER */}
                <Box className="reports-header">

                    <Box>
                        <Typography className="reports-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="reports-title">
                            Reports
                        </Typography>

                        <Typography className="reports-description">
                            Overview of your business performance and inventory.
                        </Typography>
                    </Box>

                </Box>

                {/* TODAY */}
                <Typography className="reports-section-title">
                    Today's Overview
                </Typography>

                <Box className="reports-grid">

                    <ReportCard
                        title="Today's Sales"
                        value={`Rs. ${Number(
                            summary.today_sales || 0
                        ).toLocaleString()}`}
                        icon={<TrendingUpOutlined />}
                        className="purple"
                    />

                    <ReportCard
                        title="Today's Received"
                        value={`Rs. ${Number(
                            summary.today_received || 0
                        ).toLocaleString()}`}
                        icon={<PaymentsOutlined />}
                        className="green"
                    />

                    <ReportCard
                        title="Today's Pending"
                        value={`Rs. ${Number(
                            summary.today_remaining || 0
                        ).toLocaleString()}`}
                        icon={<WarningAmberOutlined />}
                        className="orange"
                    />

                </Box>

                {/* OVERALL */}
                <Typography className="reports-section-title">
                    Overall Summary
                </Typography>

                <Box className="reports-grid">

                    <ReportCard
                        title="Total Sales"
                        value={`Rs. ${Number(
                            summary.total_sales || 0
                        ).toLocaleString()}`}
                        icon={<TrendingUpOutlined />}
                        className="purple"
                    />

                    <ReportCard
                        title="Total Received"
                        value={`Rs. ${Number(
                            summary.total_received || 0
                        ).toLocaleString()}`}
                        icon={<PaymentsOutlined />}
                        className="green"
                    />

                    <ReportCard
                        title="Total Pending"
                        value={`Rs. ${Number(
                            summary.total_pending || 0
                        ).toLocaleString()}`}
                        icon={<WarningAmberOutlined />}
                        className="orange"
                    />

                    <ReportCard
                        title="Total Products"
                        value={Number(
                            summary.total_products || 0
                        ).toLocaleString()}
                        icon={<Inventory2Outlined />}
                        className="cyan"
                    />

                    <ReportCard
                        title="Total Stock"
                        value={Number(
                            summary.total_stock || 0
                        ).toLocaleString()}
                        icon={<Inventory2Outlined />}
                        className="blue"
                    />

                    <ReportCard
                        title="Low Stock Products"
                        value={Number(
                            summary.low_stock_products || 0
                        ).toLocaleString()}
                        icon={<WarningAmberOutlined />}
                        className="red"
                    />

                </Box>

                {/* RECENT SALES */}
                <Paper className="reports-card">

                    <Box className="reports-card-header">

                        <Box>
                            <Typography className="reports-card-title">
                                Recent Sales
                            </Typography>

                            <Typography className="reports-card-subtitle">
                                Latest transactions in your store.
                            </Typography>
                        </Box>

                        <ReceiptLongOutlined />

                    </Box>

                    {recentSales.length === 0 ? (

                        <Box className="reports-empty">
                            <Typography>
                                No recent sales found.
                            </Typography>
                        </Box>

                    ) : (

                        <Box className="reports-table-wrapper">

                            <Box className="reports-table">

                                <Box className="reports-table-row reports-table-head">

                                    <Typography>
                                        Invoice
                                    </Typography>

                                    <Typography>
                                        Customer
                                    </Typography>

                                    <Typography>
                                        Date
                                    </Typography>

                                    <Typography>
                                        Total
                                    </Typography>

                                </Box>

                                {recentSales.map((sale) => (

                                    <Box
                                        key={sale.id}
                                        className="reports-table-row"
                                    >

                                        <Typography className="report-invoice">
                                            {sale.invoice_number || "-"}
                                        </Typography>

                                        <Typography>
                                            {sale.customer_name ||
                                                "Walk-in Customer"}
                                        </Typography>

                                        <Typography>
                                            {sale.created_at
                                                ? new Date(
                                                      sale.created_at
                                                  ).toLocaleDateString()
                                                : "-"}
                                        </Typography>

                                        <Typography className="report-amount">
                                            Rs.{" "}
                                            {Number(
                                                sale.total_amount || 0
                                            ).toLocaleString()}
                                        </Typography>

                                    </Box>

                                ))}

                            </Box>

                        </Box>
                    )}

                </Paper>

                {/* LOW STOCK */}
                <Paper className="reports-card">

                    <Box className="reports-card-header">

                        <Box>
                            <Typography className="reports-card-title">
                                Low Stock Items
                            </Typography>

                            <Typography className="reports-card-subtitle">
                                Products that need restocking.
                            </Typography>
                        </Box>

                        <WarningAmberOutlined />

                    </Box>

                    {lowStockItems.length === 0 ? (

                        <Box className="reports-empty">
                            <Typography>
                                No low stock products.
                            </Typography>
                        </Box>

                    ) : (

                        <Box className="reports-table-wrapper">

                            <Box className="reports-table low-stock-table">

                                <Box className="reports-table-row reports-table-head">

                                    <Typography>
                                        Product
                                    </Typography>

                                    <Typography>
                                        Current Stock
                                    </Typography>

                                    <Typography>
                                        Minimum Stock
                                    </Typography>

                                    <Typography>
                                        Status
                                    </Typography>

                                </Box>

                                {lowStockItems.map((product) => (

                                    <Box
                                        key={product.id}
                                        className="reports-table-row"
                                    >

                                        <Typography className="report-product">
                                            {product.name}
                                        </Typography>

                                        <Typography className="stock-danger">
                                            {product.current_stock}
                                        </Typography>

                                        <Typography>
                                            {product.minimum_stock}
                                        </Typography>

                                        <Typography className="low-stock-status">
                                            Low Stock
                                        </Typography>

                                    </Box>

                                ))}

                            </Box>

                        </Box>
                    )}

                </Paper>

            </Container>
        </Box>
    );
}

function ReportCard({
    title,
    value,
    icon,
    className,
}) {
    return (
        <Paper className={`report-card ${className}`}>

            <Box className="report-card-icon">
                {icon}
            </Box>

            <Box>
                <Typography className="report-card-title">
                    {title}
                </Typography>

                <Typography className="report-card-value">
                    {value}
                </Typography>
            </Box>

        </Paper>
    );
}

export default Reports;