import { useEffect, useState } from "react";
import logo from "../../../assets/patel-logo.png";
import slide1 from "../../../assets/slide-1.jpg";
import slide2 from "../../../assets/slide-2.jpg";
import slide3 from "../../../assets/slide-3.jpg";
import PrespUpload from "../../presp/components/PrespUpload.jsx";

const SLIDES = [
  {
    image: slide1,
    alt: "Doctor holding patient's hand with care",
    boldTitle: "Now every patient can read their prescription",
    subtitle:
      "Life is very important — clear prescriptions mean safer recovery and peace of mind for every patient.",
  },
  {
    image: slide2,
    alt: "Patel Hospital 50 years of excellence",
    boldTitle: "Every life is precious",
    subtitle:
      "50 years of trusted medical care, compassion, and dedication to your family's health.",
  },
  {
    image: slide3,
    alt: "Patel Hospital modern care and emergency support",
    boldTitle: "Care that stands by you 24/7",
    subtitle:
      "Because every heartbeat matters — accessible specialists and round-the-clock emergency response.",
  },
];

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="home-page">
      <header className="home-header">
        <img src={logo} alt="Patel Hospital" className="home-logo" />

        <a href="tel:+911815241000" className="emergency-pill">
          <span className="emergency-label">EMERGENCY</span>
          <span className="emergency-number">+91-(0)-181-5241000</span>
        </a>
      </header>

      <main className="home-main">
        <section className="slider-wrapper" aria-label="Hospital highlights">
          <div
            className="slider-track"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {SLIDES.map((slide, index) => (
              <div className="slide" key={index}>
                <img src={slide.image} alt={slide.alt} className="slide-image" />
                <div className="slide-overlay">
                  <div className="slide-content">
                    <h1 className="slide-title">
                      <strong>{slide.boldTitle}</strong>
                    </h1>
                    <p className="slide-subtitle">{slide.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="slider-dots">
            {SLIDES.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                className={`slider-dot ${index === activeIndex ? "active" : ""}`}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
        </section>

        <PrespUpload />
      </main>
    </div>
  );
}
