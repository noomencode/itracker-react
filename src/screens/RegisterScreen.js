import * as React from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Link from "@mui/material/Link";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import axios from "axios";
import { login } from "../actions/userActions";
import { useDispatch } from "react-redux";
import AuthCard from "../components/AuthCard";

export default function SignUp() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name");
    const password = formData.get("password");
    const email = formData.get("email");

    setSaving(true);
    try {
      //The server creates the portfolio for the new user.
      await axios.post("/api/users", {
        name: name,
        email: email,
        password: password,
      });

      dispatch(login(email, password));
      navigate("/");
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    }
    setSaving(false);
  };

  return (
    <AuthCard
      icon={<PersonAddAlt1OutlinedIcon />}
      title="Create an account"
      subtitle="Track your investments, sales and dividends in one place."
      footer={
        <>
          {"Already have an account? "}
          <Link component={RouterLink} to="/login" color="secondary.main" underline="hover" sx={{ fontWeight: 600 }}>
            Sign in
          </Link>
        </>
      }
    >
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          required
          fullWidth
          id="name"
          label="Name"
          name="name"
          autoComplete="name"
          autoFocus
        />
        <TextField
          required
          fullWidth
          id="email"
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
        />
        <TextField
          required
          fullWidth
          name="password"
          label="Password"
          type="password"
          id="password"
          autoComplete="new-password"
          inputProps={{ minLength: 8 }}
          helperText="At least 8 characters"
        />
        <Button
          type="submit"
          fullWidth
          size="large"
          variant="contained"
          color="secondary"
          disabled={saving}
          sx={{ mt: 1 }}
        >
          Create account
        </Button>
      </Box>
    </AuthCard>
  );
}
