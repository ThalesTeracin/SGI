import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { initGA, pageview } from "../utils/analytics";

export function useAnalytics() {
  const location = useLocation();

  useEffect(() => {
    initGA();
  }, []);

  useEffect(() => {
    pageview(location.pathname + location.search, document.title);
  }, [location]);
}
