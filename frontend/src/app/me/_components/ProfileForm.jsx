import Field from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/Form";
export default function ProfileForm() {
  return (
    <div className="space-y-4 rounded-[28px] border-2 border-cocoa/15 bg-white p-6 shadow-soft sm:p-8">
      <h2 className="text-2xl font-extrabold">Thông tin của bạn</h2>
      <Field label="Email" name="email" type="email" defaultValue="minhanh@example.com" readOnly hint="Email dùng để đăng nhập nên không đổi được." />
      <Field label="Họ và tên" name="fullName" autoComplete="name" maxLength={255} defaultValue="Nguyễn Minh Anh" />
      <Field label="Số điện thoại" name="phone" type="tel" autoComplete="tel" maxLength={20} defaultValue="0900 000 000" />
      <SubmitButton className="w-full sm:w-auto">
        Lưu thay đổi
      </SubmitButton>
    </div>
  );
}
