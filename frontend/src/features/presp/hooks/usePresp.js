import { useState } from "react";
import { uploadPrescription } from "../service/presp.api.js";

const MAX_SIZE = 3 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];

export function usePresp() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const analyzeFile = async (file) => {
    setError("");
    setResult(null);

    if (!file) {
      setError("Please select a prescription image.");
      return null;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only .jpg and .png images are allowed.");
      return null;
    }

    if (file.size > MAX_SIZE) {
      setError("Image size must be 3MB or less.");
      return null;
    }

    setLoading(true);
    try {
      const data = await uploadPrescription(file);
      setResult(data);
      return data;
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to read prescription."
      );
      return null;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError("");
  };

  return {
    loading,
    result,
    error,
    analyzeFile,
    reset,
  };
}
