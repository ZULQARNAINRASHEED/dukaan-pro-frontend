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
import "./Register.css";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        shop_name: "",
        shop_type: "",
        email: "",
        password: "",
        password_confirmation: "",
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
            const response = await api.post("/register", form);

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
            const validationErrors =
                error.response?.data?.errors;

            if (validationErrors) {
                const firstError =
                    Object.values(validationErrors)[0]?.[0];

                setError(
                    firstError ||
                        "Please check your information."
                );
            } else {
                setError(
                    error.response?.data?.message ||
                        "Registration failed. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box className="register-page">

            <Box className="register-glow register-glow-one" />
            <Box className="register-glow register-glow-two" />

            <Paper
                className="register-card"
                elevation={0}
            >

                {/* BRAND */}

                <Box className="register-brand">

                    <Box className="register-brand-icon">
                        D
                    </Box>

                    <Box>

                        <Typography className="register-brand-name">
                            DUKAAN
                        </Typography>

                        <Typography className="register-brand-subtitle">
                            PRO
                        </Typography>

                    </Box>

                </Box>


                {/* HEADING */}

                <Box className="register-heading">

                    <Typography className="register-title">
                        Create your account
                    </Typography>

                    <Typography className="register-description">
                        Set up your shop and start managing your business
                    </Typography>

                </Box>


                {/* ERROR */}

                {error && (
                    <Alert
                        severity="error"
                        className="register-alert"
                    >
                        {error}
                    </Alert>
                )}


                {/* FORM */}

                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    className="register-form"
                >

                    <TextField
                        fullWidth
                        required
                        label="Your Name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        className="register-input"
                    />

                    <TextField
                        fullWidth
                        required
                        label="Shop Name"
                        name="shop_name"
                        value={form.shop_name}
                        onChange={handleChange}
                        className="register-input"
                    />

                    <TextField
                        fullWidth
                        required
                        label="Shop Type"
                        name="shop_type"
                        placeholder="e.g. General Store"
                        value={form.shop_type}
                        onChange={handleChange}
                        className="register-input"
                    />

                    <TextField
                        fullWidth
                        required
                        label="Email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        className="register-input"
                    />

                    <TextField
                        fullWidth
                        required
                        label="Password"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                        className="register-input"
                        helperText="Minimum 8 characters"
                    />

                    <TextField
                        fullWidth
                        required
                        label="Confirm Password"
                        name="password_confirmation"
                        type="password"
                        value={form.password_confirmation}
                        onChange={handleChange}
                        className="register-input"
                    />

                    <Button
                        fullWidth
                        type="submit"
                        disabled={loading}
                        className="register-button"
                    >
                        {loading
                            ? "Creating account..."
                            : "Create Dukaan Pro Account"}
                    </Button>

                </Box>


                {/* LOGIN */}

                <Box className="register-login">

                    <Typography>
                        Already have an account?
                    </Typography>

                    <Button
                        onClick={() => navigate("/login")}
                        className="register-login-button"
                    >
                        Login
                    </Button>

                </Box>


                <Typography className="register-footer">
                    Dukaan Pro · Inventory Management
                </Typography>

            </Paper>

        </Box>
    );
}

export default Register;