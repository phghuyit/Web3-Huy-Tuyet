"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { PawLoader } from "@/components/ui/States";
import { useSitterEarnings } from "@/lib/api/sitterApi";
import { useSession } from "@/lib/session";
import { DataState, PageHeader } from "../../_components/ui";
import BankCard from "./BankCard";
import EarningsCards from "./EarningsCards";
import EarningsChart from "./EarningsChart";
import PayoutList from "./PayoutList";
import TransactionTable, { downloadCsv } from "./TransactionTable";

// Trang Thu nhập của bảo mẫu
export default function SitterEarnings() {
  const { user } = useSession();
  const { status, data, reload } = useSitterEarnings();
  if (!user) return <PawLoader label="Đang tải thu nhập…" />;
  return (
    <DataState status={status} reload={reload} label="Đang tải thu nhập…">
      <EarningsBoard data={data} />
    </DataState>
  );
}

function EarningsBoard({ data }) {
  const [now] = useState(() => Date.now());
  return (
    <div className="space-y-5">
      <PageHeader
        icon="wallet"
        title="Thu nhập"
        description="Theo dõi thu nhập, lịch sử giao dịch và trạng thái nhận thanh toán."
        actions={
          <button type="button" onClick={() => downloadCsv(data.transactions)} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 text-sm font-extrabold text-grape shadow-soft transition hover:bg-cream active:scale-[0.97]">
            <Icon name="download" className="size-4" />
            Xuất lịch sử (CSV)
          </button>
        }
      />
      <EarningsCards summary={data.summary} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <EarningsChart daily={data.daily} />
        <BankCard bank={data.bank} />
      </div>
      <PayoutList payouts={data.payouts} feeRate={data.feeRate} />
      <TransactionTable transactions={data.transactions} now={now} />
    </div>
  );
}
