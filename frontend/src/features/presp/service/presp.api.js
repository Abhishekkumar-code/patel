import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api/upload",
  withCredentials: true,
});

export async function uploadPrescription(file) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post("/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}
