import { button } from "./button";
export function SubmitButton({ children, className = "w-full", onClick }) { return <button type="button" onClick={onClick} className={`${button("pink")} ${className}`}>{children}</button>; }
