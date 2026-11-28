import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Divider,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

import {
    ArrowBack,
    Delete,
    Edit,
    ReceiptLongOutlined,
} from "@mui/icons-material";

import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import "./SaleDetails.css";

function SaleDetails() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [sale, setSale] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const loadSale = async () => {
            try {
                const response = await api.get(`/sales/${id}`);
                setSale(response.data.data);
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                        "Unable to load sale details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadSale();
    }, [id]);

    const handleDelete = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this sale?"
        );

        if (!confirmed) return;

        try {
            setDeleting(true);

            await api.delete(`/sales/${id}`);

            navigate("/sales");
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                    "Unable to delete sale."
            );

            setDeleting(false);
        }
    };

    const handleEdit = () => {
        navigate(`/sales/edit/${id}`);
    };

    if (loading) {
        return (
            <Box className="sale-details-loading">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Container sx={{ py: 5 }}>
                <Alert severity="error">{error}</Alert>

                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate("/sales")}
                    sx={{ mt: 2 }}
                >
                    Back to Sales
                </Button>
            </Container>
        );
    }

    if (!sale) return null;

    const total = Number(sale.total_amount) || 0;
    const paid = Number(sale.paid_amount) || 0;
    const pending = Number(sale.remaining_amount) || 0;

    return (
        <Box className="sale-details-page">
            <Container maxWidth="lg">

                {/* HEADER */}
                <Box className="sale-details-header">

                    <Box>
                        <Typography className="sale-details-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="sale-details-title">
                            Sale Details
                        </Typography>

                        <Typography className="sale-details-subtitle">
                            Invoice: {sale.invoice_number}
                        </Typography>
                    </Box>

                    <Stack
                        direction="row"
                        spacing={1.5}
                        flexWrap="wrap"
                    >
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBack />}
                            onClick={() => navigate("/sales")}
                        >
                            Back to Sales
                        </Button>

                        <Button
                            variant="contained"
                            startIcon={<Edit />}
                            onClick={handleEdit}
                        >
                            Edit
                        </Button>

                        <Button
                            variant="contained"
                            color="error"
                            startIcon={<Delete />}
                            onClick={handleDelete}
                            disabled={deleting}
                        >
                            {deleting ? "Deleting..." : "Delete"}
                        </Button>
                    </Stack>

                </Box>

                {/* SALE INFO */}
                <Paper className="sale-details-card">

                    <Box className="sale-info-header">

                        <Box className="sale-receipt-icon">
                            <ReceiptLongOutlined />
                        </Box>

                        <Box>
                            <Typography className="invoice-title">
                                {sale.invoice_number}
                            </Typography>

                            <Typography className="sale-date">
                                {sale.created_at
                                    ? new Date(
                                          sale.created_at
                                      ).toLocaleString()
                                    : "-"}
                            </Typography>
                        </Box>

                    </Box>

                    <Divider sx={{ my: 3 }} />

                    <Box className="customer-info">

                        <Box>
                            <Typography className="info-label">
                                Customer
                            </Typography>

                            <Typography className="info-value">
                                {sale.customer_name ||
                                    "Walk-in Customer"}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography className="info-label">
                                Note
                            </Typography>

                            <Typography className="info-value">
                                {sale.note || "No note"}
                            </Typography>
                        </Box>

                    </Box>

                </Paper>

                {/* SALE ITEMS */}
                <Paper className="sale-details-card">

                    <Typography className="section-title">
                        Sale Items
                    </Typography>

                    <Typography className="section-subtitle">
                        Products included in this sale.
                    </Typography>

                    <Box className="sale-items">

                        <Box className="sale-item-row sale-item-head">
                            <Typography>Product</Typography>
                            <Typography>Quantity</Typography>
                            <Typography>Price</Typography>
                            <Typography>Total</Typography>
                        </Box>

                        {(sale.items || []).map((item) => {

                            const quantity =
                                Number(item.quantity) || 0;

                            const price =
                                Number(item.price) || 0;

                            const itemTotal =
                                Number(item.total) ||
                                price * quantity;

                            return (
                                <Box
                                    key={item.id}
                                    className="sale-item-row"
                                >

                                    <Typography className="item-product">
                                        {item.product?.name ||
                                            "Unknown Product"}
                                    </Typography>

                                    <Typography>
                                        {quantity}
                                    </Typography>

                                    <Typography>
                                        Rs.{" "}
                                        {price.toLocaleString()}
                                    </Typography>

                                    <Typography className="item-total">
                                        Rs.{" "}
                                        {itemTotal.toLocaleString()}
                                    </Typography>

                                </Box>
                            );
                        })}

                    </Box>

                </Paper>

                {/* PAYMENT */}
                <Paper className="sale-details-card">

                    <Typography className="section-title">
                        Payment Summary
                    </Typography>

                    <Stack spacing={2} sx={{ mt: 3 }}>

                        <Box className="payment-row">

                            <Typography>
                                Total Amount
                            </Typography>

                            <Typography className="payment-total">
                                Rs. {total.toLocaleString()}
                            </Typography>

                        </Box>

                        <Box className="payment-row">

                            <Typography>
                                Paid Amount
                            </Typography>

                            <Typography className="payment-paid">
                                Rs. {paid.toLocaleString()}
                            </Typography>

                        </Box>

                        <Divider />

                        <Box className="payment-row">

                            <Typography>
                                Pending Amount
                            </Typography>

                            <Typography className="payment-pending">
                                Rs. {pending.toLocaleString()}
                            </Typography>

                        </Box>

                    </Stack>

                </Paper>

            </Container>
        </Box>
    );
}

export default SaleDetails;