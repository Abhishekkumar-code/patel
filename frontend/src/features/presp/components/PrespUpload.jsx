import { useRef, useState } from "react";
import { usePresp } from "../hooks/usePresp.js";

export default function PrespUpload() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const { loading, result, error, analyzeFile, reset } = usePresp();

  const onFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    reset();
  };

  const onSubmit = async () => {
    if (!file || loading) return;
    await analyzeFile(file);
  };

  const items = result?.results?.length
    ? result.results
    : result
      ? [result]
      : [];

  return (
    <section className="presp-section">
      <div className="presp-box" onClick={() => inputRef.current?.click()}>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png"
          className="presp-input"
          onChange={onFileChange}
        />

        <div className="presp-center">
          {preview ? (
            <img src={preview} alt="Selected prescription" className="presp-preview" />
          ) : (
            <p className="presp-prompt">Doctor prescription here</p>
          )}
        </div>

        <div
          className="presp-footer"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="presp-meta">
            <button
              type="button"
              className="presp-plus-btn"
              aria-label="Upload prescription image"
              onClick={() => inputRef.current?.click()}
              disabled={loading}
            >
              +
            </button>
            <span className="presp-hint">3MB .jpg .png</span>
          </div>

          {file && (
            <button
              type="button"
              className="presp-submit-btn"
              onClick={onSubmit}
              disabled={loading}
            >
              {loading ? "Reading..." : "Check Medicine"}
            </button>
          )}
        </div>
      </div>

      {error && <p className="presp-error">{error}</p>}

      {items.length > 0 && (
        <div className="presp-results-list">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={`presp-result ${item.status === "matched" ? "matched" : "uncertain"}`}
            >
              {item.status === "matched" && item.medicine ? (
                <>
                  <h2 className="presp-med-name">{item.medicine.name}</h2>
                  <div className="presp-med-grid">
                    <div>
                      <span>Salt</span>
                      <strong>{item.medicine.salt}</strong>
                    </div>
                    <div>
                      <span>Strength</span>
                      <strong>{item.medicine.strength}</strong>
                    </div>
                    <div>
                      <span>Use</span>
                      <strong>{item.medicine.use}</strong>
                    </div>
                  </div>
                  <p className="presp-note">
                    Please confirm with your doctor or pharmacist before taking any medicine.
                  </p>
                </>
              ) : (
                <p className="presp-warn">{item.message}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
