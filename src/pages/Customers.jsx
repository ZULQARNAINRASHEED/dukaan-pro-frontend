import { useEffect, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Container,
    Divider,
    Grid,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import {
    PeopleOutlined,
    PersonAddOutlined,
    SearchOutlined,
    DeleteOutlined,
    WhatsApp,
    ArrowBackOutlined,
    PaymentsOutlined,
    CheckCircleOutlined,
} from "@mui/icons-material";
import api from "../api/axios";
import "./Customers.css";

// Keep only digits; 03xx -> 92 + rest (Pakistan WhatsApp format)
function toWhatsAppNumber(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("92")) return digits;
    if (digits.startsWith("0")) return `92${digits.slice(1)}`;
    return digits;
}

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ name: "", phone: "", address: "" });
    const [formError, setFormError] = useState("");

    // Detail view (same page)
    const [selected, setSelected] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [paying, setPaying] = useState(false);
    const [payError, setPayError] = useState("");
    const [payOk, setPayOk] = useState("");
    const [payment, setPayment] = useState({
        amount: "",
        sale_id: "",
        payment_method: "cash",
        note: "",
    });

    const loadCustomers = async () => {
        try {
            setError("");
            const res = await api.get("/customers");
            const list = res.data?.customers || res.data?.data ||
                (Array.isArray(res.data) ? res.data : []);
            setCustomers(list);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Unable to load customers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    const openDetail = async (customer) => {
        setSelected(customer);
        setPayError("");
        setPayOk("");
        setPayment({ amount: "", sale_id: "", payment_method: "cash", note: "" });
        try {
            setDetailLoading(true);
            const res = await api.get(`/customers/${customer.id}`);
            // Backend may return the customer directly or wrapped in { customer }
            const detail = res.data?.customer || res.data;
            setSelected(detail);
        } catch (err) {
            // List row data is enough to show the detail view; only log.
            console.error(err);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!form.name.trim() || !form.phone.trim()) {
            setFormError("Name and phone are required.");
            return;
        }
        try {
            setSaving(true);
            setFormError("");
            await api.post("/customers", {
                name: form.name.trim(),
                phone: form.phone.trim(),
                address: form.address.trim(),
            });
            setForm({ name: "", phone: "", address: "" });
            setShowForm(false);
            loadCustomers();
        } catch (err) {
            console.error(err);
            setFormError(
                err.response?.data?.message || "Could not add customer."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this customer?")) return;
        try {
            await api.delete(`/customers/${id}`);
            if (selected?.id === id) setSelected(null);
            loadCustomers();
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Could not delete customer."
            );
        }
    };

    const handlePayment = async () => {
        const amount = Number(payment.amount);
        if (!amount || amount <= 0) {
            setPayError("Enter a valid amount.");
            return;
        }
        try {
            setPaying(true);
            setPayError("");
            setPayOk("");
            await api.post(`/customers/${selected.id}/payments`, {
                amount,
                sale_id: payment.sale_id ? Number(payment.sale_id) : undefined,
                payment_method: payment.payment_method,
                note: payment.note.trim(),
            });
            setPayOk("Payment received. Udhar updated.");
            setPayment({
                amount: "",
                sale_id: "",
                payment_method: "cash",
                note: "",
            });
            await loadCustomers();
            await openDetail(selected);
        } catch (err) {
            console.error(err);
            setPayError(
                err.response?.data?.message || "Could not record payment."
            );
        } finally {
            setPaying(false);
        }
    };

    const filtered = customers.filter((c) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            (c.name || "").toLowerCase().includes(q) ||
            (c.phone || "").includes(q)
        );
    });

    const totalUdhar = customers.reduce(
        (sum, c) => sum + Number(c.udhar_balance || 0),
        0
    );
    const clearCount = customers.filter(
        (c) => Number(c.udhar_balance || 0) <= 0
    ).length;

    // Udhar sales for the selected customer (backend field name may vary)
    const udharSales =
        selected?.udhar_sales || selected?.sales || selected?.udharSales || [];
    const udharRemaining = (sale) =>
        Number(
            sale.remaining_amount ??
                sale.remaining ??
                Number(sale.total_amount || sale.total || 0) -
                    Number(sale.paid_amount || sale.paid || 0)
        );

    if (loading) {
        return (
            <Box className="page-loading">
                <CircularProgress sx={{ color: "#8b5cf6" }} />
            </Box>
        );
    }

    if (error && customers.length === 0) {
        return (
            <Container sx={{ py: 5 }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
                <Button
                    variant="contained"
                    className="btn-primary"
                    onClick={() => {
                        setLoading(true);
                        loadCustomers();
                    }}
                >
                    Try Again
                </Button>
            </Container>
        );
    }

    return (
        <Box className="customers-page">
            <Container maxWidth="xl">
                {/* ============ HEADER ============ */}
                <Box className="page-header fade-up">
                    <Box>
                        <Typography className="page-eyebrow">
                            DUKAAN PRO
                        </Typography>
                        <Typography className="page-title">
                            Customers
                        </Typography>
                        <Typography className="page-description">
                            Customer udhar (credit) — who owes what, and
                            receive payments.
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        className="btn-primary"
                        startIcon={<PersonAddOutlined />}
                        onClick={() => setShowForm((v) => !v)}
                    >
                        {showForm ? "Close Form" : "Add Customer"}
                    </Button>
                </Box>

                {/* ============ STATS ============ */}
                <Grid container spacing={2.5} sx={{ mb: 3 }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper className="stat-card fade-up">
                            <Typography className="stat-title">
                                Total Customers
                            </Typography>
                            <Typography className="stat-value">
                                {customers.length}
                            </Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper
                            className="stat-card fade-up"
                            style={{ animationDelay: "0.08s" }}
                        >
                            <Typography className="stat-title">
                                Total Udhar
                            </Typography>
                            <Typography className="stat-value amber">
                                Rs. {totalUdhar.toLocaleString()}
                            </Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper
                            className="stat-card fade-up"
                            style={{ animationDelay: "0.16s" }}
                        >
                            <Typography className="stat-title">
                                Clear Customers
                            </Typography>
                            <Typography className="stat-value green">
                                {clearCount}
                            </Typography>
                        </Paper>
                    </Grid>
                </Grid>

                {/* ============ ADD FORM ============ */}
                {showForm && (
                    <Paper className="form-card fade-up" sx={{ mb: 3 }}>
                        <Typography className="card-title">
                            Add Customer
                        </Typography>
                        {formError && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                                {formError}
                            </Alert>
                        )}
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={2}
                            sx={{ mt: 2 }}
                        >
                            <TextField
                                label="Name"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                                fullWidth
                                className="form-field"
                            />
                            <TextField
                                label="Phone"
                                placeholder="03xx-xxxxxxx"
                                value={form.phone}
                                onChange={(e) =>
                                    setForm({ ...form, phone: e.target.value })
                                }
                                fullWidth
                                className="form-field"
                            />
                            <TextField
                                label="Address (optional)"
                                value={form.address}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        address: e.target.value,
                                    })
                                }
                                fullWidth
                                className="form-field"
                            />
                            <Button
                                variant="contained"
                                className="btn-primary"
                                onClick={handleAdd}
                                disabled={saving}
                                sx={{ minWidth: 120 }}
                            >
                                {saving ? "Saving..." : "Save"}
                            </Button>
                        </Stack>
                    </Paper>
                )}

                {/* ============ SEARCH ============ */}
                <Paper className="search-card fade-up" sx={{ mb: 3 }}>
                    <SearchOutlined className="search-icon" />
                    <TextField
                        placeholder="Search by name or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        fullWidth
                        variant="standard"
                        className="search-input"
                        InputProps={{ disableUnderline: true }}
                    />
                </Paper>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Grid container spacing={2.5}>
                    {/* ============ CUSTOMER LIST ============ */}
                    <Grid size={{ xs: 12, md: selected ? 6 : 12 }}>
                        <Paper className="list-card fade-up">
                            <Typography className="card-title">
                                All Customers ({filtered.length})
                            </Typography>
                            {filtered.length === 0 ? (
                                <Typography className="empty-text">
                                    No customers found. Add your first
                                    customer above.
                                </Typography>
                            ) : (
                                <Box className="customer-list">
                                    {filtered.map((c, i) => {
                                        const udhar = Number(
                                            c.udhar_balance || 0
                                        );
                                        const wa = toWhatsAppNumber(c.phone);
                                        return (
                                            <Box
                                                key={c.id}
                                                className={`customer-row fade-up ${
                                                    selected?.id === c.id
                                                        ? "active"
                                                        : ""
                                                }`}
                                                style={{
                                                    animationDelay: `${i *
                                                        0.04}s`,
                                                }}
                                                onClick={() => openDetail(c)}
                                            >
                                                <Avatar className="customer-avatar">
                                                    {(c.name || "?")[0].toUpperCase()}
                                                </Avatar>
                                                <Box
                                                    sx={{ flex: 1, minWidth: 0 }}
                                                >
                                                    <Typography className="customer-name">
                                                        {c.name}
                                                    </Typography>
                                                    <Typography className="customer-phone">
                                                        {c.phone || "-"}
                                                        {c.address
                                                            ? ` • ${c.address}`
                                                            : ""}
                                                    </Typography>
                                                    <Typography className="customer-sales">
                                                        Total sales: Rs.{" "}
                                                        {Number(
                                                            c.total_sales || 0
                                                        ).toLocaleString()}
                                                    </Typography>
                                                </Box>
                                                <Box className="udhar-box">
                                                    <span
                                                        className={`udhar-badge ${
                                                            udhar > 0
                                                                ? "amber"
                                                                : "green"
                                                        }`}
                                                    >
                                                        {udhar > 0
                                                            ? `Rs. ${udhar.toLocaleString()} udhar`
                                                            : "Clear"}
                                                    </span>
                                                    <Stack
                                                        direction="row"
                                                        spacing={1}
                                                        sx={{ mt: 1 }}
                                                    >
                                                        {wa && udhar > 0 && (
                                                            <Button
                                                                size="small"
                                                                className="btn-whatsapp"
                                                                startIcon={
                                                                    <WhatsApp />
                                                                }
                                                                href={`https://wa.me/${wa}?text=${encodeURIComponent(
                                                                    `Assalam o Alaikum ${c.name}, aap ka Rs. ${udhar.toLocaleString()} udhar baqaya hai — Dukaan Pro`
                                                                )}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                onClick={(e) =>
                                                                    e.stopPropagation()
                                                                }
                                                            >
                                                                Remind
                                                            </Button>
                                                        )}
                                                        <Button
                                                            size="small"
                                                            className="btn-danger-text"
                                                            startIcon={
                                                                <DeleteOutlined />
                                                            }
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDelete(c.id);
                                                            }}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </Stack>
                                                </Box>
                                            </Box>
                                        );
                                    })}
                                </Box>
                            )}
                        </Paper>
                    </Grid>

                    {/* ============ DETAIL + PAYMENT ============ */}
                    {selected && (
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Paper className="detail-card fade-up">
                                <Box className="card-heading">
                                    <Box>
                                        <Typography className="card-title">
                                            {selected.name}
                                        </Typography>
                                        <Typography className="card-subtitle">
                                            {selected.phone || "-"}
                                            {selected.address
                                                ? ` • ${selected.address}`
                                                : ""}
                                        </Typography>
                                    </Box>
                                    <Button
                                        size="small"
                                        className="btn-ghost"
                                        startIcon={<ArrowBackOutlined />}
                                        onClick={() => setSelected(null)}
                                    >
                                        Back
                                    </Button>
                                </Box>
                                <Divider className="dark-divider" />
                                <Box className="detail-udhar">
                                    <span>Total Udhar</span>
                                    <b
                                        className={
                                            Number(
                                                selected.udhar_balance || 0
                                            ) > 0
                                                ? "amber"
                                                : "green"
                                        }
                                    >
                                        Rs.{" "}
                                        {Number(
                                            selected.udhar_balance || 0
                                        ).toLocaleString()}
                                    </b>
                                </Box>

                                <Typography className="section-label">
                                    Udhar Sales
                                </Typography>
                                {detailLoading ? (
                                    <Box sx={{ py: 3, textAlign: "center" }}>
                                        <CircularProgress
                                            size={24}
                                            sx={{ color: "#8b5cf6" }}
                                        />
                                    </Box>
                                ) : udharSales.length === 0 ? (
                                    <Typography className="empty-text">
                                        No udhar sales for this customer.
                                    </Typography>
                                ) : (
                                    <Box className="udhar-sales-list">
                                        {udharSales.map((sale) => (
                                            <Box
                                                key={sale.id}
                                                className="udhar-sale-row"
                                            >
                                                <Box>
                                                    <Typography className="sale-invoice">
                                                        {sale.invoice_number ||
                                                            `#${sale.id}`}
                                                    </Typography>
                                                    <Typography className="sale-date">
                                                        {sale.created_at
                                                            ? new Date(
                                                                  sale.created_at
                                                              ).toLocaleDateString(
                                                                  "en-GB"
                                                              )
                                                            : sale.date || "-"}
                                                    </Typography>
                                                </Box>
                                                <Box
                                                    sx={{ textAlign: "right" }}
                                                >
                                                    <Typography className="sale-total">
                                                        Rs.{" "}
                                                        {Number(
                                                            sale.total_amount ||
                                                                sale.total ||
                                                                0
                                                        ).toLocaleString()}
                                                    </Typography>
                                                    <Typography
                                                        className={`sale-remaining ${
                                                            udharRemaining(
                                                                sale
                                                            ) > 0
                                                                ? "amber"
                                                                : "green"
                                                        }`}
                                                    >
                                                        {udharRemaining(sale) >
                                                        0
                                                            ? `Remaining Rs. ${udharRemaining(
                                                                  sale
                                                              ).toLocaleString()}`
                                                            : "Paid"}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                )}

                                {/* Receive payment */}
                                <Typography
                                    className="section-label"
                                    sx={{ mt: 3 }}
                                >
                                    Receive Payment
                                </Typography>
                                {payError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {payError}
                                    </Alert>
                                )}
                                {payOk && (
                                    <Alert
                                        severity="success"
                                        sx={{ mb: 2 }}
                                        icon={<CheckCircleOutlined />}
                                    >
                                        {payOk}
                                    </Alert>
                                )}
                                <Stack spacing={2}>
                                    <TextField
                                        label="Amount (Rs.)"
                                        type="number"
                                        value={payment.amount}
                                        onChange={(e) =>
                                            setPayment({
                                                ...payment,
                                                amount: e.target.value,
                                            })
                                        }
                                        fullWidth
                                        className="form-field"
                                    />
                                    <TextField
                                        select
                                        label="Against Sale (optional)"
                                        value={payment.sale_id}
                                        onChange={(e) =>
                                            setPayment({
                                                ...payment,
                                                sale_id: e.target.value,
                                            })
                                        }
                                        fullWidth
                                        className="form-field"
                                    >
                                        <MenuItem value="">
                                            General payment (oldest udhar
                                            first)
                                        </MenuItem>
                                        {udharSales
                                            .filter(
                                                (s) =>
                                                    udharRemaining(s) > 0
                                            )
                                            .map((s) => (
                                                <MenuItem
                                                    key={s.id}
                                                    value={String(s.id)}
                                                >
                                                    {s.invoice_number ||
                                                        `#${s.id}`}{" "}
                                                    — Rs.{" "}
                                                    {udharRemaining(
                                                        s
                                                    ).toLocaleString()}{" "}
                                                    remaining
                                                </MenuItem>
                                            ))}
                                    </TextField>
                                    <TextField
                                        select
                                        label="Payment Method"
                                        value={payment.payment_method}
                                        onChange={(e) =>
                                            setPayment({
                                                ...payment,
                                                payment_method: e.target.value,
                                            })
                                        }
                                        fullWidth
                                        className="form-field"
                                    >
                                        <MenuItem value="cash">Cash</MenuItem>
                                        <MenuItem value="bank">
                                            Bank Transfer
                                        </MenuItem>
                                        <MenuItem value="jazzcash">
                                            JazzCash
                                        </MenuItem>
                                    </TextField>
                                    <TextField
                                        label="Note (optional)"
                                        value={payment.note}
                                        onChange={(e) =>
                                            setPayment({
                                                ...payment,
                                                note: e.target.value,
                                            })
                                        }
                                        fullWidth
                                        className="form-field"
                                    />
                                    <Button
                                        variant="contained"
                                        className="btn-primary"
                                        startIcon={<PaymentsOutlined />}
                                        onClick={handlePayment}
                                        disabled={paying}
                                    >
                                        {paying
                                            ? "Saving..."
                                            : "Receive Payment"}
                                    </Button>
                                </Stack>
                            </Paper>
                        </Grid>
                    )}
                </Grid>

                {customers.length === 0 && !loading && (
                    <Box sx={{ mt: 2 }}>
                        <Typography className="empty-text">
                            <PeopleOutlined /> No customers yet — add one
                            to start tracking udhar.
                        </Typography>
                    </Box>
                )}
            </Container>
        </Box>
    );
}

export default Customers;
