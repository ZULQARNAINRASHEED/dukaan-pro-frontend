import { useEffect, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Container,
    Grid,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import {
    LocalShippingOutlined,
    AddOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
} from "@mui/icons-material";
import api from "../api/axios";
import "./Suppliers.css";

const emptyForm = { name: "", company: "", phone: "", address: "" };

function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");

    const loadSuppliers = async () => {
        try {
            setError("");
            const res = await api.get("/suppliers");
            const list = res.data?.suppliers || res.data?.data ||
                (Array.isArray(res.data) ? res.data : []);
            setSuppliers(list);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Unable to load suppliers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSuppliers();
    }, []);

    const startAdd = () => {
        setEditingId(null);
        setForm(emptyForm);
        setFormError("");
        setShowForm(true);
    };

    const startEdit = (s) => {
        setEditingId(s.id);
        setForm({
            name: s.name || "",
            company: s.company || "",
            phone: s.phone || "",
            address: s.address || "",
        });
        setFormError("");
        setShowForm(true);
    };

    const handleSave = async () => {
        if (!form.name.trim()) {
            setFormError("Name is required.");
            return;
        }
        try {
            setSaving(true);
            setFormError("");
            const payload = {
                name: form.name.trim(),
                company: form.company.trim(),
                phone: form.phone.trim(),
                address: form.address.trim(),
            };
            if (editingId) {
                await api.put(`/suppliers/${editingId}`, payload);
            } else {
                await api.post("/suppliers", payload);
            }
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);
            loadSuppliers();
        } catch (err) {
            console.error(err);
            setFormError(
                err.response?.data?.message || "Could not save supplier."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this supplier?")) return;
        try {
            await api.delete(`/suppliers/${id}`);
            loadSuppliers();
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Could not delete supplier."
            );
        }
    };

    const filtered = suppliers.filter((s) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            (s.name || "").toLowerCase().includes(q) ||
            (s.company || "").toLowerCase().includes(q) ||
            (s.phone || "").includes(q)
        );
    });

    if (loading) {
        return (
            <Box className="page-loading">
                <CircularProgress sx={{ color: "#8b5cf6" }} />
            </Box>
        );
    }

    return (
        <Box className="suppliers-page">
            <Container maxWidth="xl">
                <Box className="page-header fade-up">
                    <Box>
                        <Typography className="page-eyebrow">
                            DUKAAN PRO
                        </Typography>
                        <Typography className="page-title">
                            Suppliers
                        </Typography>
                        <Typography className="page-description">
                            Wholesalers and suppliers you buy stock from.
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        className="btn-primary"
                        startIcon={<AddOutlined />}
                        onClick={startAdd}
                    >
                        Add Supplier
                    </Button>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {showForm && (
                    <Paper className="form-card fade-up" sx={{ mb: 3 }}>
                        <Typography className="card-title">
                            {editingId ? "Edit Supplier" : "Add Supplier"}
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
                                label="Company"
                                value={form.company}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        company: e.target.value,
                                    })
                                }
                                fullWidth
                                className="form-field"
                            />
                            <TextField
                                label="Phone"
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
                                onClick={handleSave}
                                disabled={saving}
                                sx={{ minWidth: 110 }}
                            >
                                {saving ? "Saving..." : "Save"}
                            </Button>
                        </Stack>
                    </Paper>
                )}

                <Paper className="search-card fade-up" sx={{ mb: 3 }}>
                    <SearchOutlined className="search-icon" />
                    <TextField
                        placeholder="Search by name, company or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        fullWidth
                        variant="standard"
                        className="search-input"
                        InputProps={{ disableUnderline: true }}
                    />
                </Paper>

                <Grid container spacing={2.5}>
                    {filtered.length === 0 ? (
                        <Grid size={{ xs: 12 }}>
                            <Paper className="list-card">
                                <Typography className="empty-text">
                                    No suppliers found. Add your first
                                    supplier above.
                                </Typography>
                            </Paper>
                        </Grid>
                    ) : (
                        filtered.map((s, i) => (
                            <Grid
                                key={s.id}
                                size={{ xs: 12, sm: 6, md: 4 }}
                            >
                                <Paper
                                    className="supplier-card fade-up"
                                    style={{ animationDelay: `${i * 0.05}s` }}
                                >
                                    <Box className="supplier-top">
                                        <Avatar className="supplier-avatar">
                                            {(s.name || "?")[0].toUpperCase()}
                                        </Avatar>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography className="supplier-name">
                                                {s.name}
                                            </Typography>
                                            <Typography className="supplier-company">
                                                {s.company || "—"}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Typography className="supplier-meta">
                                        {s.phone || "-"}
                                    </Typography>
                                    <Typography className="supplier-meta dim">
                                        {s.address || "No address"}
                                    </Typography>
                                    <Box className="supplier-actions">
                                        <Button
                                            size="small"
                                            className="btn-ghost"
                                            startIcon={<EditOutlined />}
                                            onClick={() => startEdit(s)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            size="small"
                                            className="btn-danger-text"
                                            startIcon={<DeleteOutlined />}
                                            onClick={() => handleDelete(s.id)}
                                        >
                                            Delete
                                        </Button>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))
                    )}
                </Grid>
            </Container>
        </Box>
    );
}

export default Suppliers;
