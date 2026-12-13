import { button } from "./button";
export function SubmitButton({ children, className = "w-full" }) { return <button type="button" className={`${button("pink")} ${className}`}>{children}</button>; }
