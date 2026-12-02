import { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    Alert,
    Box,
    Button,
    IconButton,
    Paper,
    TextField,
    Typography,
} from "@mui/material";

import {
    CheckCircleOutlined,
    Visibility,
    VisibilityOff,
} from "@mui/icons-material";

import api from "../api/axios";

import "./Register.css";

const SHOP_TYPES = [
    "General Store",
    "Kiryana",
    "Electronics",
    "Clothing",
    "Pharmacy",
    "Restaurant",
];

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

    const [showPassword, setShowPassword] = useState(false);

    /* How many of the 6 fields are filled — drives the progress bar. */
    const filledCount = Object.values(form).filter(
        (value) => String(value).trim() !== ""
    ).length;

    const filledPercent = Math.round((filledCount / 6) * 100);

    const allFilled = filledCount === 6;

    const emailValid = /.+@.+\..+/.test(form.email);

    const passwordsMatch =
        form.password.length > 0 &&
        form.password === form.password_confirmation;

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

    const handleShopTypeChip = (type) => {
        setForm({
            ...form,
            shop_type: type,
        });
    };

    const passwordStrength = (() => {
        const pw = form.password;

        if (!pw) {
            return {
                label: "Minimum 8 characters",
                width: "0%",
                level: "",
            };
        }

        const hasUpper = /[A-Z]/.test(pw);
        const hasLower = /[a-z]/.test(pw);
        const hasDigit = /[0-9]/.test(pw);
        const hasSymbol = /[^A-Za-z0-9]/.test(pw);

        const mixed = hasUpper && hasLower && (hasDigit || hasSymbol);

        if (pw.length < 8) {
            return { label: "Weak", width: "33%", level: "weak" };
        }

        if (pw.length >= 12 && mixed) {
            return { label: "Strong", width: "100%", level: "strong" };
        }

        return { label: "Good", width: "66%", level: "good" };
    })();

    return (
        <Box className="register-page">
            <Box className="register-dots" />

            <Box className="register-wrap">
                {/* BRAND */}
                <Box className="register-brand">
                    <Box className="register-brand-icon">D</Box>

                    <Box>
                        <Typography className="register-brand-name">
                            DUKAAN
                        </Typography>

                        <Typography className="register-brand-subtitle">
                            PRO
                        </Typography>
                    </Box>
                </Box>

                <Typography className="register-headline">
                    Apni dukaan, <span>ab digital.</span>
                </Typography>

                <Paper
                    className="register-card"
                    elevation={0}
                >
                    {/* HEADING */}
                    <Box className="register-heading">
                        <Typography className="register-title">
                            Create your account
                        </Typography>

                        <Typography className="register-description">
                            Set up your shop and start managing your business
                        </Typography>
                    </Box>

                    {/* PROFILE COMPLETION — fills up as fields are typed */}
                    <Box className="profile-progress">
                        <Box className="profile-progress-top">
                            <Typography className="profile-progress-label">
                                {allFilled
                                    ? "All set — ready to go!"
                                    : "Setting up your shop…"}
                            </Typography>

                            <Typography className="profile-progress-percent">
                                {filledPercent}%
                            </Typography>
                        </Box>

                        <Box className="profile-progress-track">
                            <Box
                                className={`profile-progress-fill ${
                                    allFilled ? "complete" : ""
                                }`}
                                style={{ width: `${filledPercent}%` }}
                            />
                        </Box>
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
                            className="register-input field-anim"
                            style={{ animationDelay: "60ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            form.name.trim().length >= 2
                                                ? "show"
                                                : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <TextField
                            fullWidth
                            required
                            label="Shop Name"
                            name="shop_name"
                            value={form.shop_name}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "130ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            form.shop_name.trim().length >=
                                            2
                                                ? "show"
                                                : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <Box
                            className="shop-type-chips field-anim"
                            style={{ animationDelay: "200ms" }}
                        >
                            {SHOP_TYPES.map((type) => (
                                <Button
                                    key={type}
                                    type="button"
                                    onClick={() => handleShopTypeChip(type)}
                                    className={`shop-chip ${
                                        form.shop_type === type
                                            ? "active"
                                            : ""
                                    }`}
                                >
                                    {type}
                                </Button>
                            ))}
                        </Box>

                        <TextField
                            fullWidth
                            required
                            label="Shop Type"
                            name="shop_type"
                            placeholder="e.g. General Store"
                            value={form.shop_type}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "200ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            form.shop_type.trim() !== ""
                                                ? "show"
                                                : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <TextField
                            fullWidth
                            required
                            label="Email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "270ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            emailValid ? "show" : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <Box
                            className="field-anim"
                            style={{ animationDelay: "340ms" }}
                        >
                            <TextField
                                fullWidth
                                required
                                label="Password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={handleChange}
                                className="register-input"
                                InputProps={{
                                    endAdornment: (
                                        <IconButton
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (previous) => !previous
                                                )
                                            }
                                            className="password-eye"
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword ? (
                                                <VisibilityOff />
                                            ) : (
                                                <Visibility />
                                            )}
                                        </IconButton>
                                    ),
                                }}
                            />

                            <Box className="password-strength">
                                <Box className="strength-bar-track">
                                    <Box
                                        className={`strength-bar-fill ${passwordStrength.level}`}
                                        style={{
                                            width: passwordStrength.width,
                                        }}
                                    />
                                </Box>

                                <Typography
                                    className={`strength-label ${passwordStrength.level}`}
                                >
                                    {passwordStrength.label}
                                </Typography>
                            </Box>
                        </Box>

                        <TextField
                            fullWidth
                            required
                            label="Confirm Password"
                            name="password_confirmation"
                            type="password"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "410ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            passwordsMatch ? "show" : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <Button
                            fullWidth
                            type="submit"
                            disabled={loading}
                            className={`register-button field-anim ${
                                allFilled ? "ready" : ""
                            }`}
                            style={{ animationDelay: "480ms" }}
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
        </Box>
    );
}

export default Register;
