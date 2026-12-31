"use client";

import { useId } from "react";
import DateInput from "./DateInput";

export default function Field({ label, name, hint, error, suffix, as = "input", className = "", children, ...props }) {
  // Next giữ trang vừa rời ở dạng ẩn, nên id phải riêng cho từng trang
  const id = useId();
  const noteId = `${id}-note`;
  const Tag = props.type === "date" ? DateInput : as;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block pl-1 text-sm font-extrabold">
        {label}
      </label>
      <div className="relative">
        <Tag
          id={id}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? noteId : undefined}
          className={`h-12 w-full rounded-2xl border-2 bg-white px-4 outline-none transition-colors focus:border-cocoa disabled:bg-cream ${Tag === "select" ? "cursor-pointer disabled:cursor-not-allowed" : "read-only:bg-cream"} ${error ? "border-alert" : "border-cocoa/20"} ${suffix ? "pr-20" : ""}`}
          {...props}
        >
          {children}
        </Tag>
        {suffix}
      </div>
      {(error || hint) && (
        <p id={noteId} className={`mt-1.5 pl-1 text-sm ${error ? "font-bold text-alert" : "text-cocoa/65"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

// Ô mật khẩu có nút Hiện/Ẩn
export function PasswordField(props) {


  return (
    <Field
      label="Mật khẩu"
      name="password"
      type="password"
      maxLength={72}
      {...props}
      suffix={
        <button
          type="button"
          aria-label="Hiện mật khẩu"
          className="absolute inset-y-1.5 right-1.5 cursor-pointer rounded-full bg-lilac px-3 text-sm font-extrabold"
        >
          Hiện
        </button>
      }
    />
  );
}
