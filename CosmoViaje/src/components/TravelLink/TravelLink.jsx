import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import "../../assets/styles/pages/_arrive.css";

const TRAVEL_MS = 1000;

const TravelLink = ({ to, className, children }) => {
  const navigate = useNavigate();
  const [flying, setFlying] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    document.body.classList.remove("travel-open");
  }, []);

  const go = (event) => {
    event.preventDefault();
    if (flying) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigate(to);
      return;
    }
    event.currentTarget.closest("[data-place]")?.classList.add("place-depart");
    document.body.classList.add("travel-open");
    setFlying(true);
    timer.current = window.setTimeout(() => navigate(to), TRAVEL_MS);
  };

  return (
    <>
      <Link to={to} className={className} onClick={go}>
        {children}
      </Link>
      {flying && createPortal(
        <div className="travel-veil" aria-hidden="true">
          <img
            className="travel-rocket"
            src="/assets/Images/pages/landing/cohete.svg"
            alt=""
          />
        </div>,
        document.body
      )}
    </>
  );
};

export default TravelLink;
