import portrait from "./assets/icon.png";

export function AppIcon({ className = "", alt = "" }) {
  return <img className={"app-icon " + className} src={portrait} alt={alt} />;
}
