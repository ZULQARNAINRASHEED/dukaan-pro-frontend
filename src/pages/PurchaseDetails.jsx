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
    ReceiptLongOutlined,
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import "./PurchaseDetails.css";

function PurchaseDetails() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [purchase, setPurchase] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadPurchase = async () => {
            try {
                const response = await api.get(`/purchases/${id}`);

                console.log("Purchase Details:", response.data);

                setPurchase(response.data.data);
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load purchase details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadPurchase();
    }, [id]);

    if (loading) {
        return (
            <Box className="purchase-details-loading">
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

                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate("/purchases")}
                    sx={{ mt: 2 }}
                >
                    Back to Purchases
                </Button>
            </Container>
        );
    }

    if (!purchase) {
        return null;
    }

    const total =
        Number(purchase.total_amount) || 0;

    const paid =
        Number(purchase.paid_amount) || 0;

    const pending =
        Number(purchase.remaining_amount) || 0;

    return (
        <Box className="purchase-details-page">
            <Container maxWidth="lg">

                {/* HEADER */}
                <Box className="purchase-details-header">

                    <Box>
                        <Typography className="purchase-details-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="purchase-details-title">
                            Purchase Details
                        </Typography>

                        <Typography className="purchase-details-subtitle">
                            Invoice: {purchase.invoice_number}
                        </Typography>
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate("/purchases")}
                    >
                        Back to Purchases
                    </Button>

                </Box>

                {/* PURCHASE INFO */}
                <Paper className="purchase-details-card">

                    <Box className="purchase-info-header">

                        <Box className="purchase-receipt-icon">
                            <ReceiptLongOutlined />
                        </Box>

                        <Box>
                            <Typography className="invoice-title">
                                {purchase.invoice_number}
                            </Typography>

                            <Typography className="purchase-date">
                                {purchase.created_at
                                    ? new Date(
                                          purchase.created_at
                                      ).toLocaleString()
                                    : "-"}
                            </Typography>
                        </Box>

                    </Box>

                    <Divider sx={{ my: 3 }} />

                    <Box className="supplier-info">

                        <Box>
                            <Typography className="info-label">
                                Supplier
                            </Typography>

                            <Typography className="info-value">
                                {purchase.supplier_name ||
                                    "Unknown Supplier"}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography className="info-label">
                                Note
                            </Typography>

                            <Typography className="info-value">
                                {purchase.note || "No note"}
                            </Typography>
                        </Box>

                    </Box>

                </Paper>

                {/* ITEMS */}
                <Paper className="purchase-details-card">

                    <Typography className="section-title">
                        Purchase Items
                    </Typography>

                    <Typography className="section-subtitle">
                        Products included in this purchase.
                    </Typography>

                    <Box className="purchase-items">

                        <Box className="purchase-item-row purchase-item-head">

                            <Typography>
                                Product
                            </Typography>

                            <Typography>
                                Quantity
                            </Typography>

                            <Typography>
                                Price
                            </Typography>

                            <Typography>
                                Total
                            </Typography>

                        </Box>

                        {(purchase.items || []).map((item) => {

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
                                    className="purchase-item-row"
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
                <Paper className="purchase-details-card">

                    <Typography className="section-title">
                        Payment Summary
                    </Typography>

                    <Stack
                        spacing={2}
                        sx={{ mt: 3 }}
                    >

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

export default PurchaseDetails;