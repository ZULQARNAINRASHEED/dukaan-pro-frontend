import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import api from "../api/axios";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await api.post("/login", form);

            localStorage.setItem(
                "token",
                response.data.data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.data.user)
            );

            navigate("/dashboard");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                    "Login failed. Please check your email and password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box className="login-page">

            <Box className="login-glow login-glow-one" />
            <Box className="login-glow login-glow-two" />

            <Paper className="login-card" elevation={0}>

                {/* BRAND */}
                <Box className="login-brand">

                    <Box className="login-brand-icon">
                        D
                    </Box>

                    <Box>
                        <Typography className="login-brand-name">
                            DUKAAN
                        </Typography>

                        <Typography className="login-brand-subtitle">
                            PRO
                        </Typography>
                    </Box>

                </Box>

                {/* HEADING */}
                <Box className="login-heading">

                    <Typography className="login-title">
                        Welcome back
                    </Typography>

                    <Typography className="login-description">
                        Login to your Dukaan Pro account
                    </Typography>

                </Box>

                {/* ERROR */}
                {error && (
                    <Alert
                        severity="error"
                        className="login-alert"
                    >
                        {error}
                    </Alert>
                )}

                {/* FORM */}
                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    className="login-form"
                >

                    <TextField
                        fullWidth
                        required
                        label="Email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        className="login-input"
                    />

                    <TextField
                        fullWidth
                        required
                        label="Password"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                        className="login-input"
                    />

                    <Button
                        fullWidth
                        type="submit"
                        disabled={loading}
                        className="login-button"
                    >
                        {loading
                            ? "Logging in..."
                            : "Login to Dukaan Pro"}
                    </Button>

                </Box>

                {/* FOOTER */}
                <Typography className="login-footer">
                    Dukaan Pro · Inventory Management
                </Typography>

            </Paper>
        </Box>
    );
}

export default Login;