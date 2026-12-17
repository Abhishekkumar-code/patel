import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:3000/api/auth",
//   withCredentials: true,
// });
const api = axios.create({
  baseURL: "https://patel-nks2.onrender.com/api/auth",
  withCredentials: true,
});

export async function register({ username, password }) {
  const response = await api.post("/register", {
    username,
    password,
  });
  return response.data;
}

export async function login({ username, password }) {
  const response = await api.post("/login", {
    username,
    password,
  });
  return response.data;
}

export async function getme() {
  const response = await api.get("/me");
  return response.data;
}

export async function logout() {
  const response = await api.get("/logout");
  return response.data;
}
