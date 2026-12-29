import { button } from "./button";
export function SubmitButton({ children, className = "w-full", onClick, type = "button", disabled = false }) { return <button type={type} onClick={onClick} disabled={disabled} className={`${button("pink")} ${className} disabled:cursor-not-allowed disabled:opacity-60`}>{children}</button>; }
