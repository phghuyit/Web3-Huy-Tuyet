"use client";

import { useState } from "react";
import { placeText } from "@/lib/address";
import { useAdmin } from "@/lib/admin";
import { byTime, dateTime, matches, span, useNow } from "../../_components/format";
import { KYC_STATUS } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Empty, Facts, Gallery, PageHeader, Person, SearchBox, Status, Table, Tabs } from "../../_components/ui";

const TABS = [
  { id: "PENDING", label: "Chờ duyệt" },
  { id: "VERIFIED", label: "Đã duyệt" },
  { id: "REJECTED", label: "Bị từ chối" },
];
const place = (s) => placeText(s.ward, s.province) || "Chưa có địa chỉ";

function Section({ title, children }) {
  return (
    <section>
      <h3 className="mb-2.5 font-bold">{title}</h3>
      {children}
    </section>
  );
}

function Profile({ sitter }) {
  const { approveSitter, rejectSitter, adminName } = useAdmin();
  const [dialog, setDialog] = useState(null);
  // DB bắt buộc đủ 3 trường địa chỉ khi VERIFIED; tài khoản ngân hàng cần để chi trả
  const missing = [
    !(sitter.province && sitter.ward && sitter.addressDetail) && "địa chỉ đầy đủ",
    !sitter.kycDocumentUrls?.length && "giấy tờ xác minh",
    !(sitter.bankName && sitter.bankAccountNo && sitter.bankAccountHolder) && "tài khoản nhận tiền",
  ].filter(Boolean);

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2><Person name={sitter.fullName} sub={[sitter.email, sitter.phone].filter(Boolean).join(", ")} size="size-12 text-base" /></h2>
        <Status map={KYC_STATUS} value={sitter.kycStatus} />
      </div>
      {sitter.kycStatus === "REJECTED" && <p className="rounded-lg bg-[#fce4e2] px-3.5 py-3 text-[#8c2019]"><strong className="font-semibold">Lý do từ chối:</strong> {sitter.kycRejectReason}</p>}
      <Section title="Giấy tờ xác minh"><Gallery label="Giấy tờ" urls={sitter.kycDocumentUrls} /></Section>
      <Section title="Ảnh nơi chăm sóc"><Gallery label="Ảnh nơi chăm sóc" urls={sitter.facilityPhotoUrls} /></Section>
      <div className="grid gap-5 2xl:grid-cols-2">
        <Section title="Thông tin">
          <Facts
            rows={[
              ["Kinh nghiệm", `${sitter.experienceYears ?? 0} năm`],
              ["Chứng chỉ", sitter.certifications || "Không có"],
              ["Tỉnh / thành", sitter.province || "Chưa có"],
              ["Phường / xã", sitter.ward || "Chưa có"],
              ["Địa chỉ", sitter.addressDetail || "Chưa có"],
              ["Gửi lúc", dateTime(sitter.kycSubmittedAt)],
              ["Xét duyệt lúc", sitter.kycReviewedAt && dateTime(sitter.kycReviewedAt)],
              ["Người xét duyệt", adminName(sitter.kycReviewedBy)],
            ]}
          />
        </Section>
        <Section title="Tài khoản nhận tiền">
          <Facts rows={[["Ngân hàng", sitter.bankName || "Chưa có"], ["Số tài khoản", sitter.bankAccountNo || "Chưa có"], ["Chủ tài khoản", sitter.bankAccountHolder || "Chưa có"]]} />
        </Section>
      </div>
      {sitter.bio && <Section title="Giới thiệu"><p className="max-w-prose whitespace-pre-line">{sitter.bio}</p></Section>}

      {sitter.kycStatus === "PENDING" && (
        <div className="border-t border-admin-line pt-4">
          {missing.length > 0 && <p className="mb-3 text-[#8a4b00]">Chưa duyệt được vì hồ sơ thiếu {missing.join(", ")}.</p>}
          <div className="flex flex-wrap gap-2.5">
            <Button kind="primary" icon="check" disabled={missing.length > 0} onClick={() => setDialog("approve")}>Duyệt hồ sơ</Button>
            <Button kind="danger" onClick={() => setDialog("reject")}>Từ chối</Button>
          </div>
        </div>
      )}
      {dialog === "approve" && (
        <ConfirmDialog title="Duyệt hồ sơ bảo mẫu" action="Duyệt hồ sơ" onClose={() => setDialog(null)} onConfirm={() => approveSitter(sitter.userId)}>
          <strong className="font-semibold">{sitter.fullName}</strong> sẽ được mở chế độ Bảo mẫu và nhận đơn, đồng thời vẫn đặt lịch được như khách hàng.
        </ConfirmDialog>
      )}
      {dialog === "reject" && (
        <ConfirmDialog
          title="Từ chối hồ sơ"
          action="Từ chối hồ sơ"
          kind="danger"
          field={{ label: "Lý do từ chối", placeholder: "Ví dụ: ảnh giấy tờ bị mờ, cần chụp lại", required: "Hãy nhập lý do để người đăng ký biết cần sửa gì." }}
          onClose={() => setDialog(null)}
          onConfirm={(reason) => rejectSitter(sitter.userId, reason)}
        >
          <strong className="font-semibold">{sitter.fullName}</strong> sẽ nhận được lý do này, sửa hồ sơ và gửi lại.
        </ConfirmDialog>
      )}
    </Card>
  );
}

export default function AdminSitters() {
  const { sitters } = useAdmin();
  const now = useNow();
  const [tab, setTab] = useState("PENDING");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(null);

  // Chờ duyệt: gửi trước xếp trước. Đã xử lý: mới nhất lên đầu.
  const rows = sitters
    .filter((s) => s.kycStatus === tab && matches(query, s.fullName, s.email, s.phone, s.province, s.ward))
    .sort(tab === "PENDING" ? byTime("kycSubmittedAt") : byTime("kycReviewedAt", -1));
  const current = rows.find((s) => s.userId === picked) ?? rows[0];

  return (
    <>
      <PageHeader title="Duyệt bảo mẫu" note="Hồ sơ gửi trước được xếp lên đầu">
        <SearchBox value={query} onChange={setQuery} placeholder="Tìm tên, email, khu vực" />
      </PageHeader>
      <Tabs label="Trạng thái hồ sơ" value={tab} onChange={(id) => { setTab(id); setPicked(null); }} tabs={TABS.map((t) => ({ ...t, count: sitters.filter((s) => s.kycStatus === t.id).length }))} />
      {rows.length === 0 ? (
        <Card>
          <Empty icon="shield" title={query ? "Không tìm thấy hồ sơ phù hợp" : tab === "PENDING" ? "Không có hồ sơ chờ duyệt" : "Chưa có hồ sơ nào"}>
            {!query && tab === "PENDING" && "Hồ sơ xuất hiện ở đây khi người dùng gửi đăng ký làm bảo mẫu."}
          </Empty>
        </Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[1fr_1.15fr]">
          <Card>
            <Table
              key={`${tab}-${query}`}
              caption="Hồ sơ bảo mẫu"
              rows={rows}
              rowKey="userId"
              selected={current.userId}
              onSelect={(s) => setPicked(s.userId)}
              columns={[
                { label: "Người đăng ký", cell: (s) => <Person name={s.fullName} sub={place(s)} /> },
                { label: "Kinh nghiệm", cell: (s) => `${s.experienceYears ?? 0} năm` },
                tab === "PENDING" ? { label: "Đã chờ", cell: (s) => span(now - new Date(s.kycSubmittedAt)) } : { label: "Xét duyệt", cell: (s) => dateTime(s.kycReviewedAt) },
              ]}
            />
          </Card>
          <Profile key={current.userId} sitter={current} />
        </div>
      )}
    </>
  );
}
