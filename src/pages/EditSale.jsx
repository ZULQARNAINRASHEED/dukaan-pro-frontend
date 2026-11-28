import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    MenuItem,
    Paper,
    TextField,
    Typography,
} from "@mui/material";

import {
    ArrowBack,
    Save,
} from "@mui/icons-material";

import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import "./EditSale.css";

function EditSale() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [customerName, setCustomerName] = useState("");
    const [paidAmount, setPaidAmount] = useState("");
    const [note, setNote] = useState("");

    const [items, setItems] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [saleResponse, productsResponse] =
                    await Promise.all([
                        api.get(`/sales/${id}`),
                        api.get("/products"),
                    ]);

                const sale = saleResponse.data.data;

                setProducts(
                    productsResponse.data.data || []
                );

                setCustomerName(
                    sale.customer_name || ""
                );

                setPaidAmount(
                    sale.paid_amount || 0
                );

                setNote(
                    sale.note || ""
                );

                setItems(
                    (sale.items || []).map((item) => ({
                        product_id: item.product_id,
                        quantity: item.quantity,
                    }))
                );

            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                        "Unable to load sale."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [id]);

    const handleItemChange = (
        index,
        field,
        value
    ) => {
        setItems((previous) =>
            previous.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                          ...item,
                          [field]: value,
                      }
                    : item
            )
        );
    };

    const addItem = () => {
        setItems((previous) => [
            ...previous,
            {
                product_id: "",
                quantity: 1,
            },
        ]);
    };

    const removeItem = (index) => {
        if (items.length === 1) {
            return;
        }

        setItems((previous) =>
            previous.filter(
                (_, itemIndex) =>
                    itemIndex !== index
            )
        );
    };

    const getProduct = (productId) => {
        return products.find(
            (product) =>
                Number(product.id) ===
                Number(productId)
        );
    };

    const totalAmount = items.reduce(
        (total, item) => {
            const product = getProduct(
                item.product_id
            );

            if (!product) {
                return total;
            }

            return (
                total +
                Number(
                    product.sale_price || 0
                ) *
                    Number(
                        item.quantity || 0
                    )
            );
        },
        0
    );

    const paid = Number(paidAmount || 0);

    const pending = Math.max(
        totalAmount - paid,
        0
    );

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
            items.length === 0 ||
            items.some(
                (item) => !item.product_id
            )
        ) {
            setError(
                "Please select a product for every item."
            );
            return;
        }

        if (
            items.some(
                (item) =>
                    Number(item.quantity) <= 0
            )
        ) {
            setError(
                "Quantity must be greater than zero."
            );
            return;
        }

        if (paid < 0) {
            setError(
                "Paid amount cannot be negative."
            );
            return;
        }

        if (paid > totalAmount) {
            setError(
                "Paid amount cannot be greater than total amount."
            );
            return;
        }

        try {
            setSaving(true);

            const response = await api.put(
                `/sales/${id}`,
                {
                    customer_name:
                        customerName || null,

                    paid_amount: paid,

                    note: note || null,

                    items: items.map(
                        (item) => ({
                            product_id:
                                Number(
                                    item.product_id
                                ),

                            quantity:
                                Number(
                                    item.quantity
                                ),
                        })
                    ),
                }
            );

            console.log(
                "Sale updated:",
                response.data
            );

            setSuccess(
                "Sale updated successfully."
            );

            setTimeout(() => {
                navigate(`/sales/${id}`);
            }, 800);

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                    "Unable to update sale."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Box className="edit-sale-loading">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box className="edit-sale-page">
            <Container maxWidth="lg">

                <Box className="edit-sale-header">

                    <Box>
                        <Typography className="edit-sale-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="edit-sale-title">
                            Edit Sale
                        </Typography>

                        <Typography className="edit-sale-subtitle">
                            Update sale information and items.
                        </Typography>
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() =>
                            navigate(
                                `/sales/${id}`
                            )
                        }
                    >
                        Back
                    </Button>

                </Box>

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                    >
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert
                        severity="success"
                        sx={{ mb: 3 }}
                    >
                        {success}
                    </Alert>
                )}

                <Box
                    component="form"
                    onSubmit={handleSubmit}
                >

                    {/* CUSTOMER */}

                    <Paper className="edit-sale-card">

                        <Typography className="edit-section-title">
                            Customer Information
                        </Typography>

                        <TextField
                            fullWidth
                            label="Customer Name"
                            value={customerName}
                            onChange={(event) =>
                                setCustomerName(
                                    event.target.value
                                )
                            }
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Note"
                            value={note}
                            onChange={(event) =>
                                setNote(
                                    event.target.value
                                )
                            }
                            margin="normal"
                        />

                    </Paper>

                    {/* ITEMS */}

                    <Paper className="edit-sale-card">

                        <Box className="edit-items-header">

                            <Box>
                                <Typography className="edit-section-title">
                                    Sale Items
                                </Typography>

                                <Typography className="edit-section-subtitle">
                                    Update products and quantities.
                                </Typography>
                            </Box>

                            <Button
                                type="button"
                                variant="outlined"
                                onClick={addItem}
                            >
                                + Add Product
                            </Button>

                        </Box>

                        {items.map(
                            (item, index) => {

                                const product =
                                    getProduct(
                                        item.product_id
                                    );

                                const itemTotal =
                                    product
                                        ? Number(
                                              product.sale_price ||
                                                  0
                                          ) *
                                          Number(
                                              item.quantity ||
                                                  0
                                          )
                                        : 0;

                                return (
                                    <Box
                                        className="edit-sale-item"
                                        key={index}
                                    >

                                        <TextField
                                            fullWidth
                                            select
                                            label="Product"
                                            value={
                                                item.product_id
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                handleItemChange(
                                                    index,
                                                    "product_id",
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                        >

                                            {products.map(
                                                (
                                                    product
                                                ) => (
                                                    <MenuItem
                                                        key={
                                                            product.id
                                                        }
                                                        value={
                                                            product.id
                                                        }
                                                    >
                                                        {
                                                            product.name
                                                        }{" "}
                                                        — Rs.{" "}
                                                        {Number(
                                                            product.sale_price ||
                                                                0
                                                        ).toLocaleString()}
                                                    </MenuItem>
                                                )
                                            )}

                                        </TextField>

                                        <TextField
                                            type="number"
                                            label="Quantity"
                                            value={
                                                item.quantity
                                            }
                                            inputProps={{
                                                min: 0.01,
                                                step: 0.01,
                                            }}
                                            onChange={(
                                                event
                                            ) =>
                                                handleItemChange(
                                                    index,
                                                    "quantity",
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                        />

                                        <TextField
                                            label="Total"
                                            value={`Rs. ${itemTotal.toLocaleString()}`}
                                            disabled
                                        />

                                        <Button
                                            type="button"
                                            color="error"
                                            onClick={() =>
                                                removeItem(
                                                    index
                                                )
                                            }
                                            disabled={
                                                items.length ===
                                                1
                                            }
                                        >
                                            Remove
                                        </Button>

                                    </Box>
                                );
                            }
                        )}

                    </Paper>

                    {/* PAYMENT */}

                    <Paper className="edit-sale-card">

                        <Typography className="edit-section-title">
                            Payment
                        </Typography>

                        <Box className="edit-payment-grid">

                            <Box>
                                <Typography className="edit-label">
                                    Total Amount
                                </Typography>

                                <Typography className="edit-total">
                                    Rs.{" "}
                                    {totalAmount.toLocaleString()}
                                </Typography>
                            </Box>

                            <TextField
                                fullWidth
                                type="number"
                                label="Paid Amount"
                                value={
                                    paidAmount
                                }
                                inputProps={{
                                    min: 0,
                                    step: 0.01,
                                }}
                                onChange={(
                                    event
                                ) =>
                                    setPaidAmount(
                                        event
                                            .target
                                            .value
                                    )
                                }
                            />

                            <Box>
                                <Typography className="edit-label">
                                    Pending
                                </Typography>

                                <Typography className="edit-pending">
                                    Rs.{" "}
                                    {pending.toLocaleString()}
                                </Typography>
                            </Box>

                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            size="large"
                            startIcon={<Save />}
                            disabled={saving}
                            sx={{
                                mt: 4,
                                py: 1.5,
                                background:
                                    "#8b5cf6",
                                "&:hover": {
                                    background:
                                        "#7c3aed",
                                },
                            }}
                        >
                            {saving
                                ? "Updating..."
                                : "Update Sale"}
                        </Button>

                    </Paper>

                </Box>

            </Container>
        </Box>
    );
}

export default EditSale;