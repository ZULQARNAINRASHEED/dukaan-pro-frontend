import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Snackbar,
    TextField,
    Typography,
} from "@mui/material";

import {
    Delete,
    Edit,
    ReceiptLongOutlined,
    Search,
    VisibilityOutlined,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./Sales.css";

function Sales() {
    const navigate = useNavigate();

    const [sales, setSales] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Delete popup
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        saleId: null,
        invoiceNumber: "",
    });

    const [deleting, setDeleting] = useState(false);

    // Success / error popup
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // =========================
    // LOAD SALES
    // =========================

    const loadSales = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/sales");

            console.log("Sales API:", response.data);

            setSales(
                response.data.data ||
                response.data.sales ||
                []
            );
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to load sales."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSales();
    }, []);

    // =========================
    // OPEN DELETE POPUP
    // =========================

    const openDeleteDialog = (sale) => {
        setDeleteDialog({
            open: true,
            saleId: sale.id,
            invoiceNumber: sale.invoice_number || "",
        });
    };

    // =========================
    // CLOSE DELETE POPUP
    // =========================

    const closeDeleteDialog = () => {
        if (deleting) return;

        setDeleteDialog({
            open: false,
            saleId: null,
            invoiceNumber: "",
        });
    };

    // =========================
    // DELETE SALE
    // =========================

    const handleDelete = async () => {
        if (!deleteDialog.saleId) return;

        try {
            setDeleting(true);

            await api.delete(
                `/sales/${deleteDialog.saleId}`
            );

            setSales((previous) =>
                previous.filter(
                    (sale) =>
                        sale.id !== deleteDialog.saleId
                )
            );

            setDeleteDialog({
                open: false,
                saleId: null,
                invoiceNumber: "",
            });

            setSnackbar({
                open: true,
                message: "Sale deleted successfully.",
                severity: "success",
            });

        } catch (err) {
            console.error("Delete sale error:", err);

            setSnackbar({
                open: true,
                message:
                    err.response?.data?.message ||
                    "Unable to delete sale.",
                severity: "error",
            });
        } finally {
            setDeleting(false);
        }
    };

    // =========================
    // SEARCH
    // =========================

    const filteredSales = sales.filter((sale) => {
        const searchText = search
            .toLowerCase()
            .trim();

        return (
            sale.invoice_number
                ?.toLowerCase()
                .includes(searchText) ||
            sale.customer_name
                ?.toLowerCase()
                .includes(searchText)
        );
    });

    // =========================
    // SUMMARY
    // =========================

    const totalSales = sales.reduce(
        (sum, sale) =>
            sum + Number(sale.total_amount || 0),
        0
    );

    const totalPaid = sales.reduce(
        (sum, sale) =>
            sum + Number(sale.paid_amount || 0),
        0
    );

    const totalPending = sales.reduce(
        (sum, sale) =>
            sum + Number(sale.remaining_amount || 0),
        0
    );

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <Box className="sales-loading">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box className="sales-page">
            <Container maxWidth="xl">

                {/* ================= HEADER ================= */}

                <Box className="sales-header">

                    <Box>
                        <Typography className="sales-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="sales-title">
                            Sales
                        </Typography>

                        <Typography className="sales-description">
                            View and manage all your sales transactions.
                        </Typography>
                    </Box>

                    <button
                        className="new-sale-button"
                        onClick={() =>
                            navigate("/sales/new")
                        }
                    >
                        + New Sale
                    </button>

                </Box>

                {/* ================= ERROR ================= */}

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                        onClose={() => setError("")}
                    >
                        {error}
                    </Alert>
                )}

                {/* ================= SUMMARY ================= */}

                <Box className="sales-summary-grid">

                    <Box className="sales-summary-card purple">

                        <ReceiptLongOutlined />

                        <Box>
                            <Typography className="summary-label">
                                Total Sales
                            </Typography>

                            <Typography className="summary-value">
                                Rs.{" "}
                                {totalSales.toLocaleString()}
                            </Typography>
                        </Box>

                    </Box>

                    <Box className="sales-summary-card green">

                        <ReceiptLongOutlined />

                        <Box>
                            <Typography className="summary-label">
                                Total Received
                            </Typography>

                            <Typography className="summary-value">
                                Rs.{" "}
                                {totalPaid.toLocaleString()}
                            </Typography>
                        </Box>

                    </Box>

                    <Box className="sales-summary-card orange">

                        <ReceiptLongOutlined />

                        <Box>
                            <Typography className="summary-label">
                                Total Pending
                            </Typography>

                            <Typography className="summary-value">
                                Rs.{" "}
                                {totalPending.toLocaleString()}
                            </Typography>
                        </Box>

                    </Box>

                </Box>

                {/* ================= SALES CARD ================= */}

                <Paper className="sales-table-card">

                    <Box className="sales-card-header">

                        <Box>
                            <Typography className="sales-card-title">
                                All Sales
                            </Typography>

                            <Typography className="sales-card-subtitle">
                                {filteredSales.length} transaction
                                {filteredSales.length !== 1
                                    ? "s"
                                    : ""}
                            </Typography>
                        </Box>

                        <Box className="sales-header-icon">
                            <ReceiptLongOutlined />
                        </Box>

                    </Box>

                    {/* SEARCH */}

                    <Box className="sales-search-box">

                        <Search />

                        <TextField
                            fullWidth
                            variant="standard"
                            placeholder="Search by invoice or customer..."
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                            InputProps={{
                                disableUnderline: true,
                            }}
                        />

                    </Box>

                    {/* ================= EMPTY ================= */}

                    {filteredSales.length === 0 ? (

                        <Box className="sales-empty">

                            <ReceiptLongOutlined />

                            <Typography className="empty-title">
                                No sales found
                            </Typography>

                            <Typography className="empty-text">
                                {search
                                    ? "Try another search."
                                    : "Create your first sale to see it here."}
                            </Typography>

                        </Box>

                    ) : (

                        <Box className="sales-table-wrapper">

                            <Box className="sales-table">

                                {/* HEADER */}

                                <Box className="sales-table-row sales-table-head">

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

                                    <Typography>
                                        Paid
                                    </Typography>

                                    <Typography>
                                        Pending
                                    </Typography>

                                    <Typography>
                                        Action
                                    </Typography>

                                </Box>

                                {/* SALES */}

                                {filteredSales.map((sale) => {

                                    const total =
                                        Number(
                                            sale.total_amount
                                        ) || 0;

                                    const paid =
                                        Number(
                                            sale.paid_amount
                                        ) || 0;

                                    const pending =
                                        Number(
                                            sale.remaining_amount
                                        ) || 0;

                                    return (
                                        <Box
                                            key={sale.id}
                                            className="sales-table-row"
                                        >

                                            {/* INVOICE */}

                                            <Box>
                                                <Typography className="invoice-number">
                                                    {sale.invoice_number ||
                                                        "-"}
                                                </Typography>

                                                <Typography className="sale-id">
                                                    #{sale.id}
                                                </Typography>
                                            </Box>

                                            {/* CUSTOMER */}

                                            <Typography className="customer-name">
                                                {sale.customer_name ||
                                                    "Walk-in Customer"}
                                            </Typography>

                                            {/* DATE */}

                                            <Typography className="sale-date">
                                                {sale.created_at
                                                    ? new Date(
                                                          sale.created_at
                                                      ).toLocaleDateString()
                                                    : "-"}
                                            </Typography>

                                            {/* TOTAL */}

                                            <Typography className="amount">
                                                Rs.{" "}
                                                {total.toLocaleString()}
                                            </Typography>

                                            {/* PAID */}

                                            <Typography className="paid">
                                                Rs.{" "}
                                                {paid.toLocaleString()}
                                            </Typography>

                                            {/* PENDING */}

                                            <Typography
                                                className={
                                                    pending > 0
                                                        ? "pending"
                                                        : "paid"
                                                }
                                            >
                                                Rs.{" "}
                                                {pending.toLocaleString()}
                                            </Typography>

                                            {/* ACTIONS */}

                                            <Box className="sale-actions">

                                                {/* VIEW */}

                                                <button
                                                    className="action-button view"
                                                    title="View Sale"
                                                    onClick={() =>
                                                        navigate(
                                                            `/sales/${sale.id}`
                                                        )
                                                    }
                                                >
                                                    <VisibilityOutlined
                                                        fontSize="small"
                                                    />
                                                </button>

                                                {/* EDIT */}

                                                <button
                                                    className="action-button edit"
                                                    title="Edit Sale"
                                                    onClick={() =>
                                                        navigate(
                                                            `/sales/edit/${sale.id}`
                                                        )
                                                    }
                                                >
                                                    <Edit
                                                        fontSize="small"
                                                    />
                                                </button>

                                                {/* DELETE */}

                                                <button
                                                    className="action-button delete"
                                                    title="Delete Sale"
                                                    onClick={() =>
                                                        openDeleteDialog(
                                                            sale
                                                        )
                                                    }
                                                >
                                                    <Delete
                                                        fontSize="small"
                                                    />
                                                </button>

                                            </Box>

                                        </Box>
                                    );
                                })}

                            </Box>
                        </Box>
                    )}

                </Paper>

            </Container>

            {/* =================================================
                DELETE CONFIRMATION POPUP
            ================================================= */}

            <Dialog
                open={deleteDialog.open}
                onClose={closeDeleteDialog}
                PaperProps={{
                    sx: {
                        background:
                            "#11111b",
                        color: "#ffffff",
                        border:
                            "1px solid rgba(139, 92, 246, 0.35)",
                        borderRadius: "18px",
                        width: "100%",
                        maxWidth: "430px",
                        boxShadow:
                            "0 25px 70px rgba(0,0,0,0.65)",
                    },
                }}
            >

                <DialogTitle
                    sx={{
                        fontWeight: 800,
                        fontSize: "20px",
                        color: "#ffffff",
                    }}
                >
                    Delete Sale?
                </DialogTitle>

                <DialogContent>

                    <Typography
                        sx={{
                            color: "#94a3b8",
                            lineHeight: 1.7,
                        }}
                    >
                        Are you sure you want to delete this sale?
                    </Typography>

                    {deleteDialog.invoiceNumber && (
                        <Box
                            sx={{
                                mt: 2,
                                p: 1.5,
                                borderRadius: "10px",
                                background:
                                    "rgba(139, 92, 246, 0.10)",
                                border:
                                    "1px solid rgba(139, 92, 246, 0.20)",
                            }}
                        >
                            <Typography
                                sx={{
                                    color: "#a78bfa",
                                    fontWeight: 700,
                                    fontSize: "14px",
                                }}
                            >
                                {deleteDialog.invoiceNumber}
                            </Typography>
                        </Box>
                    )}

                    <Typography
                        sx={{
                            mt: 2,
                            color: "#f87171",
                            fontSize: "13px",
                        }}
                    >
                        This action cannot be undone.
                    </Typography>

                </DialogContent>

                <DialogActions
                    sx={{
                        px: 3,
                        pb: 3,
                        gap: 1,
                    }}
                >

                    <Button
                        onClick={closeDeleteDialog}
                        disabled={deleting}
                        sx={{
                            color: "#cbd5e1",
                            border:
                                "1px solid rgba(148,163,184,0.25)",
                            borderRadius: "9px",
                            px: 2.5,
                            "&:hover": {
                                background:
                                    "rgba(148,163,184,0.08)",
                            },
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleDelete}
                        disabled={deleting}
                        startIcon={
                            deleting ? (
                                <CircularProgress
                                    size={16}
                                    color="inherit"
                                />
                            ) : (
                                <Delete />
                            )
                        }
                        sx={{
                            borderRadius: "9px",
                            px: 2.5,
                            fontWeight: 700,
                        }}
                    >
                        {deleting
                            ? "Deleting..."
                            : "Delete Sale"}
                    </Button>

                </DialogActions>

            </Dialog>

            {/* ================= SNACKBAR ================= */}

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() =>
                    setSnackbar({
                        ...snackbar,
                        open: false,
                    })
                }
            >
                <Alert
                    severity={snackbar.severity}
                    variant="filled"
                    onClose={() =>
                        setSnackbar({
                            ...snackbar,
                            open: false,
                        })
                    }
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>

        </Box>
    );
}

export default Sales;