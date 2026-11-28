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
    AddShoppingCartOutlined,
    ReceiptLongOutlined,
    VisibilityOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./Purchases.css";

function Purchases() {
    const navigate = useNavigate();

    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadPurchases = async () => {
            try {
                const response = await api.get("/purchases");

                console.log("Purchases API:", response.data);

                setPurchases(
                    response.data.data ||
                    response.data.purchases ||
                    []
                );
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load purchases."
                );
            } finally {
                setLoading(false);
            }
        };

        loadPurchases();
    }, []);

    if (loading) {
        return (
            <Box className="purchases-loading">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box className="purchases-page">
            <Container maxWidth="xl">

                <Box className="purchases-header">

                    <Box>
                        <Typography className="purchases-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="purchases-title">
                            Purchases
                        </Typography>

                        <Typography className="purchases-description">
                            View and manage all your purchase transactions.
                        </Typography>
                    </Box>

                    <button
                        className="new-purchase-button"
                        onClick={() => navigate("/purchases/new")}
                    >
                        + New Purchase
                    </button>

                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                <Paper className="purchases-table-card">

                    <Box className="purchases-card-header">

                        <Box>
                            <Typography className="purchases-card-title">
                                All Purchases
                            </Typography>

                            <Typography className="purchases-card-subtitle">
                                {purchases.length} purchase
                                {purchases.length !== 1 ? "s" : ""}
                            </Typography>
                        </Box>

                        <ReceiptLongOutlined />

                    </Box>

                    {purchases.length === 0 ? (

                        <Box className="purchases-empty">

                            <AddShoppingCartOutlined />

                            <Typography>
                                No purchases found.
                            </Typography>

                            <Typography>
                                Create your first purchase to see it here.
                            </Typography>

                        </Box>

                    ) : (

                        <Box className="purchases-table-wrapper">

                            <Box className="purchases-table">

                                <Box className="purchases-table-row purchases-table-head">

                                    <Typography>
                                        Invoice
                                    </Typography>

                                    <Typography>
                                        Supplier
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

                                {purchases.map((purchase) => {

                                    const total =
                                        Number(
                                            purchase.total_amount
                                        ) || 0;

                                    const paid =
                                        Number(
                                            purchase.paid_amount
                                        ) || 0;

                                    const pending =
                                        Number(
                                            purchase.remaining_amount
                                        ) || 0;

                                    return (
                                        <Box
                                            key={purchase.id}
                                            className="purchases-table-row"
                                        >

                                            <Typography className="purchase-invoice">
                                                {purchase.invoice_number || "-"}
                                            </Typography>

                                            <Typography>
                                                {purchase.supplier_name ||
                                                    "Unknown Supplier"}
                                            </Typography>

                                            <Typography>
                                                {purchase.created_at
                                                    ? new Date(
                                                          purchase.created_at
                                                      ).toLocaleDateString()
                                                    : "-"}
                                            </Typography>

                                            <Typography className="purchase-amount">
                                                Rs.{" "}
                                                {total.toLocaleString()}
                                            </Typography>

                                            <Typography className="purchase-paid">
                                                Rs.{" "}
                                                {paid.toLocaleString()}
                                            </Typography>

                                            <Typography
                                                className={
                                                    pending > 0
                                                        ? "purchase-pending"
                                                        : "purchase-paid"
                                                }
                                            >
                                                Rs.{" "}
                                                {pending.toLocaleString()}
                                            </Typography>

                                            <button
                                                className="view-purchase-button"
                                                onClick={() =>
                                                    navigate(
                                                        `/purchases/${purchase.id}`
                                                    )
                                                }
                                            >
                                                <VisibilityOutlined
                                                    fontSize="small"
                                                />

                                                View
                                            </button>

                                        </Box>
                                    );
                                })}

                            </Box>

                        </Box>

                    )}

                </Paper>

            </Container>
        </Box>
    );
}

export default Purchases;