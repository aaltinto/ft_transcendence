import "./router";
import { i18n } from "./utils/i18n";

// Initialize i18n system
document.addEventListener('DOMContentLoaded', () => {
  i18n.updateDOM();
});