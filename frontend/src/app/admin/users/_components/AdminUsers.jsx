"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { byTime, date, matches } from "../../_components/format";
import { KYC_STATUS, ROLE, USER_STATUS } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Dialog, Empty, Facts, PageHeader, Person, SearchBox, Status, Table, Tabs } from "../../_components/ui";

// Tài khoản quản trị không có tab riêng, vẫn nằm trong "Tất cả"
const TABS = [{ id: "ALL", label: "Tất cả" }, ...["CUSTOMER", "PET_SITTER"].map((id) => ({ id, label: ROLE[id][0] }))];
const CHANGES = {
  ACTIVE: { title: "Mở lại tài khoản", action: "Mở lại", kind: "primary", text: "sẽ đăng nhập và dùng PawMew bình thường trở lại." },
  INACTIVE: { title: "Tạm ngưng tài khoản", action: "Tạm ngưng", kind: "danger", text: "sẽ không đăng nhập được cho đến khi được mở lại." },
  BANNED: { title: "Khóa tài khoản", action: "Khóa tài khoản", kind: "danger", text: "sẽ không đăng nhập được nữa. Chỉ khóa khi vi phạm chính sách. Đơn đang mở không tự hủy, cần xử lý riêng." },
};

const Roles = ({ user }) => <span className="flex gap-1.5">{user.roles.map((role) => <Status key={role} map={ROLE} value={role} />)}</span>;

export default function AdminUsers() {
  const { users, sitters, bookings, setUserStatus, queries, setQuery } = useAdmin();
  const query = queries.users ?? "";
  const [tab, setTab] = useState("ALL");
  const [status, setStatus] = useState("");
  const [openId, setOpenId] = useState(null);
  const [change, setChange] = useState(null);

  const rows = users.filter((u) => (tab === "ALL" || u.roles.includes(tab)) && (!status || u.status === status) && matches(query, u.fullName, u.email, u.phone)).sort(byTime("createdAt", -1));
  const user = users.find((u) => u.id === openId);
  const kyc = user && sitters.find((s) => s.userId === user.id)?.kycStatus;

  return (
    <>
      <PageHeader title="Người dùng" note={`${users.length} tài khoản`}>
        <SearchBox value={query} onChange={(value) => setQuery("users", value)} placeholder="Tìm tên, email, số điện thoại" />
      </PageHeader>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Vai trò" tabs={TABS} value={tab} onChange={setTab} />
        <select aria-label="Trạng thái tài khoản" value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 cursor-pointer rounded-lg border border-admin-line2 bg-white px-3">
          <option value="">Mọi trạng thái</option>
          {Object.entries(USER_STATUS).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <Card>
        <Table
          key={`${tab}-${status}-${query}`}
          caption="Danh sách người dùng"
          rows={rows}
          onSelect={(u) => setOpenId(u.id)}
          empty={<Empty icon="user" title={query || status ? "Không tìm thấy người dùng phù hợp" : "Chưa có người dùng"} />}
          columns={[
            { label: "Họ tên", cell: (u) => <Person name={u.fullName} sub={u.email} src={u.avatarUrl} /> },
            { label: "Điện thoại", cell: (u) => u.phone || "–" },
            { label: "Vai trò", cell: (u) => <Roles user={u} /> },
            { label: "Ngày tham gia", cell: (u) => date(u.createdAt) },
            { label: "Trạng thái", cell: (u) => <Status map={USER_STATUS} value={u.status} /> },
          ]}
        />
      </Card>

      {user && !change && (
        <Dialog
          title="Thông tin người dùng"
          onClose={() => setOpenId(null)}
          footer={
            user.roles.includes("ADMIN") ? (
              <p className="mr-auto text-[13px] text-admin-mute">Không thể khóa tài khoản quản trị tại đây.</p>
            ) : user.status === "ACTIVE" ? (
              <>
                <Button onClick={() => setChange("INACTIVE")}>Tạm ngưng</Button>
                <Button kind="danger" onClick={() => setChange("BANNED")}>Khóa tài khoản</Button>
              </>
            ) : (
              <>
                {user.status === "INACTIVE" && <Button kind="danger" onClick={() => setChange("BANNED")}>Khóa tài khoản</Button>}
                <Button kind="primary" onClick={() => setChange("ACTIVE")}>Mở lại tài khoản</Button>
              </>
            )
          }
        >
          <div className="space-y-5">
            <Person name={user.fullName} sub={user.email} src={user.avatarUrl} size="size-14 text-lg" />
            <Facts
              rows={[
                ["Điện thoại", user.phone || "Chưa có"],
                ["Vai trò", <Roles key="roles" user={user} />],
                ["Trạng thái", <Status key="status" map={USER_STATUS} value={user.status} />],
                ["Hồ sơ bảo mẫu", kyc && <Status key="kyc" map={KYC_STATUS} value={kyc} />],
                ["Ngày tham gia", date(user.createdAt)],
                ["Đơn đã đặt", bookings.filter((b) => b.customerId === user.id).length],
                ["Đơn đã nhận", user.roles.includes("PET_SITTER") && bookings.filter((b) => b.sitterId === user.id).length],
              ].filter(([, value]) => value !== false)}
            />
          </div>
        </Dialog>
      )}
      {user && change && (
        <ConfirmDialog title={CHANGES[change].title} action={CHANGES[change].action} kind={CHANGES[change].kind} onClose={() => setChange(null)} onConfirm={() => setUserStatus(user.id, change)}>
          <strong className="font-semibold">{user.fullName}</strong> {CHANGES[change].text}
        </ConfirmDialog>
      )}
    </>
  );
}
