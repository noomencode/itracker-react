import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Link from "@mui/material/Link";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import axios from "axios";
import { login } from "../actions/userActions";
import Message from "../components/Message";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "@mui/material/styles";

export default function SignUp() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const [error, setError] = React.useState("");
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name");
    const password = formData.get("password");
    const email = formData.get("email");

    try {
      const response = await axios.post("/api/users", {
        name: name,
        email: email,
        password: password,
        headers: { "Content-Type": "application/json" },
      });
      const userId = response.data._id;
      await axios.post("/api/portfolio", {
        user: userId,
      });

      dispatch(login(email, password));
      navigate("/");
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    }
  };

  return (
    <Container
      component="main"
      maxWidth="xs"
      sx={{
        background: theme.palette.customGradientBackground,
        p: 2,
        mt: 2,
        borderRadius: "5px",
      }}
    >
      {/* <Card sx={{ p: 2, mt: 2 }}> */}
      <Box
        sx={{
          marginTop: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Sign up
        </Typography>
        {error ? <Message severity="error" message={error} /> : null}
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                color="secondary"
                required
                fullWidth
                id="name"
                label="Name"
                name="name"
                autoComplete="name"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                color="secondary"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                color="secondary"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete="new-password"
              />
            </Grid>
          </Grid>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              mt: 3,
              mb: 2,
              ":hover": {
                bgcolor: "secondary.main", // theme.palette.primary.main
                color: "primary.main",
              },
            }}
          >
            Sign Up
          </Button>
          <Grid container justifyContent="flex-end">
            <Grid item>
              <Link
                color="text.primary"
                component={RouterLink}
                to="/login"
                variant="body2"
              >
                Already have an account? Sign in
              </Link>
            </Grid>
          </Grid>
        </Box>
      </Box>
      {/* </Card> */}
    </Container>
  );
}
